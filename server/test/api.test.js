const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { loadConfig } = require('../src/config/env');
const { createSequelize } = require('../src/config/database');
const { initModels } = require('../src/models');
const { createMailer } = require('../src/config/mailer');
const { createApp } = require('../src/app');
const { seedDemoData } = require('../src/seed/seed');
const { buildSwaggerDocument } = require('../src/docs/swagger');

const TEST_ENV = {
  NODE_ENV: 'test',
  DB_DIALECT: 'sqlite',
  DB_STORAGE: ':memory:',
  JWT_SECRET: 'test-only-secret',
  SEED_DEMO_DATA: 'true',
  DEMO_USER_PASSWORD: 'DemoPass123!',
  AUTH_REQUIRED: 'false',
  SWAGGER_ENABLED: 'true',
};

const ADMIN_ID = '00000000-0000-4000-8000-000000000001';
const JORDAN_ID = '00000000-0000-4000-8000-000000000101';
const ABOUT_PROFILE_ID = '11111111-1111-4111-8111-111111111111';

async function buildTestContext(overrides = {}) {
  const config = loadConfig({ ...TEST_ENV, ...overrides });
  const sequelize = createSequelize(config.db);
  const db = initModels(sequelize);
  await sequelize.sync();
  await seedDemoData({ db, config, logger: { info() {} } });
  const app = createApp({ db, config, mailer: createMailer(config) });
  return { app, db, config };
}

describe('Survey Client App API', () => {
  let ctx;
  let api;

  before(async () => {
    ctx = await buildTestContext();
    api = request(ctx.app);
  });

  after(async () => {
    await ctx.db.sequelize.close();
  });

  test('health and root endpoints report a running service', async () => {
    const health = await api.get('/health').expect(200);
    assert.equal(health.body.status, 1);
    assert.equal(health.body.data.database, 'sqlite');
    assert.equal(health.body.data.service, 'survey-client-app-server');

    const root = await api.get('/').expect(200);
    assert.equal(root.body.status, 1);
    assert.equal(root.body.data.apiBase, '/api/v1');
  });

  test('demo admin and panelist can log in with the seeded password', async () => {
    const admin = await api.post('/api/v1/auth/user/login').send({ email: 'admin@example.com', password: 'DemoPass123!', registerType: 'password' }).expect(200);
    assert.equal(admin.body.status, 1);
    assert.equal(admin.body.data.role, 'admin');
    assert.equal(admin.body.data.email, 'admin@example.com');
    assert.ok(admin.body.data.token);
    assert.equal(admin.body.data.basicProfile.firstName, 'Alex');
    assert.equal(admin.body.data.passwordHash, undefined);

    const panelist = await api.post('/api/v1/auth/user/login').send({ email: 'panelist@example.com', password: 'DemoPass123!', registerType: 'password' }).expect(200);
    assert.equal(panelist.body.data.role, 'panelist');
    assert.equal(panelist.body.data.id, JORDAN_ID);
    assert.equal(panelist.body.data.basicProfile.firstName, 'Jordan');
    assert.equal(panelist.body.data.basicProfile.city, 'Sample City');
  });

  test('login rejects wrong passwords and unknown accounts', async () => {
    const wrong = await api.post('/api/v1/auth/user/login').send({ email: 'admin@example.com', password: 'not-the-password', registerType: 'password' }).expect(401);
    assert.equal(wrong.body.status, 0);
    assert.equal(wrong.body.message, 'Invalid Password!');

    const unknown = await api.post('/api/v1/auth/user/login').send({ email: 'nobody@example.com', password: 'DemoPass123!', registerType: 'password' }).expect(404);
    assert.equal(unknown.body.status, 0);
  });

  test('registration, mobile verification, basic profile and password change flow', async () => {
    const payload = { email: 'New.Panelist@example.com', password: 'ExamplePass123!', phoneNumber: '+1 555 0198' };
    const signup = await api.post('/api/v1/auth/user/signup').send(payload).expect(200);
    assert.equal(signup.body.status, 1);
    assert.equal(signup.body.data.email, 'new.panelist@example.com');
    assert.equal(signup.body.data.emailConfirmed, false);
    assert.equal(signup.body.data.phoneNumberConfirmed, false);
    const userId = signup.body.data.id;

    const duplicate = await api.post('/api/v1/auth/user/signup').send({ ...payload, email: 'new.panelist@example.com' }).expect(400);
    assert.equal(duplicate.body.status, 0);

    const shortPassword = await api.post('/api/v1/auth/user/signup').send({ email: 'short@example.com', password: '123', phoneNumber: '+1 555 0196' }).expect(400);
    assert.ok(Array.isArray(shortPassword.body.data));

    const user = await ctx.db.user.findOne({ where: { email: 'new.panelist@example.com' } });
    const verificationToken = user.securityStamp;
    assert.ok(verificationToken);
    assert.notEqual(verificationToken, 'ExamplePass123!');

    await api.get('/api/v1/auth/user/verify-email').query({ email: 'new.panelist@example.com', token: 'wrong-token' }).expect(400);
    const verified = await api.get('/api/v1/auth/user/verify-email').query({ email: 'new.panelist@example.com', token: verificationToken }).expect(200);
    assert.equal(verified.body.data.verified, true);

    const login = await api.post('/api/v1/auth/user/login').send({ email: 'new.panelist@example.com', password: 'ExamplePass123!', registerType: 'password' }).expect(200);
    assert.equal(login.body.data.emailConfirmed, true);
    assert.equal(login.body.data.basicProfile, null);

    const mobile = await api.post('/api/v1/auth/user/verify-mobile').send({ userId, otp: '000000' }).expect(200);
    assert.equal(mobile.body.data.phoneNumberConfirmed, true);
    assert.equal(mobile.body.data.emailConfirmed, true);

    const basicProfile = await api.put(`/api/v1/auth/user/update-basic-profile/${userId}`).send({
      firstName: 'New',
      lastName: 'Panelist',
      gender: 'Male',
      dateOfBirth: '1992-01-01',
      mobile: '+1 555 0198',
      country: 'Sampleland',
      state: 'Example State',
      city: 'Sample City',
      pinCode: '10001',
      addressLine1: '123 Example Street',
      addressLine2: 'NA',
      referralSource: 'Search engine',
      acceptTerms: true,
    }).expect(200);
    assert.equal(basicProfile.body.data.role, 'panelist');
    assert.equal(basicProfile.body.data.firstName, 'New');
    assert.equal(basicProfile.body.data.userId, userId);

    const wrongCurrent = await api.post('/api/v1/auth/user/change-password').send({ userId, currentPassword: 'wrong', newPassword: 'BrandNewPass123!' }).expect(400);
    assert.match(wrongCurrent.body.message, /Current password/);

    await api.post('/api/v1/auth/user/change-password').send({ userId, currentPassword: 'ExamplePass123!', newPassword: 'BrandNewPass123!' }).expect(200);
    await api.post('/api/v1/auth/user/login').send({ email: 'new.panelist@example.com', password: 'ExamplePass123!', registerType: 'password' }).expect(401);
    await api.post('/api/v1/auth/user/login').send({ email: 'new.panelist@example.com', password: 'BrandNewPass123!', registerType: 'password' }).expect(200);
  });

  test('password reset issues a one-time token that expires after use', async () => {
    const generic = await api.post('/api/v1/auth/user/reset-password').send({ email: 'panelist@example.com' }).expect(200);
    assert.equal(generic.body.status, 1);
    assert.match(generic.body.message, /If an account exists/);

    const unknown = await api.post('/api/v1/auth/user/reset-password').send({ email: 'nobody@example.com' }).expect(200);
    assert.equal(unknown.body.message, generic.body.message);

    const user = await ctx.db.user.findOne({ where: { email: 'panelist@example.com' } });
    assert.ok(user.resetToken);
    const token = user.resetToken;

    await api.post(`/api/v1/auth/user/Updatenew-password/${token}`).send({ password: 'short' }).expect(400);
    await api.post(`/api/v1/auth/user/Updatenew-password/${token}`).send({ password: 'ResetPass123!' }).expect(200);
    await api.post(`/api/v1/auth/user/Updatenew-password/${token}`).send({ password: 'AnotherPass123!' }).expect(400);

    await api.post('/api/v1/auth/user/login').send({ email: 'panelist@example.com', password: 'DemoPass123!', registerType: 'password' }).expect(401);
    const login = await api.post('/api/v1/auth/user/login').send({ email: 'panelist@example.com', password: 'ResetPass123!', registerType: 'password' }).expect(200);
    assert.equal(login.body.data.id, JORDAN_ID);

    // Restore the seeded demo password for the remaining tests.
    await user.reload();
    const bcrypt = require('bcryptjs');
    await user.update({ passwordHash: bcrypt.hashSync('DemoPass123!', 10) });
  });

  test('labels support create, read, update, list and soft delete', async () => {
    const created = await api.post('/api/v1/labels/create').send({ name: 'Test Label', description: 'Created by unit test' }).expect(200);
    assert.equal(created.body.status, 1);
    const labelId = created.body.data.id;
    assert.ok(labelId);

    const duplicate = await api.post('/api/v1/labels/create').send({ name: 'Test Label' }).expect(400);
    assert.equal(duplicate.body.status, 0);

    const fetched = await api.get(`/api/v1/labels/getOne/${labelId}`).expect(200);
    assert.equal(fetched.body.data.name, 'Test Label');

    const updated = await api.put(`/api/v1/labels/update/${labelId}`).send({ name: 'Updated Label', description: 'Updated' }).expect(200);
    assert.equal(updated.body.data.name, 'Updated Label');

    const list = await api.get('/api/v1/labels/getAll/10000').expect(200);
    assert.ok(list.body.data.some((item) => item.id === labelId));
    const all = await api.get('/api/v1/labels/getAll').expect(200);
    assert.ok(all.body.data.length >= 5);

    await api.delete(`/api/v1/labels/delete/${labelId}`).expect(200);
    await api.get(`/api/v1/labels/getOne/${labelId}`).expect(404);
    const afterDelete = await api.get('/api/v1/labels/getAll/10000').expect(200);
    assert.ok(!afterDelete.body.data.some((item) => item.id === labelId));
  });

  test('partners, marketing links, redemption modes and profile sections are seeded', async () => {
    const partners = await api.get('/api/v1/partners/getAll/100').expect(200);
    assert.equal(partners.body.data.length, 3);
    assert.equal(partners.body.data[0].successUrl.includes('example.com'), true);

    const links = await api.get('/api/v1/marketingLinks/getAll/100').expect(200);
    assert.equal(links.body.data.length, 3);
    assert.equal(typeof links.body.data[0].clicks, 'number');

    const modes = await api.get('/api/v1/redemption/getAll/100').expect(200);
    assert.equal(modes.body.data.length, 3);

    const profiles = await api.get('/api/v1/profileManagement/getAll/100').expect(200);
    assert.equal(profiles.body.data.length, 13);
    assert.equal(profiles.body.data[0].name, 'About');
  });

  test('redemption modes accept boolean flags on create and update', async () => {
    const created = await api.post('/api/v1/redemption/create').send({
      name: 'Test Mode',
      description: 'Test redemption mode',
      minimumPoints: 100,
      useName: true,
      usePhone: false,
      useAddress: true,
    }).expect(200);
    assert.equal(created.body.data.useName, true);
    assert.equal(created.body.data.usePhone, false);
    assert.equal(created.body.data.useAddress, true);

    const updated = await api.put(`/api/v1/redemption/update/${created.body.data.id}`).send({
      name: 'Test Mode Updated',
      description: 'Updated',
      minimumPoints: 200,
      useName: false,
      usePhone: true,
      useAddress: false,
    }).expect(200);
    assert.equal(updated.body.data.name, 'Test Mode Updated');
    assert.equal(updated.body.data.minimumPoints, 200);
    assert.equal(updated.body.data.usePhone, true);

    const invalid = await api.post('/api/v1/redemption/create').send({ name: 'Bad Mode', minimumPoints: -5 }).expect(400);
    assert.equal(invalid.body.status, 0);
  });

  test('countries, states and cities can be listed and created', async () => {
    const countries = await api.get('/api/v1/country/getAll/100').expect(200);
    const sampleland = countries.body.data.find((item) => item.name === 'Sampleland');
    assert.ok(sampleland);

    const states = await api.get(`/api/v1/country/getAllStatesByCountryId/${sampleland.id}/100`).expect(200);
    const exampleState = states.body.data.find((item) => item.name === 'Example State');
    assert.ok(exampleState);

    const cities = await api.get(`/api/v1/country/getAllCitiesByStateId/${exampleState.id}/100`).expect(200);
    assert.ok(cities.body.data.some((item) => item.name === 'Sample City'));

    const newState = await api.post('/api/v1/country/createState').send({ name: 'Southshire', countryId: sampleland.id }).expect(200);
    assert.equal(newState.body.data.countryId, sampleland.id);
    const newCity = await api.post('/api/v1/country/createCity').send({ name: 'Harborview', stateId: newState.body.data.id, tier: 2 }).expect(200);
    assert.equal(newCity.body.data.tier, 2);

    const badCity = await api.post('/api/v1/country/createCity').send({ name: 'Nowhere', stateId: '00000000-0000-4000-8000-999999999999' }).expect(400);
    assert.equal(badCity.body.status, 0);
    const badState = await api.post('/api/v1/country/createState').send({ name: 'Nowhere', countryId: 'not-a-uuid' }).expect(400);
    assert.equal(badState.body.status, 0);

    const duplicateCountry = await api.post('/api/v1/country/create').send({ name: 'Sampleland' }).expect(400);
    assert.equal(duplicateCountry.body.status, 0);
  });

  test('surveys support CRUD with blacklist entries', async () => {
    const list = await api.get('/api/v1/surveys/getAll/100').expect(200);
    assert.equal(list.body.data.length, 5);
    const mediaSurvey = list.body.data.find((item) => item.name === 'Streaming & Media Trends');
    assert.ok(mediaSurvey);

    const one = await api.get(`/api/v1/surveys/getOne/${mediaSurvey.id}`).expect(200);
    assert.ok(one.body.data.surveyblacklistentity);
    assert.ok(one.body.data.surveyblacklistentity.blacklistSurveyId);

    const created = await api.post('/api/v1/surveys/create').send({
      name: 'Test Survey',
      company: 'Example Co.',
      ceggPoints: 60,
      publishDate: '2026-01-01',
      expiryDate: '2026-12-31',
      isActive: true,
      blacklistSurvey: [mediaSurvey.id],
    }).expect(200);
    assert.equal(created.body.data.surveyblacklistentity.blacklistSurveyId, mediaSurvey.id);

    const updated = await api.put(`/api/v1/surveys/update/${created.body.data.id}`).send({
      name: 'Test Survey Updated',
      blacklistSurvey: [],
    }).expect(200);
    assert.equal(updated.body.data.name, 'Test Survey Updated');
    assert.equal(updated.body.data.surveyblacklistentity, null);

    const duplicate = await api.post('/api/v1/surveys/create').send({ name: 'Test Survey Updated' }).expect(400);
    assert.equal(duplicate.body.status, 0);

    await api.delete(`/api/v1/surveys/delete/${created.body.data.id}`).expect(200);
    await api.get(`/api/v1/surveys/getOne/${created.body.data.id}`).expect(404);
  });

  test('profile sections expose questions and options', async () => {
    const questions = await api.get(`/api/v1/questions/getAll/${ABOUT_PROFILE_ID}/100`).expect(200);
    assert.equal(questions.body.data.length, 3);

    const questionId = questions.body.data[0].id;
    const question = await api.get(`/api/v1/questions/getOne/${questionId}`).expect(200);
    assert.equal(question.body.data.options.length, 4);
    assert.equal(question.body.data.options[0].value, 'Daily');

    const options = await api.get(`/api/v1/questions/getQuestionOptions/${questionId}`).expect(200);
    assert.equal(options.body.data.length, 4);

    const details = await api.get(`/api/v1/profileManagement/getOneDetails/${ABOUT_PROFILE_ID}/${JORDAN_ID}`).expect(200);
    assert.equal(details.body.data.name, 'About');
    assert.equal(details.body.data.questions.length, 3);
    assert.equal(details.body.data.questions[0].options.length, 4);
  });

  test('questions can be created and updated together with their options', async () => {
    const created = await api.post('/api/v1/questions/create').send({
      text: 'Which platforms do you use weekly?',
      profileId: ABOUT_PROFILE_ID,
      displayOrder: 10,
      displayType: 4,
      dataType: 1,
      isActive: true,
      options: [
        { value: 'Streaming video', displayOrder: 1, isActive: true },
        { value: 'Music streaming', displayOrder: 2, isActive: true },
      ],
    }).expect(200);
    const question = created.body.data;
    assert.equal(question.options.length, 2);

    const options = question.options.map((option) => (option.value === 'Music streaming'
      ? { ...option, value: 'Music streaming services' }
      : option));
    options.push({ value: 'Podcasts', displayOrder: 3, isActive: true });

    const updated = await api.put(`/api/v1/questions/update/${question.id}`).send({
      text: question.text,
      profileId: ABOUT_PROFILE_ID,
      displayOrder: 10,
      displayType: 4,
      dataType: 1,
      isActive: true,
      options,
    }).expect(200);
    const values = updated.body.data.options.map((option) => option.value).sort();
    assert.deepEqual(values, ['Music streaming services', 'Podcasts', 'Streaming video']);

    await api.delete(`/api/v1/questions/delete/${question.id}`).expect(200);
    const afterDelete = await api.get(`/api/v1/questions/getAll/${ABOUT_PROFILE_ID}/100`).expect(200);
    assert.equal(afterDelete.body.data.length, 3);
    const orphanOptions = await api.get(`/api/v1/questions/getQuestionOptions/${question.id}`).expect(200);
    assert.equal(orphanOptions.body.data.length, 0);
  });

  test('SEC categories return linked questions with their options', async () => {
    const categories = await api.get('/api/v1/sec/getAll/100').expect(200);
    assert.equal(categories.body.data.length, 2);
    const secCategory = categories.body.data.find((item) => item.name === 'Socio-economic Classification');

    const rows = await api.get(`/api/v1/sec/get-SecQuestions/${secCategory.id}`).expect(200);
    assert.equal(rows.body.data.length, 2);
    for (const row of rows.body.data) {
      assert.ok(row.question.text);
      assert.ok(row.option.value);
      assert.ok(row.options.length >= 3);
      assert.equal(row.option.value, row.options[0].value);
      assert.equal(String(row.optionIds).split(',').length, row.options.length);
    }

    const single = await api.get(`/api/v1/sec/get-SecQuestion/${rows.body.data[0].id}`).expect(200);
    assert.equal(single.body.data.sec.name, 'Socio-economic Classification');

    const createQuestion = await api.post('/api/v1/sec/create-questions').send({
      socioeconomicclassificationid: secCategory.id,
      questionId: rows.body.data[0].questionId,
      operand: 2,
      optionIds: [rows.body.data[0].option.id, rows.body.data[0].options[1].id],
    }).expect(400);
    assert.equal(createQuestion.body.status, 0);
  });

  test('panelist rewards and redemption requests include totals and contact details', async () => {
    const rewards = await api.get(`/api/v1/rewards/getAllByUserId/${JORDAN_ID}/100`).expect(200);
    assert.equal(rewards.body.data.data.length, 5);
    assert.equal(rewards.body.data.totalPoints, 535);
    assert.equal(rewards.body.data.totalEarned, 535);
    assert.equal(rewards.body.data.totalRedeemed, 250);
    assert.equal(rewards.body.data.totalLeft, 285);
    assert.equal(rewards.body.data.data[0].user.email, 'panelist@example.com');

    const allRewards = await api.get('/api/v1/rewards/getAll/100').expect(200);
    assert.equal(allRewards.body.data.length, 8);
    assert.ok(allRewards.body.data[0].user.firstName);

    const RIleyId = '00000000-0000-4000-8000-000000000105';
    const rileyRewards = await api.get(`/api/v1/rewards/getAllByUserId/${RIleyId}/100`).expect(200);
    assert.equal(rileyRewards.body.data.data.length, 1);
    assert.equal(rileyRewards.body.data.data[0].user.email, 'riley.chen@example.com');
    assert.equal(rileyRewards.body.data.totalEarned, 150);

    const requests = await api.get(`/api/v1/redemptionRequest/getAllByUserId/${JORDAN_ID}/100`).expect(200);
    assert.equal(requests.body.data.data.length, 2);
    assert.equal(requests.body.data.totalEarned, 535);
    assert.equal(requests.body.data.totalRedeemed, 250);
    assert.equal(requests.body.data.totalLeft, 285);

    const allRequests = await api.get('/api/v1/redemptionRequest/getAll/100').expect(200);
    assert.equal(allRequests.body.data.length, 5);
    assert.equal(allRequests.body.data[0].requestedUser.email.length > 0, true);

    const pending = allRequests.body.data.find((item) => item.redemptionRequestStatus === 'Pending' && item.userId === JORDAN_ID);
    const approved = await api.post('/api/v1/redemptionRequest/approveRequest').send({ id: pending.id, approvedById: ADMIN_ID }).expect(200);
    assert.equal(approved.body.data.redemptionRequestStatus, 'Approved');
    assert.equal(approved.body.data.approvedById, ADMIN_ID);
    assert.equal(approved.body.data.pointsRedeemed, 500);
    assert.ok(approved.body.data.redemptionDate);

    const rejected = await api.post('/api/v1/redemptionRequest/rejectRequest').send({ id: pending.id, approvedById: ADMIN_ID }).expect(200);
    assert.equal(rejected.body.data.redemptionRequestStatus, 'Rejected');
    assert.equal(rejected.body.data.cancelledById, ADMIN_ID);

    const missing = await api.post('/api/v1/redemptionRequest/approveRequest').send({ id: '00000000-0000-4000-8000-00000000ffff' }).expect(404);
    assert.equal(missing.body.status, 0);

    const modes = await api.get('/api/v1/redemption/getAll/100').expect(200);
    const created = await api.post('/api/v1/redemptionRequest/create').send({
      userId: JORDAN_ID,
      redemptionModeId: modes.body.data[0].id,
      redemptionModeTitle: modes.body.data[0].name,
      pointsRequested: 500,
      pointsRedeemed: 0,
      redemptionRequestStatus: 'Pending',
      notes: 'NA',
    }).expect(200);
    assert.equal(created.body.data.redemptionRequestStatus, 'Pending');
    assert.equal(created.body.data.requestedUser.email, 'panelist@example.com');

    const badMode = await api.post('/api/v1/redemptionRequest/create').send({ userId: JORDAN_ID, redemptionModeId: 'not-a-uuid' }).expect(400);
    assert.equal(badMode.body.status, 0);
  });

  test('referrals can be created, listed per user and bulk imported', async () => {
    const list = await api.get('/api/v1/referrals/getAll/100').expect(200);
    assert.equal(list.body.data.length, 6);

    const mine = await api.get(`/api/v1/referrals/getAllUserReferrals/${JORDAN_ID}/100`).expect(200);
    assert.equal(mine.body.data.length, 4);

    const created = await api.post('/api/v1/referrals/create').send({
      userId: JORDAN_ID,
      name: 'Smoke Friend',
      email: 'smoke.friend@example.com',
      phoneNumber: '+1 555 0199',
      referralStatus: 'Invited',
      referralMethod: 'Manual',
    }).expect(200);
    assert.equal(created.body.data.referralStatus, 'Invited');

    const badEmail = await api.post('/api/v1/referrals/create').send({ userId: JORDAN_ID, name: 'Bad Email', email: 'not-an-email' }).expect(400);
    assert.equal(badEmail.body.status, 0);

    const bulk = await api.post('/api/v1/referrals/bulkCreateReferrals').send({
      users: [
        { name: 'File Friend One', email: 'file.one@example.com', phoneNumber: '+1 555 0197', userId: JORDAN_ID, referralStatus: 'Invited', referralMethod: 'File' },
        { name: 'File Friend Two', email: 'file.two@example.com', phoneNumber: '+1 555 0196', userId: JORDAN_ID, referralStatus: 'Invited', referralMethod: 'File' },
      ],
    }).expect(200);
    assert.equal(bulk.body.data.length, 2);

    const emptyBulk = await api.post('/api/v1/referrals/bulkCreateReferrals').send({ users: [] }).expect(400);
    assert.equal(emptyBulk.body.status, 0);

    const after = await api.get(`/api/v1/referrals/getAllUserReferrals/${JORDAN_ID}/100`).expect(200);
    assert.equal(after.body.data.length, 7);
  });

  test('panelist lists, profile overview and account actions work', async () => {
    const panelists = await api.post('/api/v1/auth/user/allPanelist/1000').send({}).expect(200);
    assert.ok(panelists.body.data.length >= 9);
    const jordan = panelists.body.data.find((item) => item.id === JORDAN_ID);
    assert.equal(jordan.basic_profile.firstName, 'Jordan');
    assert.equal(jordan.firstName, 'Jordan');
    assert.equal(jordan.passwordHash, undefined);

    const expected = {
      registeredOnly: (row) => !row.basic_profile || row.phoneNumberConfirmed === false,
      basicProfileOnly: (row) => Boolean(row.basic_profile),
      bouncedOnly: (row) => row.bounced === true,
      deleteRequestOnly: (row) => Boolean(row.deleteRequestDate),
      unsubscribedRequestOnly: (row) => Boolean(row.unsubscribeDate),
      all: () => true,
    };
    for (const [type, predicate] of Object.entries(expected)) {
      const res = await api.get(`/api/v1/auth/user/list/1000/${type}`).expect(200);
      assert.ok(res.body.data.length > 0 || type === 'bouncedOnly', `expected rows for ${type}`);
      assert.ok(res.body.data.every(predicate), `unexpected row in ${type}`);
    }
    await api.get('/api/v1/auth/user/list/1000/unknownType').expect(400);

    const overview = await api.get(`/api/v1/auth/user/respondentProfileOverview/${JORDAN_ID}`).expect(200);
    assert.equal(overview.body.data.result.length, 13);
    assert.equal(overview.body.data.basicProfile.email, 'panelist@example.com');
    assert.equal(overview.body.data.users.userId, JORDAN_ID);

    const user = await api.get(`/api/v1/auth/user/get-user/${JORDAN_ID}`).expect(200);
    assert.equal(user.body.data.profile.firstName, 'Jordan');
    assert.equal(user.body.data.dataValues.passwordHash, undefined);
    assert.equal(user.body.data.dataValues.securityStamp, undefined);

    const toggled = await api.post(`/api/v1/auth/user/unSubscribeUser/${JORDAN_ID}`).send({}).expect(200);
    assert.ok(toggled.body.data.unsubscribeDate);
    const toggledBack = await api.post(`/api/v1/auth/user/unSubscribeUser/${JORDAN_ID}`).send({}).expect(200);
    assert.equal(toggledBack.body.data.unsubscribeDate, null);

    const rejected = await api.put(`/api/v1/auth/user/deleteActions/${JORDAN_ID}/reject`).send({}).expect(200);
    assert.equal(rejected.body.data.deleteRequestDate, null);
    await api.put(`/api/v1/auth/user/deleteActions/${JORDAN_ID}/something-else`).send({}).expect(400);
  });

  test('validation errors, unknown endpoints and malformed JSON use the error envelope', async () => {
    const validation = await api.post('/api/v1/labels/create').send({ name: '' }).expect(400);
    assert.equal(validation.body.status, 0);
    assert.ok(Array.isArray(validation.body.data));
    assert.equal(validation.body.data[0].field, 'name');

    const notFound = await api.get('/api/v1/does-not-exist').expect(404);
    assert.equal(notFound.body.status, 0);
    assert.match(notFound.body.message, /Endpoint not found/);

    const badJson = await api.post('/api/v1/labels/create').set('Content-Type', 'application/json').send('{"name":').expect(400);
    assert.equal(badJson.body.status, 0);
    assert.match(badJson.body.message, /valid JSON/);
  });

  test('swagger docs are served and the checked-in document is in sync with the route spec', async () => {
    const page = await api.get('/api-docs/').expect(200);
    assert.match(page.text, /Survey Client App API/);

    const built = buildSwaggerDocument({ host: 'localhost:9000', schemes: ['http'] });
    const checkedIn = require('../docs/swagger_output.json');
    assert.equal(checkedIn.info.title, 'Survey Client App API');
    assert.deepEqual(Object.keys(checkedIn.paths).sort(), Object.keys(built.paths).sort());
    assert.deepEqual(checkedIn.definitions, built.definitions);
    assert.ok(Object.keys(checkedIn.paths).length >= 100);
  });
});

describe('AUTH_REQUIRED=true', () => {
  let ctx;
  let api;
  let token;

  before(async () => {
    ctx = await buildTestContext({ AUTH_REQUIRED: 'true' });
    api = request(ctx.app);
    const login = await api.post('/api/v1/auth/user/login').send({ email: 'admin@example.com', password: 'DemoPass123!' }).expect(200);
    token = login.body.data.token;
  });

  after(async () => {
    await ctx.db.sequelize.close();
  });

  test('public auth routes stay open while other routes require a valid token', async () => {
    const noToken = await api.get('/api/v1/labels/getAll/10').expect(401);
    assert.equal(noToken.body.status, 0);

    const badToken = await api.get('/api/v1/labels/getAll/10').set('Authorization', 'Bearer not-a-token').expect(401);
    assert.equal(badToken.body.status, 0);

    const withBearer = await api.get('/api/v1/labels/getAll/10').set('Authorization', `Bearer ${token}`).expect(200);
    assert.equal(withBearer.body.status, 1);

    const withHeader = await api.get('/api/v1/labels/getAll/10').set('x-access-token', token).expect(200);
    assert.equal(withHeader.body.status, 1);

    const publicLogin = await api.post('/api/v1/auth/user/login').send({ email: 'panelist@example.com', password: 'DemoPass123!' }).expect(200);
    assert.ok(publicLogin.body.data.token);

    const health = await api.get('/health').expect(200);
    assert.equal(health.body.data.authRequired, true);
  });
});
