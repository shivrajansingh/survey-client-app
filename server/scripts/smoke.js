// Quick manual smoke check against a running server: node scripts/smoke.js [baseUrl]
// Uses only public example data and the demo accounts from the seed.
const baseUrl = (process.argv[2] || process.env.SMOKE_BASE_URL || 'http://localhost:9000').replace(/\/+$/, '');
const demoPassword = process.argv[3] || process.env.DEMO_USER_PASSWORD || 'DemoPass123!';
const adminId = '00000000-0000-4000-8000-000000000001';
const panelistId = '00000000-0000-4000-8000-000000000101';

let failures = 0;

async function call(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await response.json(); } catch (err) { json = null; }
  return { status: response.status, body: json };
}

function check(name, condition, extra = '') {
  if (condition) {
    console.log(`  ok   ${name}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${name} ${extra}`);
  }
}

async function main() {
  console.log(`Smoke testing ${baseUrl}`);
  const health = await call('GET', '/health');
  check('health', health.status === 200 && health.body.status === 1);
  const root = await call('GET', '/');
  check('root', root.status === 200 && root.body.status === 1);

  const adminLogin = await call('POST', '/api/v1/auth/user/login', { email: 'admin@example.com', password: demoPassword, registerType: 'password' });
  check('admin login', adminLogin.status === 200 && adminLogin.body.data.role === 'admin' && Boolean(adminLogin.body.data.token), JSON.stringify(adminLogin.body));
  const adminToken = adminLogin.body && adminLogin.body.data ? adminLogin.body.data.token : null;

  const panelistLogin = await call('POST', '/api/v1/auth/user/login', { email: 'panelist@example.com', password: demoPassword, registerType: 'password' });
  check('panelist login', panelistLogin.status === 200 && panelistLogin.body.data.role === 'panelist' && panelistLogin.body.data.basicProfile.firstName === 'Jordan');

  const badLogin = await call('POST', '/api/v1/auth/user/login', { email: 'admin@example.com', password: 'wrong-password', registerType: 'password' });
  check('bad login rejected', badLogin.status === 401 && badLogin.body.status === 0);

  const countries = await call('GET', '/api/v1/country/getAll/100');
  check('countries list', countries.status === 200 && countries.body.data.length >= 2);
  const countryId = countries.body.data.find((item) => item.name === 'Sampleland').id;
  const states = await call('GET', `/api/v1/country/getAllStatesByCountryId/${countryId}/100`);
  check('states by country', states.status === 200 && states.body.data.length >= 2);
  const stateId = states.body.data.find((item) => item.name === 'Example State').id;
  const cities = await call('GET', `/api/v1/country/getAllCitiesByStateId/${stateId}/100`);
  check('cities by state', cities.status === 200 && cities.body.data.some((item) => item.name === 'Sample City'));

  const partners = await call('GET', '/api/v1/partners/getAll/100');
  check('partners list', partners.status === 200 && partners.body.data.length === 3);
  const labels = await call('GET', '/api/v1/labels/getAll/100');
  check('labels list', labels.status === 200 && labels.body.data.length === 4);
  const links = await call('GET', '/api/v1/marketingLinks/getAll/100');
  check('marketing links list', links.status === 200 && links.body.data.length === 3);
  const modes = await call('GET', '/api/v1/redemption/getAll/100');
  check('redemption modes list', modes.status === 200 && modes.body.data.length === 3);

  const createdLabel = await call('POST', '/api/v1/labels/create', { name: 'Smoke Label', description: 'Created by smoke test' });
  check('label create', createdLabel.status === 200 && createdLabel.body.data.id);
  const labelId = createdLabel.body.data.id;
  const updatedLabel = await call('PUT', `/api/v1/labels/update/${labelId}`, { name: 'Smoke Label Updated', description: 'Updated' });
  check('label update', updatedLabel.status === 200 && updatedLabel.body.data.name === 'Smoke Label Updated');
  const deletedLabel = await call('DELETE', `/api/v1/labels/delete/${labelId}`);
  check('label delete', deletedLabel.status === 200);
  const deletedLookup = await call('GET', `/api/v1/labels/getOne/${labelId}`);
  check('deleted label hidden', deletedLookup.status === 404);

  const surveys = await call('GET', '/api/v1/surveys/getAll/100');
  check('surveys list', surveys.status === 200 && surveys.body.data.length === 5);
  const surveyId = surveys.body.data.find((item) => item.name === 'Streaming & Media Trends').id;
  const survey = await call('GET', `/api/v1/surveys/getOne/${surveyId}`);
  check('survey getOne with blacklist', survey.status === 200 && survey.body.data.surveyblacklistentity && survey.body.data.surveyblacklistentity.blacklistSurveyId);
  const newSurvey = await call('POST', '/api/v1/surveys/create', {
    name: 'Smoke Test Survey',
    company: 'Example Co.',
    ceggPoints: 50,
    publishDate: '2026-01-01',
    expiryDate: '2026-12-31',
    isActive: true,
    blacklistSurvey: [surveyId],
  });
  check('survey create', newSurvey.status === 200 && newSurvey.body.data.id && newSurvey.body.data.surveyblacklistentity.blacklistSurveyId === surveyId, JSON.stringify(newSurvey.body));
  const updatedSurvey = await call('PUT', `/api/v1/surveys/update/${newSurvey.body.data.id}`, { name: 'Smoke Test Survey Updated', blacklistSurvey: [] });
  check('survey update clears blacklist', updatedSurvey.status === 200 && updatedSurvey.body.data.surveyblacklistentity === null, JSON.stringify(updatedSurvey.body));
  await call('DELETE', `/api/v1/surveys/delete/${newSurvey.body.data.id}`);

  const profiles = await call('GET', '/api/v1/profileManagement/getAll/100');
  check('13 profile sections', profiles.status === 200 && profiles.body.data.length === 13);
  const aboutId = '11111111-1111-4111-8111-111111111111';
  const section = await call('GET', `/api/v1/profileManagement/getOneDetails/${aboutId}/${panelistId}`);
  check('profile section details', section.status === 200 && section.body.data.name === 'About' && section.body.data.questions.length === 3 && section.body.data.questions[0].options.length === 4, JSON.stringify(section.body).slice(0, 300));
  const questions = await call('GET', `/api/v1/questions/getAll/${aboutId}/100`);
  check('questions by profile', questions.status === 200 && questions.body.data.length === 3);
  const questionId = questions.body.data[0].id;
  const question = await call('GET', `/api/v1/questions/getOne/${questionId}`);
  check('question with options', question.status === 200 && question.body.data.options.length === 4);
  const createdQuestion = await call('POST', '/api/v1/questions/create', {
    text: 'Smoke question?',
    profileId: aboutId,
    displayOrder: 9,
    displayType: 1,
    dataType: 1,
    isActive: true,
    options: [{ value: 'Yes', displayOrder: 1, isActive: true }, { value: 'No', displayOrder: 2, isActive: true }],
  });
  check('question create with options', createdQuestion.status === 200 && createdQuestion.body.data.options.length === 2, JSON.stringify(createdQuestion.body).slice(0, 300));
  const optionsList = await call('GET', `/api/v1/questions/getQuestionOptions/${createdQuestion.body.data.id}`);
  check('question options endpoint', optionsList.status === 200 && optionsList.body.data.length === 2);

  const sec = await call('GET', '/api/v1/sec/getAll/100');
  check('sec list', sec.status === 200 && sec.body.data.length === 2);
  const secQuestionList = await call('GET', `/api/v1/sec/get-SecQuestions/${sec.body.data.find((item) => item.name === 'Socio-economic Classification').id}`);
  check('sec questions with nested question/option', secQuestionList.status === 200 && secQuestionList.body.data.length === 2 && secQuestionList.body.data[0].question && secQuestionList.body.data[0].option && secQuestionList.body.data[0].options.length === 3, JSON.stringify(secQuestionList.body).slice(0, 300));

  const rewards = await call('GET', `/api/v1/rewards/getAllByUserId/${panelistId}/100`);
  check('panelist rewards totals', rewards.status === 200 && rewards.body.data.data.length === 5 && rewards.body.data.totalEarned === 535 && rewards.body.data.totalRedeemed === 250, JSON.stringify(rewards.body.data).slice(0, 200));
  const allRewards = await call('GET', '/api/v1/rewards/getAll/100');
  check('admin rewards list with user', allRewards.status === 200 && allRewards.body.data.length === 8 && allRewards.body.data[0].user && allRewards.body.data[0].user.email);

  const referrals = await call('GET', `/api/v1/referrals/getAllUserReferrals/${panelistId}/100`);
  check('panelist referrals', referrals.status === 200 && referrals.body.data.length === 4);
  const bulk = await call('POST', '/api/v1/referrals/bulkCreateReferrals', { users: [{ name: 'Smoke Friend', email: 'smoke.friend@example.com', phoneNumber: '+1 555 0199', userId: panelistId, referralStatus: 'Invited', referralMethod: 'File' }] });
  check('bulk referrals', bulk.status === 200 && bulk.body.data.length === 1, JSON.stringify(bulk.body));

  const requests = await call('GET', `/api/v1/redemptionRequest/getAllByUserId/${panelistId}/100`);
  check('panelist redemption requests totals', requests.status === 200 && requests.body.data.data.length === 2 && requests.body.data.totalEarned === 535 && requests.body.data.totalRedeemed === 250, JSON.stringify(requests.body.data).slice(0, 200));
  const allRequests = await call('GET', '/api/v1/redemptionRequest/getAll/100');
  check('admin redemption list with contact', allRequests.status === 200 && allRequests.body.data.length === 5 && allRequests.body.data[0].requestedUser && allRequests.body.data[0].requestedUser.email);
  const pending = allRequests.body.data.find((item) => item.redemptionRequestStatus === 'Pending' && item.userId === panelistId);
  const approved = await call('POST', '/api/v1/redemptionRequest/approveRequest', { id: pending.id, approvedById: adminId });
  check('approve redemption', approved.status === 200 && approved.body.data.redemptionRequestStatus === 'Approved' && approved.body.data.approvedById === adminId, JSON.stringify(approved.body).slice(0, 300));
  const rejected = await call('POST', '/api/v1/redemptionRequest/rejectRequest', { id: pending.id, approvedById: adminId });
  check('reject redemption', rejected.status === 200 && rejected.body.data.redemptionRequestStatus === 'Rejected');

  const newRequest = await call('POST', '/api/v1/redemptionRequest/create', {
    userId: panelistId,
    redemptionModeId: modes.body.data[0].id,
    redemptionModeTitle: modes.body.data[0].name,
    pointsRequested: 500,
    pointsRedeemed: 0,
    redemptionRequestStatus: 'Pending',
    notes: 'NA',
  });
  check('create redemption request', newRequest.status === 200 && newRequest.body.data.id && newRequest.body.data.requestedUser.email === 'panelist@example.com', JSON.stringify(newRequest.body).slice(0, 300));

  const modesCreate = await call('POST', '/api/v1/redemption/create', { name: 'Smoke Mode', description: 'Smoke test mode', minimumPoints: 100, useName: true, usePhone: false, useAddress: true });
  check('redemption mode create with booleans', modesCreate.status === 200 && modesCreate.body.data.useName === true && modesCreate.body.data.usePhone === false, JSON.stringify(modesCreate.body).slice(0, 300));

  const listTypes = ['registeredOnly', 'basicProfileOnly', 'bouncedOnly', 'deleteRequestOnly', 'unsubscribedRequestOnly', 'all'];
  for (const type of listTypes) {
    const res = await call('GET', `/api/v1/auth/user/list/1000/${type}`);
    check(`panelist list ${type}`, res.status === 200 && Array.isArray(res.body.data), JSON.stringify(res.body).slice(0, 200));
  }
  const panelists = await call('POST', '/api/v1/auth/user/allPanelist/1000', {});
  check('allPanelist returns profiles', panelists.status === 200 && panelists.body.data.some((item) => item.basic_profile && item.basic_profile.firstName === 'Jordan'));

  const overview = await call('GET', `/api/v1/auth/user/respondentProfileOverview/${panelistId}`);
  check('profile overview', overview.status === 200 && overview.body.data.result.length === 13 && overview.body.data.basicProfile.email === 'panelist@example.com');

  const getUser = await call('GET', `/api/v1/auth/user/get-user/${panelistId}`);
  check('get-user hides credentials', getUser.status === 200 && getUser.body.data.profile.firstName === 'Jordan' && getUser.body.data.dataValues.passwordHash === undefined);

  const signup = await call('POST', '/api/v1/auth/user/signup', { email: 'new.panelist@example.com', password: 'ExamplePass123!', phoneNumber: '+1 555 0198' });
  check('signup', signup.status === 200 && signup.body.data.id && signup.body.data.emailConfirmed === false, JSON.stringify(signup.body).slice(0, 200));
  const dupSignup = await call('POST', '/api/v1/auth/user/signup', { email: 'new.panelist@example.com', password: 'ExamplePass123!', phoneNumber: '+1 555 0197' });
  check('duplicate signup rejected', dupSignup.status === 400);
  const newLogin = await call('POST', '/api/v1/auth/user/login', { email: 'new.panelist@example.com', password: 'ExamplePass123!', registerType: 'password' });
  check('new user login', newLogin.status === 200 && newLogin.body.data.emailConfirmed === false && newLogin.body.data.basicProfile === null);
  const newUserId = newLogin.body.data.id;
  const verifyMobile = await call('POST', '/api/v1/auth/user/verify-mobile', { userId: newUserId, otp: '123456' });
  check('verify mobile (demo)', verifyMobile.status === 200 && verifyMobile.body.data.phoneNumberConfirmed === true && verifyMobile.body.data.emailConfirmed === false);
  const basic = await call('PUT', `/api/v1/auth/user/update-basic-profile/${newUserId}`, {
    firstName: 'New', lastName: 'Panelist', gender: 'Male', dateOfBirth: '1992-01-01', mobile: '+1 555 0198',
    country: 'Sampleland', state: 'Example State', city: 'Sample City', pinCode: '10001', addressLine1: '123 Example Street',
    addressLine2: 'NA', referralSource: 'Search engine', acceptTerms: true,
  });
  check('basic profile returns role', basic.status === 200 && basic.body.data.role === 'panelist' && basic.body.data.firstName === 'New', JSON.stringify(basic.body).slice(0, 300));
  const changePwd = await call('POST', '/api/v1/auth/user/change-password', { userId: newUserId, currentPassword: 'ExamplePass123!', newPassword: 'NewExamplePass123!' });
  check('change password', changePwd.status === 200);
  const relogin = await call('POST', '/api/v1/auth/user/login', { email: 'new.panelist@example.com', password: 'NewExamplePass123!', registerType: 'password' });
  check('login with new password', relogin.status === 200);

  const unsubscribe = await call('POST', `/api/v1/auth/user/unSubscribeUser/${newUserId}`, {});
  check('unsubscribe toggle', unsubscribe.status === 200 && Boolean(unsubscribe.body.data.unsubscribeDate));
  const deleteAction = await call('PUT', `/api/v1/auth/user/deleteActions/${newUserId}/reject`, {});
  check('delete action reject', deleteAction.status === 200);

  const notFound = await call('GET', '/api/v1/does-not-exist');
  check('unknown endpoint 404', notFound.status === 404 && notFound.body.status === 0);
  const validation = await call('POST', '/api/v1/labels/create', { name: '' });
  check('validation error shape', validation.status === 400 && validation.body.status === 0 && Array.isArray(validation.body.data));
  const invalidJson = await fetch(`${baseUrl}/api/v1/labels/create`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad json' });
  check('invalid JSON handled', invalidJson.status === 400);

  const docs = await fetch(`${baseUrl}/api-docs/`);
  const docsHtml = await docs.text();
  check('swagger docs served', docs.status === 200 && /Survey Client App API/i.test(docsHtml));

  if (adminToken) {
    const adminEndpoint = await call('GET', '/api/v1/auth/user/get-user/' + adminId, undefined, adminToken);
    check('token accepted on protected route', adminEndpoint.status === 200);
  }

  console.log(failures === 0 ? '\nAll smoke checks passed.' : `\n${failures} smoke check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('Smoke run failed:', err.message);
  process.exit(1);
});
