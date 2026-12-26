import {
  createFixtures,
  DEMO_ADMIN,
  DEMO_PANELIST,
  profileOverviewFor,
  PROFILE_SECTION_IDS,
  type DemoDb,
} from './fixtures';

type MockResult = { status: number; body: any };

const ok = (data: any, message = 'success'): MockResult => ({
  status: 200,
  body: { status: 1, message, data },
});

const fail = (message: string, status = 404): MockResult => ({
  status,
  body: { status: 0, message, data: null },
});

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

let idCounter = 100;
const nextId = (prefix: string) => `${prefix}-${++idCounter}`;

const limitFrom = (value: string | undefined, fallback = 10000) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const withUser = (db: DemoDb, userId: string) => db.users.find((user) => user.id === userId || user.userId === userId);

const assignmentFor = (db: DemoDb, surveyId: string, userId: string) => db.surveyAssignments.find(
  (item) => item.surveyId === surveyId && item.userId === userId,
);

const adminDashboard = () => ({
  totalSurveys: { name: 'Total Surveys', points: 5 },
  completeSurveys: { name: 'Completed Surveys', points: 3 },
  incompleteSurveys: { name: 'Incomplete Surveys', points: 1 },
  notStartedSurveys: { name: 'Not Started Surveys', points: 1 },
  overallAttemptedPercentage: { name: 'Overall Attempted', points: 62 },
  totalLeft: { name: 'Panelists Remaining', points: 742 },
  totalReferralsApproved: { name: 'Referrals Approved', points: 6 },
  totalReferralsPoints: { name: 'Referral Points', points: 240 },
  totalReferralsStatistics: { name: 'Referral Statistics', points: 4 },
  totalRewardPoints: { name: 'Reward Points', points: 980 },
});

const panelistDashboard = () => ({
  totalSurveys: { name: 'Total Surveys', points: 8 },
  completeSurveys: { name: 'Completed Surveys', points: 5 },
  incompleteSurveys: { name: 'Incomplete Surveys', points: 1 },
  notStartedSurveys: { name: 'Not Started Surveys', points: 2 },
  overallAttemptedPercentage: { name: 'Overall Attempted', points: 62 },
  totalLeft: { name: 'Points Left', points: 210 },
  totalReferralsApproved: { name: 'Referrals Approved', points: 2 },
  totalReferralsPoints: { name: 'Referral Points', points: 100 },
  totalReferralsStatistics: { name: 'Referral Statistics', points: 4 },
  totalRewardPoints: { name: 'Reward Points', points: 460 },
});

const profileSectionFor = (db: DemoDb, profileId: string) => db.profileSections.find(
  (section) => section.id === profileId || section.name === profileId,
);

const getOrCreateProfileMock = (db: DemoDb, profileId: string) => {
  const section = profileSectionFor(db, profileId);
  const questions = section ? section.questions.map((question) => ({
    ...question,
    createdAt: section.createdAt,
    updatedAt: section.updatedAt,
  })) : [];
  return {
    id: section ? section.id : profileId,
    name: section ? section.name : 'About',
    questions,
    response: {},
  };
};

export function createMockBackend() {
  const db = createFixtures();

  const userAccountFor = (userId: string) => {
    const user = withUser(db, userId);
    if (!user) {
      return null;
    }
    return {
      profile: user.basic_profile,
      dataValues: {
        id: user.id,
        userId: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        unsubscribeDate: user.unsubscribeDate,
        deletedAt: user.deletedAt,
        deleteRequestDate: user.deleteRequestDate,
        emailConfirmed: user.emailConfirmed,
        phoneNumberConfirmed: user.phoneNumberConfirmed,
      },
      aboutme: user.aboutme,
      email: user.email,
    };
  };

  const createUser = (body: any) => {
    const id = nextId('user');
    const email = body.email || `user.${id}@example.com`;
    const [firstName, lastName] = body.name
      ? String(body.name).split(' ')
      : [body.firstName || 'New', body.lastName || 'Panelist'];
    const basic = {
      id: nextId('bp'),
      userId: id,
      firstName,
      lastName: lastName || 'Panelist',
      email,
      mobile: body.phoneNumber || '',
      phoneNumber: body.phoneNumber || '',
      gender: body.gender || 'Male',
      dateOfBirth: body.dateOfBirth || '1992-01-01T00:00:00.000Z',
      addressLine1: body.addressLine1 || '123 Example Street',
      city: body.city || 'Sample City',
      state: body.state || 'Example State',
      country: body.country || 'Sampleland',
      pinCode: body.pinCode || '10001',
    };
    const now = new Date().toISOString();
    const user: any = {
      id,
      userId: id,
      role: 'panelist',
      firstName: basic.firstName,
      lastName: basic.lastName,
      email,
      phoneNumber: body.phoneNumber || '',
      emailConfirmed: true,
      phoneNumberConfirmed: true,
      activeStatus: 1,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      unsubscribeDate: null,
      deleteRequestDate: null,
      deleteConfirmDate: null,
      deletedAt: null,
      bounced: false,
      basic_profile: basic,
      basicProfile: basic,
      profile: basic,
      aboutme: '',
    };
    db.users.unshift(user);
    return user;
  };

  const handle = (methodRaw: string, rawUrl: string, rawBody: any): MockResult => {
    const method = (methodRaw || 'get').toLowerCase();
    const body = rawBody && typeof rawBody === 'object' ? rawBody : {};
    let url = String(rawUrl || '');
    url = url.replace(/^https?:\/\/[^/]+/i, '');
    const [pathOnly, queryString = ''] = url.split('?');
    const path = pathOnly.replace(/^\/+/, '').replace(/\/+$/, '');
    const query = new URLSearchParams(queryString);
    const seg = path.split('/');
    const has = (prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
    const rest = (prefix: string) => path.slice(prefix.length).replace(/^\/+/, '');

    if (!has('api/v1')) {
      return fail(`Demo backend: unsupported endpoint ${method.toUpperCase()} /${path}`, 404);
    }
    const apiPath = `api/v1/${rest('api/v1')}`;

    // ------------------------------------------------------------------ auth
    if (apiPath === 'api/v1/auth/user/login' && method === 'post') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!email || !body.password) {
        return fail('Email and password are required.', 400);
      }
      const knownPanelist = db.users.find((user) => user.email.toLowerCase() === email);
      const isPanelist = Boolean(knownPanelist) || email.includes('panelist') || email.includes('respondent');
      const base = isPanelist ? DEMO_PANELIST : DEMO_ADMIN;
      const panelistUser = knownPanelist || withUser(db, DEMO_PANELIST.id);
      const user = isPanelist && panelistUser ? {
        ...base,
        email,
        firstName: email === DEMO_PANELIST.email ? DEMO_PANELIST.firstName : panelistUser.firstName,
        lastName: email === DEMO_PANELIST.email ? DEMO_PANELIST.lastName : panelistUser.lastName,
        basicProfile: panelistUser.basic_profile,
      } : {
        ...base,
        email,
        basicProfile: {
          id: 'bp-admin',
          firstName: base.firstName,
          lastName: base.lastName,
          email,
          gender: 'Male',
          dateOfBirth: '1988-03-21T00:00:00.000Z',
          city: 'Sample City',
          state: 'Example State',
          country: 'Sampleland',
          pinCode: '10001',
          mobile: '+1 555 0100',
          addressLine1: '123 Example Street',
        },
      };
      return ok(user);
    }

    if (apiPath === 'api/v1/auth/user/signup' && method === 'post') {
      const user = createUser({ email: body.email, phoneNumber: body.phoneNumber, role: 'panelist' });
      user.emailConfirmed = false;
      user.phoneNumberConfirmed = false;
      return ok({ ...user, emailConfirmed: false, phoneNumberConfirmed: false, basicProfile: null });
    }

    if (apiPath === 'api/v1/auth/user/verify-mobile' && method === 'post') {
      return ok({
        id: body.userId || DEMO_PANELIST.id,
        email: body.email || 'new.panelist@example.com',
        emailConfirmed: false,
        phoneNumberConfirmed: true,
        basicProfile: null,
        role: 'panelist',
      });
    }

    if (apiPath === 'api/v1/auth/user/verify-email' && method === 'get') {
      return ok({ verified: true, email: query.get('email') || '' }, 'Email verified successfully');
    }

    if (apiPath === 'api/v1/auth/user/reset-password' && method === 'post') {
      return { status: 200, body: { status: 1, message: 'If an account exists for that email, a password reset link has been sent.', data: {} } };
    }

    if (/^api\/v1\/auth\/user\/Updatenew-password\/[^/]+$/.test(apiPath) && method === 'post') {
      return ok({});
    }

    if (apiPath === 'api/v1/auth/user/change-password' && method === 'post') {
      return ok({});
    }

    if (apiPath === 'api/v1/auth/user/updateDeviceToken' && method === 'post') {
      return ok({});
    }

    if (/^api\/v1\/auth\/user\/uploadProfile$/.test(apiPath) && method === 'post') {
      return ok({ imagePath: '' }, 'Profile image uploaded');
    }

    if (/^api\/v1\/auth\/user\/update-basic-profile\/[^/]+$/.test(apiPath) && (method === 'put' || method === 'post')) {
      const userId = seg[seg.length - 1];
      const user = withUser(db, userId);
      if (user) {
        Object.assign(user.basic_profile, {
          firstName: body.firstName || user.basic_profile.firstName,
          lastName: body.lastName || user.basic_profile.lastName,
          gender: body.gender || user.basic_profile.gender,
          dateOfBirth: body.dateOfBirth || user.basic_profile.dateOfBirth,
          addressLine1: body.addressLine1 || user.basic_profile.addressLine1,
          city: body.city || user.basic_profile.city,
          state: body.state || user.basic_profile.state,
          country: body.country || user.basic_profile.country,
          pinCode: body.pinCode || user.basic_profile.pinCode,
        });
      }
      return ok({ id: userId, role: 'panelist', ...user });
    }

    if (apiPath === 'api/v1/auth/user/respondentProfileOverview' || apiPath.startsWith('api/v1/auth/user/respondentProfileOverview/')) {
      const userId = apiPath.split('/')[5] || DEMO_PANELIST.id;
      const overview = profileOverviewFor(userId);
      const account = userAccountFor(userId);
      if (account) {
        overview.basicProfile = { ...account.profile, ...account.dataValues } as any;
        overview.users = {
          unsubscribeDate: account.dataValues.unsubscribeDate,
          deleteRequestDate: account.dataValues.deleteRequestDate,
          deleteConfirmDate: null,
          userId,
        } as any;
      }
      return ok(overview);
    }

    if (/^api\/v1\/auth\/user\/get-user\//.test(apiPath)) {
      const userId = apiPath.split('/')[5];
      const account = userAccountFor(userId);
      if (!account) {
        return ok(null);
      }
      return ok(account);
    }

    if (/^api\/v1\/auth\/user\/userNotifications\//.test(apiPath)) {
      return ok(db.notifications);
    }

    if (/^api\/v1\/auth\/user\/unSubscribeUser\//.test(apiPath) && method === 'post') {
      const userId = apiPath.split('/')[5];
      const user = withUser(db, userId);
      if (user) {
        user.unsubscribeDate = user.unsubscribeDate ? null : new Date().toISOString();
      }
      return ok({ unsubscribeDate: user ? user.unsubscribeDate : null });
    }

    if (/^api\/v1\/auth\/user\/temporaryDelete\//.test(apiPath) && method === 'post') {
      const userId = apiPath.split('/')[5];
      const user = withUser(db, userId);
      if (user) {
        user.deletedAt = user.deletedAt ? null : new Date().toISOString();
        user.deleteRequestDate = user.deletedAt;
      }
      return ok({});
    }

    if (/^api\/v1\/auth\/user\/permanentlyDelete\/[^/]+\/(user|admin)$/.test(apiPath) && method === 'post') {
      const userId = seg[5];
      db.users = db.users.filter((user) => user.id !== userId);
      return ok({});
    }

    if (/^api\/v1\/auth\/user\/deleteActions\/[^/]+\/[^/]+$/.test(apiPath) && method === 'put') {
      const userId = seg[5];
      const action = seg[6] || '';
      const user = withUser(db, userId) as any;
      if (user) {
        const now = new Date().toISOString();
        if (action.toLowerCase().includes('approve')) {
          user.deleteConfirmDate = now;
          user.deletedAt = now;
        }
        if (action.toLowerCase().includes('reject')) {
          user.deleteRequestDate = null;
          user.deletedAt = null;
        }
      }
      return ok({});
    }

    if (/^api\/v1\/auth\/user\/list\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const limit = limitFrom(seg[5]);
      const type = seg[6];
      let rows: any[] = [];
      if (type === 'registeredOnly') {
        rows = db.users.filter((user) => !user.basic_profile || user.phoneNumberConfirmed === false);
      } else if (type === 'basicProfileOnly') {
        rows = db.users.filter((user) => Boolean(user.basic_profile));
      } else if (type === 'bouncedOnly') {
        rows = db.users.filter((user) => user.bounced);
      } else if (type === 'deleteRequestOnly') {
        rows = db.users.filter((user) => Boolean(user.deleteRequestDate));
      } else if (type === 'unsubscribedRequestOnly') {
        rows = db.users.filter((user) => Boolean(user.unsubscribeDate));
      }
      return ok(rows.slice(0, limit));
    }

    if (/^api\/v1\/auth\/user\/allPanelist\/[^/]+$/.test(apiPath) && method === 'post') {
      const limit = limitFrom(seg[5]);
      return ok(db.users.slice(0, limit));
    }

    if (/^api\/v1\/auth\/user\/panelistProfile\/[^/]+$/.test(apiPath) && method === 'get') {
      const userId = apiPath.split('/')[5];
      const profile = db.panelistProfiles[userId] || db.panelistProfiles[DEMO_PANELIST.id];
      return { status: 200, body: { status: 1, message: 'success', data: { ...profile, profile: { ...profile.profile, email: (withUser(db, userId) || {}).email } } } };
    }

    // ------------------------------------------------------------- dashboard
    if (apiPath === 'api/v1/surveys/adminRespondentDashboardWeb' && method === 'get') {
      return ok(adminDashboard());
    }
    if (/^api\/v1\/surveys\/userRespondentDashboardWeb\//.test(apiPath) && method === 'get') {
      return ok(panelistDashboard());
    }
    if (apiPath === 'api/v1/surveys/getAllPartnerUsers' && method === 'get') {
      return ok([
        { survey_id: 'survey-1', country: 'Sampleland', rid: 'TMP-0001', status: 'Completed', ip: '203.0.113.10', createdAt: db.surveyAssignments[0].createdAt, updatedAt: db.surveyAssignments[0].updatedAt, surveyName: 'Consumer Shopping Habits 2026', partnerName: 'Sample Panel Network' },
        { survey_id: 'survey-2', country: 'Sampleland', rid: 'TMP-0002', status: 'Completed', ip: '203.0.113.11', createdAt: db.surveyAssignments[1].createdAt, updatedAt: db.surveyAssignments[1].updatedAt, surveyName: 'Streaming & Media Trends', partnerName: 'Example Insights Exchange' },
        { survey_id: 'survey-2', country: 'Demoland', rid: 'TMP-0003', status: 'Terminated', ip: '203.0.113.12', createdAt: db.surveyAssignments[2].createdAt, updatedAt: db.surveyAssignments[2].updatedAt, surveyName: 'Streaming & Media Trends', partnerName: 'Example Insights Exchange' },
      ]);
    }

    // ---------------------------------------------------------------- surveys
    if (apiPath === 'api/v1/surveys/getAll' || /^api\/v1\/surveys\/getAll\/[^/]+$/.test(apiPath)) {
      const limit = limitFrom(seg[4]);
      return ok(db.surveys.slice(0, limit));
    }

    if (apiPath === 'api/v1/surveys/create' && method === 'post') {
      const now = new Date().toISOString();
      const survey = {
        ...body,
        id: nextId('survey'),
        isActive: body.isActive === true || body.isActive === 'true' || body.isActive === 'Yes',
        createdAt: now,
        updatedAt: now,
        assignedSurveys: [],
        surveypartners: [],
      };
      db.surveys.unshift(survey as any);
      return ok(survey);
    }

    if (/^api\/v1\/surveys\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const survey = db.surveys.find((item) => item.id === id) as any;
      if (!survey) {
        return fail('Survey not found.');
      }
      Object.assign(survey, body, {
        id,
        isActive: body.isActive === true || body.isActive === 'true' || body.isActive === 'Yes',
        updatedAt: new Date().toISOString(),
      });
      return ok(survey);
    }

    if (/^api\/v1\/surveys\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.surveys = db.surveys.filter((item) => item.id !== id);
      return ok({});
    }

    if (apiPath === 'api/v1/surveys/add-partners' && method === 'post') {
      const partners: any[] = Array.isArray(body.partners) ? body.partners : [];
      if (partners.length > 0) {
        const surveyId = partners[0].surveyId;
        const survey = db.surveys.find((item) => item.id === surveyId) as any;
        if (survey) {
          survey.surveypartners = partners.map((partner) => ({ partnerId: partner.partnerId }));
        }
      }
      return ok({});
    }

    if (/^api\/v1\/surveys\/getAll-template\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const surveyId = seg[4];
      const limit = limitFrom(seg[5]);
      return ok(db.surveyTemplates.filter((item) => item.surveyId === surveyId).slice(0, limit));
    }
    if (apiPath === 'api/v1/surveys/create-template' && method === 'post') {
      const now = new Date().toISOString();
      const template = { ...body, id: nextId('template'), isActive: body.isActive ? 1 : 0, createdAt: now, updatedAt: now };
      db.surveyTemplates.unshift(template as any);
      return ok(template);
    }
    if (/^api\/v1\/surveys\/getOne-template\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.surveyTemplates.find((item) => item.id === seg[4]) || null);
    }
    if (/^api\/v1\/surveys\/update-template\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const template = db.surveyTemplates.find((item) => item.id === id) as any;
      if (template) {
        Object.assign(template, body, { id, isActive: body.isActive ? 1 : 0, updatedAt: new Date().toISOString() });
      }
      return ok(template || {});
    }
    if (/^api\/v1\/surveys\/delete-template\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.surveyTemplates = db.surveyTemplates.filter((item) => item.id !== id);
      return ok({});
    }

    if (/^api\/v1\/surveys\/getOneDetails\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      const survey = db.surveys.find((item) => item.id === id);
      if (!survey) {
        return fail('Survey not found.');
      }
      const assignedUsers = db.users.map((user, index) => ({
        id: `assign-${id}-${user.id}`,
        userId: user.id,
        surveyId: id,
        status: ['Completed', 'Completed', 'Started', 'Not Started', 'Completed'][index % 5],
        temporarySurveyLinkId: `TMP-${id.replace('survey-', '')}${String(index + 1).padStart(2, '0')}`,
        temporarySurveyLink: 'https://surveys.example.com/start/demo-link',
        createdAt: db.surveyAssignments[index % db.surveyAssignments.length].createdAt,
        updatedAt: db.surveyAssignments[index % db.surveyAssignments.length].updatedAt,
      }));
      const rows = db.users.slice(0, 6).map((user, index) => ({
        id: `row-${id}-${user.id}`,
        userId: user.id,
        firstName: user.basic_profile.firstName,
        lastName: user.basic_profile.lastName,
        gender: user.basic_profile.gender,
        createdAt: assignedUsers[index].createdAt,
        updatedAt: assignedUsers[index].updatedAt,
        user: { email: user.email },
      }));
      return ok({ data: survey, user: rows, assignUsers: assignedUsers.slice(0, 6) });
    }

    if (/^api\/v1\/surveys\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.surveys.find((item) => item.id === seg[4]) || null);
    }

    if (/^api\/v1\/surveys\/panelist-surveys\/[^/]+$/.test(apiPath) && method === 'get') {
      const userId = seg[4];
      const rows = db.surveys.slice(0, 4).map((survey, index) => ({
        id: `assigned-${userId}-${survey.id}`,
        status: ['Completed', 'Completed', 'Started', 'Not Started'][index],
        createdAt: db.surveyAssignments[index % db.surveyAssignments.length].createdAt,
        updatedAt: db.surveyAssignments[index % db.surveyAssignments.length].updatedAt,
        expiryDate: survey.expiryDate,
        temporarySurveyLink: 'https://surveys.example.com/start/demo-link',
        survey: {
          id: survey.id,
          name: survey.name,
          description: survey.description,
          ceggPoints: survey.ceggPoints,
          disclaimer: survey.disclaimer,
          expiryDate: survey.expiryDate,
        },
      }));
      return ok(rows);
    }

    if (/^api\/v1\/surveys\/panelist-one-surveys\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      const survey = db.surveys.find((item) => item.id === id) || db.surveys[0];
      return ok({
        id: `assigned-${id}`,
        status: 'Not Started',
        createdAt: new Date().toISOString(),
        expiryDate: survey.expiryDate,
        survey: {
          id: survey.id,
          name: survey.name,
          description: survey.description,
          ceggPoints: survey.ceggPoints,
          disclaimer: survey.disclaimer,
        },
      });
    }

    if (apiPath === 'api/v1/surveys/GetUserOneAssignedSurveyCallback' && method === 'post') {
      const survey = db.surveys.find((item) => item.id === body.surveyId) || db.surveys[0];
      return ok({
        id: `callback-${body.surveyId || 'survey-1'}`,
        status: body.status || 'Completed',
        updatedAt: new Date().toISOString(),
        url: null,
        user: { firstName: DEMO_PANELIST.firstName, lastName: DEMO_PANELIST.lastName },
        surveysDetails: {
          survey: {
            id: survey.id,
            name: survey.name,
            ceggPoints: survey.ceggPoints,
            disclaimer: survey.disclaimer,
            country: survey.country,
          },
        },
      });
    }

    if (apiPath === 'api/v1/surveys/createSurveyPartnerUser' && method === 'post') {
      return ok({
        id: nextId('partner-user'),
        survey: db.surveys.find((item) => item.id === body.surveyId) || db.surveys[0],
        temporarySurveyLink: 'https://surveys.example.com/start/partner-demo-link',
        partner: db.partners[0],
      });
    }

    // -------------------------------------------------------- email schedule
    if (/^api\/v1\/SurveyEmailSchedule\/getAll\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const surveyId = apiPath.split('/')[3];
      const limit = limitFrom(apiPath.split('/')[4]);
      return ok(db.emailSchedules.filter((item) => item.surveyId === surveyId).slice(0, limit));
    }
    if (apiPath === 'api/v1/SurveyEmailSchedule/create' && method === 'post') {
      const now = new Date().toISOString();
      const schedule = { ...body, id: nextId('schedule'), scheduleStatus: 'Scheduled', scheduleType: 'Invitation', createdAt: now, updatedAt: now };
      db.emailSchedules.unshift(schedule as any);
      return ok(schedule);
    }
    if (/^api\/v1\/SurveyEmailSchedule\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.emailSchedules.find((item) => item.id === seg[4]) || null);
    }
    if (/^api\/v1\/SurveyEmailSchedule\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const schedule = db.emailSchedules.find((item) => item.id === id) as any;
      if (schedule) {
        Object.assign(schedule, body, { id, updatedAt: new Date().toISOString() });
      }
      return ok(schedule || {});
    }
    if (/^api\/v1\/SurveyEmailSchedule\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.emailSchedules = db.emailSchedules.filter((item) => item.id !== id);
      return ok({});
    }
    if (/^api\/v1\/SurveyEmailSchedule\/sendNow\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      const schedule = db.emailSchedules.find((item) => item.id === id) as any;
      if (schedule) {
        schedule.scheduleStatus = 'Sent';
      }
      return ok(schedule || {});
    }

    // --------------------------------------------------------------- partners
    if (apiPath === 'api/v1/partners/getAll' || /^api\/v1\/partners\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.partners.slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/partners/create' && method === 'post') {
      const now = new Date().toISOString();
      const partner = { ...body, id: nextId('partner'), createdAt: now, updatedAt: now };
      db.partners.unshift(partner as any);
      return ok(partner);
    }
    if (/^api\/v1\/partners\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const partner = db.partners.find((item) => item.id === id) as any;
      if (partner) {
        Object.assign(partner, body, { id, updatedAt: new Date().toISOString() });
      }
      return ok(partner || {});
    }
    if (/^api\/v1\/partners\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.partners.find((item) => item.id === seg[4]) || null);
    }

    // ----------------------------------------------------------------- labels
    if (apiPath === 'api/v1/labels/getAll' || /^api\/v1\/labels\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.labels.slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/labels/create' && method === 'post') {
      const now = new Date().toISOString();
      const label = { ...body, id: nextId('label'), createdAt: now, updatedAt: now };
      db.labels.unshift(label as any);
      return ok(label);
    }
    if (/^api\/v1\/labels\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const label = db.labels.find((item) => item.id === id) as any;
      if (label) {
        Object.assign(label, body, { id, updatedAt: new Date().toISOString() });
      }
      return ok(label || {});
    }
    if (/^api\/v1\/labels\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.labels.find((item) => item.id === seg[4]) || null);
    }

    // -------------------------------------------------------- marketing links
    if (apiPath === 'api/v1/marketingLinks/getAll' || /^api\/v1\/marketingLinks\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.marketingLinks.slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/marketingLinks/create' && method === 'post') {
      const now = new Date().toISOString();
      const link = { ...body, id: nextId('mlink'), clicks: Number(body.clicks) || 0, createdAt: now, updatedAt: now };
      db.marketingLinks.unshift(link as any);
      return ok(link);
    }
    if (/^api\/v1\/marketingLinks\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const link = db.marketingLinks.find((item) => item.id === id) as any;
      if (link) {
        Object.assign(link, body, { id, clicks: Number(body.clicks) || 0, updatedAt: new Date().toISOString() });
      }
      return ok(link || {});
    }
    if (/^api\/v1\/marketingLinks\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.marketingLinks.find((item) => item.id === seg[4]) || null);
    }

    // --------------------------------------------------------- redemption modes
    if (apiPath === 'api/v1/redemption/getAll' || /^api\/v1\/redemption\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.redemptionModes.slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/redemption/create' && method === 'post') {
      const now = new Date().toISOString();
      const mode = {
        ...body,
        id: nextId('rmode'),
        minimumPoints: Number(body.minimumPoints) || 0,
        useName: Boolean(body.useName),
        usePhone: Boolean(body.usePhone),
        useAddress: Boolean(body.useAddress),
        createdAt: now,
        updatedAt: now,
      };
      db.redemptionModes.unshift(mode as any);
      return ok(mode);
    }
    if (/^api\/v1\/redemption\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const mode = db.redemptionModes.find((item) => item.id === id) as any;
      if (mode) {
        Object.assign(mode, body, {
          id,
          minimumPoints: Number(body.minimumPoints) || 0,
          useName: Boolean(body.useName),
          usePhone: Boolean(body.usePhone),
          useAddress: Boolean(body.useAddress),
          updatedAt: new Date().toISOString(),
        });
      }
      return ok(mode || {});
    }
    if (/^api\/v1\/redemption\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.redemptionModes.find((item) => item.id === seg[4]) || null);
    }

    // ----------------------------------------------------- redemption requests
    const requestView = (request: any) => {
      const user = withUser(db, request.userId);
      const mode = db.redemptionModes.find((item) => item.id === request.modeId);
      const contact = { email: user ? user.email : 'panelist@example.com', phoneNumber: user ? user.phoneNumber : '+1 555 0101', firstName: user?.basic_profile.firstName, lastName: user?.basic_profile.lastName };
      return {
        id: request.id,
        userId: request.userId,
        pointsRequested: request.pointsRequested,
        pointsRedeemed: request.pointsRedeemed,
        redemptionModeTitle: mode ? mode.name : 'Gift Voucher',
        redemptionModeId: request.modeId,
        redemptionRequestStatus: request.status,
        approvedById: request.approvedById,
        cancelledById: request.cancelledById,
        requestDate: request.requestDate || request.createdAt || new Date().toISOString(),
        createdAt: request.createdAt || request.requestDate || new Date().toISOString(),
        updatedAt: request.updatedAt || request.requestDate || new Date().toISOString(),
        requestedUser: contact,
        user: contact,
      };
    };

    if (apiPath === 'api/v1/redemptionRequest/getAll' || /^api\/v1\/redemptionRequest\/getAll\/[^/]+$/.test(apiPath)) {
      const limit = limitFrom(seg[4], 100);
      return ok(db.redemptions.slice(0, limit).map(requestView));
    }
    if (/^api\/v1\/redemptionRequest\/getAllByUserId\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const userId = seg[4];
      const rows = db.redemptions.filter((item) => item.userId === userId).map(requestView);
      const rewards = db.rewards.filter((item) => item.userId === userId);
      const totalEarned = rewards.reduce((sum, item) => sum + (Number(item.points) || 0), 0);
      const totalRedeemed = rows.filter((item) => ['Redeemed', 'Approved'].includes(item.redemptionRequestStatus)).reduce((sum, item) => sum + item.pointsRedeemed, 0);
      const totalPendingRedeemed = rows.filter((item) => item.redemptionRequestStatus === 'Pending').reduce((sum, item) => sum + item.pointsRedeemed, 0);
      return ok({ data: rows, totalEarned, totalRedeemed, totalPendingRedeemed });
    }
    if (apiPath === 'api/v1/redemptionRequest/create' && method === 'post') {
      const now = new Date().toISOString();
      const request = {
        id: nextId('redemption'),
        userId: body.userId || DEMO_PANELIST.id,
        modeId: body.redemptionModeId || body.modeId || db.redemptionModes[0].id,
        pointsRequested: Number(body.points) || Number(body.pointsRequested) || 0,
        pointsRedeemed: Number(body.points) || Number(body.pointsRequested) || 0,
        status: 'Pending',
        approvedById: null,
        cancelledById: null,
        requestDate: now,
        createdAt: now,
        updatedAt: now,
      };
      db.redemptions.unshift(request as any);
      return ok(requestView(request));
    }
    if (apiPath === 'api/v1/redemptionRequest/approveRequest' && method === 'post') {
      const id = body.id || body.requestId;
      const request = db.redemptions.find((item: any) => item.id === id) as any;
      if (request) {
        request.status = 'Approved';
        request.approvedById = 'u-admin';
        request.cancelledById = null;
      }
      return ok(request ? requestView(request) : {});
    }
    if (apiPath === 'api/v1/redemptionRequest/rejectRequest' && method === 'post') {
      const id = body.id || body.requestId;
      const request = db.redemptions.find((item: any) => item.id === id) as any;
      if (request) {
        request.status = 'Rejected';
        request.cancelledById = 'u-admin';
        request.approvedById = null;
      }
      return ok(request ? requestView(request) : {});
    }

    // ---------------------------------------------------------------- rewards
    const rewardView = (reward: any, index: number) => {
      const user = withUser(db, reward.userId);
      const survey = reward.surveyId ? db.surveys.find((item) => item.id === reward.surveyId) : null;
      const referral = reward.referralIndex !== undefined ? db.referrals[reward.referralIndex] : null;
      return {
        id: reward.id || `reward-${index + 1}`,
        userId: reward.userId,
        points: reward.points,
        rewardType: reward.rewardType,
        rewardDate: reward.rewardDate || reward.createdAt,
        rewardStatus: reward.rewardStatus,
        createdAt: reward.createdAt || reward.rewardDate || new Date().toISOString(),
        updatedAt: reward.updatedAt || reward.rewardDate || new Date().toISOString(),
        user: user ? { email: user.email, phoneNumber: user.phoneNumber, firstName: user.basic_profile.firstName, lastName: user.basic_profile.lastName } : null,
        referral: referral ? { firstName: referral.name.split(' ')[0], lastName: referral.name.split(' ').slice(1).join(' ') } : null,
        survey: survey ? { id: survey.id, name: survey.name } : null,
      };
    };

    if (apiPath === 'api/v1/rewards/getAll' || /^api\/v1\/rewards\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.rewards.slice(0, limitFrom(seg[4])).map(rewardView));
    }
    if (/^api\/v1\/rewards\/getAllByUserId\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const userId = seg[4];
      const limit = limitFrom(seg[5]);
      const rows = db.rewards.filter((item) => item.userId === userId).slice(0, limit).map(rewardView);
      const totalPoints = rows.reduce((sum, item) => sum + (Number(item.points) || 0), 0);
      return ok({ data: rows, totalPoints, totalEarned: totalPoints, totalRedeemed: 0, totalPendingRedeemed: 0 });
    }

    // -------------------------------------------------------------- referrals
    const referralView = (referral: any, index: number) => ({
      id: referral.id || `referral-${index + 1}`,
      userId: referral.userId,
      name: referral.name,
      email: referral.email,
      phoneNumber: referral.phoneNumber,
      referralStatus: referral.referralStatus,
      referralMethod: referral.referralMethod,
      createdAt: referral.createdAt || new Date().toISOString(),
      updatedAt: referral.updatedAt || new Date().toISOString(),
    });

    if (apiPath === 'api/v1/referrals/getAll' || /^api\/v1\/referrals\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.referrals.slice(0, limitFrom(seg[4])).map(referralView));
    }
    if (/^api\/v1\/referrals\/getAllUserReferrals\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const userId = seg[4];
      return ok(db.referrals.filter((item) => item.userId === userId).map(referralView));
    }
    if ((apiPath === 'api/v1/referrals/create' || apiPath === 'api/v1/referrals/bulkCreateReferrals') && method === 'post') {
      const now = new Date().toISOString();
      const addReferral = (entry: any) => {
        const record = {
          id: nextId('referral'),
          userId: entry.userId || DEMO_PANELIST.id,
          name: entry.name || 'New Friend',
          email: entry.email || 'friend@example.com',
          phoneNumber: entry.phoneNumber || entry.mobile || '',
          referralStatus: entry.referralStatus || 'Invited',
          referralMethod: entry.referralMethod || 'Manual',
          createdAt: now,
          updatedAt: now,
        };
        db.referrals.unshift(record as any);
        return record;
      };
      if (apiPath.endsWith('bulkCreateReferrals')) {
        const users = Array.isArray(body.users) ? body.users : [];
        return ok(users.map(addReferral));
      }
      return ok(referralView(addReferral(body), 0));
    }

    // ----------------------------------------------------------------- country
    if (apiPath === 'api/v1/country/getAll' || /^api\/v1\/country\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.countries.slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/country/create' && method === 'post') {
      const now = new Date().toISOString();
      const country = { id: nextId('country'), name: body.name || 'New Country', createdAt: now, updatedAt: now };
      db.countries.push(country as any);
      return ok(country);
    }
    if (/^api\/v1\/country\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const country = db.countries.find((item) => item.id === id) as any;
      if (country) {
        country.name = body.name || country.name;
        country.updatedAt = new Date().toISOString();
      }
      return ok(country || {});
    }
    if (apiPath === 'api/v1/country/sortnumber-check' && method === 'post') {
      return ok(null);
    }
    if (apiPath === 'api/v1/country/getAllStates' || /^api\/v1\/country\/getAllStates\/[^/]+$/.test(apiPath)) {
      return ok(db.states.slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/country/getAllCities' || /^api\/v1\/country\/getAllCities\/[^/]+$/.test(apiPath)) {
      return ok(db.cities.slice(0, limitFrom(seg[4])));
    }
    if (/^api\/v1\/country\/getAllStatesByCountryId\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const countryId = seg[4];
      const limit = limitFrom(seg[5]);
      return ok(db.states.filter((state) => state.countryId === countryId).slice(0, limit));
    }
    if (/^api\/v1\/country\/getAllCitiesByStateId\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const stateId = seg[4];
      const limit = limitFrom(seg[5]);
      return ok(db.cities.filter((city) => city.stateId === stateId).slice(0, limit));
    }
    if (/^api\/v1\/country\/getAllStatesAndCitiesByZipCode\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok([
        { ...db.cities[0], state: db.states[0], country: db.countries[0] },
        { ...db.cities[1], state: db.states[0], country: db.countries[0] },
      ]);
    }
    if (apiPath === 'api/v1/country/createState' && method === 'post') {
      const now = new Date().toISOString();
      const country = db.countries.find((item) => item.id === body.countryId);
      const state = { id: nextId('state'), name: body.name || 'New State', countryId: body.countryId, country: country || null, createdAt: now, updatedAt: now };
      db.states.push(state as any);
      return ok(state);
    }
    if (apiPath === 'api/v1/country/createCity' && method === 'post') {
      const now = new Date().toISOString();
      const state = db.states.find((item) => item.id === body.stateId);
      const city = {
        id: nextId('city'),
        name: body.name || 'New City',
        stateId: body.stateId,
        tier: body.tier || 'Tier 1',
        state: state || null,
        country: state ? db.countries.find((item) => item.id === state.countryId) || null : null,
        countryId: state ? state.countryId : null,
        createdAt: now,
        updatedAt: now,
      };
      db.cities.push(city as any);
      return ok(city);
    }
    if (/^api\/v1\/country\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      const country = db.countries.find((item) => item.id === id);
      const state = db.states.find((item) => item.id === id);
      const city = db.cities.find((item) => item.id === id);
      return ok(country || state || city || null);
    }

    // --------------------------------------------------------------------- sec
    if (apiPath === 'api/v1/sec/getAll' || /^api\/v1\/sec\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.secCategories.map(({ questions, ...rest }) => rest).slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/sec/create' && method === 'post') {
      const now = new Date().toISOString();
      const category = {
        id: nextId('sec'),
        name: body.name || 'New SEC',
        description: body.description || '',
        isActive: Number(body.isActive) ? 1 : 0,
        createdAt: now,
        updatedAt: now,
        questions: [],
      };
      db.secCategories.unshift(category as any);
      return ok(category);
    }
    if (/^api\/v1\/sec\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const category = db.secCategories.find((item) => item.id === id) as any;
      if (category) {
        category.name = body.name || category.name;
        category.description = body.description || '';
        category.isActive = Number(body.isActive) ? 1 : 0;
        category.updatedAt = new Date().toISOString();
      }
      return ok(category || {});
    }
    if (/^api\/v1\/sec\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      const category = db.secCategories.find((item) => item.id === seg[4]);
      if (!category) {
        return ok(null);
      }
      const { questions, ...rest } = category;
      return ok(rest);
    }
    if (apiPath === 'api/v1/sec/create-questions' && method === 'post') {
      const category = db.secCategories.find((item) => item.id === body.secId || item.id === body.categoryId || item.id === body.sec) as any;
      if (!category) {
        return fail('SEC category not found.');
      }
      const now = new Date().toISOString();
      const options = Array.isArray(body.options) ? body.options.map((option: any, index: number) => ({
        id: option.id || nextId('opt'),
        value: option.value || option.text || `Option ${index + 1}`,
      })) : [];
      const question = {
        id: nextId('sec-q'),
        text: body.text || body.question || 'Untitled question',
        displayType: Number(body.displayType) || 1,
        displayOrder: Number(body.displayOrder) || category.questions.length + 1,
        isActive: 1,
        hint: body.hint || '',
        options,
        createdAt: now,
        updatedAt: now,
      };
      if (body.id) {
        const existingIndex = category.questions.findIndex((item) => item.id === body.id);
        if (existingIndex >= 0) {
          const existing = category.questions[existingIndex] as any;
          Object.assign(existing, question, { id: existing.id, createdAt: existing.createdAt || now });
          return ok(existing);
        }
      }
      category.questions.push(question as any);
      return ok(question);
    }
    if (/^api\/v1\/sec\/get-SecQuestion\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      for (const category of db.secCategories) {
        const question = category.questions.find((item) => item.id === id);
        if (question) {
          return ok({ ...question, secId: category.id, categoryId: category.id, sec: category.id });
        }
      }
      return ok(null);
    }
    if (/^api\/v1\/sec\/get-SecQuestions\/[^/]+$/.test(apiPath) && method === 'get') {
      const category = db.secCategories.find((item) => item.id === seg[4]);
      return ok(category ? category.questions.map((question) => ({ ...question, secId: category.id })) : []);
    }
    if (/^api\/v1\/sec\/remove-question\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.secCategories.forEach((category) => {
        category.questions = category.questions.filter((item) => item.id !== id);
      });
      return ok({});
    }

    // ---------------------------------------------------------------- samples
    if (apiPath === 'api/v1/samples/getAll' || /^api\/v1\/samples\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.samples.map(({ questions, ...rest }) => rest).slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/samples/create' && method === 'post') {
      const now = new Date().toISOString();
      const sample = {
        id: nextId('sample'),
        name: body.name || 'New Sample',
        description: body.description || '',
        gender: body.gender || 'All',
        isActive: body.isActive === true || body.isActive === 'true' || body.isActive === 1,
        createdAt: now,
        updatedAt: now,
        questions: [],
      };
      db.samples.unshift(sample as any);
      return ok(sample);
    }
    if (/^api\/v1\/samples\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const sample = db.samples.find((item) => item.id === id) as any;
      if (sample) {
        Object.assign(sample, {
          name: body.name || sample.name,
          description: body.description || '',
          gender: body.gender || sample.gender,
          isActive: body.isActive === true || body.isActive === 'true' || body.isActive === 1,
          updatedAt: new Date().toISOString(),
        });
      }
      return ok(sample || {});
    }
    if (/^api\/v1\/samples\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      const sample = db.samples.find((item) => item.id === seg[4]);
      if (!sample) {
        return ok(null);
      }
      const { questions, ...rest } = sample;
      return ok(rest);
    }
    if (/^api\/v1\/samples\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.samples = db.samples.filter((item) => item.id !== id);
      return ok({});
    }
    if (apiPath === 'api/v1/samples/create-questions' && method === 'post') {
      const sample = db.samples.find((item) => item.id === body.sampleId || item.id === body.sample) as any;
      if (!sample) {
        return fail('Sample not found.');
      }
      const now = new Date().toISOString();
      const options = Array.isArray(body.options) ? body.options.map((option: any, index: number) => ({
        id: option.id || nextId('opt'),
        value: option.value || option.text || `Option ${index + 1}`,
      })) : [];
      const question = {
        id: nextId('sample-q'),
        text: body.text || body.question || 'Untitled question',
        displayType: Number(body.displayType) || 1,
        displayOrder: Number(body.displayOrder) || sample.questions.length + 1,
        isActive: 1,
        hint: body.hint || '',
        options,
        createdAt: now,
        updatedAt: now,
      };
      if (body.id) {
        const existingIndex = sample.questions.findIndex((item) => item.id === body.id);
        if (existingIndex >= 0) {
          const existing = sample.questions[existingIndex] as any;
          Object.assign(existing, question, { id: existing.id, createdAt: existing.createdAt || now });
          return ok(existing);
        }
      }
      sample.questions.push(question as any);
      return ok(question);
    }
    if (/^api\/v1\/samples\/get-SampleQuestion\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      for (const sample of db.samples) {
        const question = sample.questions.find((item) => item.id === id);
        if (question) {
          return ok({ ...question, sampleId: sample.id, sample: sample.id });
        }
      }
      return ok(null);
    }
    if (/^api\/v1\/samples\/get-SampleQuestions\/[^/]+$/.test(apiPath) && method === 'get') {
      const sample = db.samples.find((item) => item.id === seg[4]);
      return ok(sample ? sample.questions.map((question) => ({ ...question, sampleId: sample.id })) : []);
    }
    if (/^api\/v1\/samples\/remove-question\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.samples.forEach((sample) => {
        sample.questions = sample.questions.filter((item) => item.id !== id);
      });
      return ok({});
    }

    // ------------------------------------------------------ profile management
    if (apiPath === 'api/v1/profileManagement/getAll' || /^api\/v1\/profileManagement\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.profileSections.map(({ questions, ...rest }) => rest).slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/profileManagement/create' && method === 'post') {
      const now = new Date().toISOString();
      const section = {
        id: nextId('profile'),
        name: body.name || 'New Profile',
        description: body.description || '',
        displayOrder: Number(body.displayOrder) || db.profileSections.length + 1,
        createdAt: now,
        updatedAt: now,
        questions: [],
      };
      db.profileSections.push(section as any);
      return ok(section);
    }
    if (/^api\/v1\/profileManagement\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const section = db.profileSections.find((item) => item.id === id) as any;
      if (section) {
        section.name = body.name || section.name;
        section.description = body.description || '';
        section.displayOrder = Number(body.displayOrder) || section.displayOrder;
        section.updatedAt = new Date().toISOString();
      }
      return ok(section || {});
    }
    if (/^api\/v1\/profileManagement\/getOneDetails\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(getOrCreateProfileMock(db, seg[4]));
    }
    if (/^api\/v1\/profileManagement\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      const section = db.profileSections.find((item) => item.id === seg[4]);
      if (!section) {
        return ok(null);
      }
      const { questions, ...rest } = section;
      return ok(rest);
    }
    if (/^api\/v1\/profileManagement\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.profileSections = db.profileSections.filter((item) => item.id !== id);
      return ok({});
    }
    if (apiPath === 'api/v1/profileManagement/createUserProfiles' && method === 'post') {
      return ok({ saved: true });
    }

    // -------------------------------------------------------------- questions
    if (/^api\/v1\/questions\/getAll\/[^/]+\/[^/]+$/.test(apiPath) && method === 'get') {
      const profileId = seg[4];
      const limit = limitFrom(seg[5]);
      const section = profileSectionFor(db, profileId);
      return ok(section ? section.questions.slice(0, limit) : []);
    }
    if (apiPath === 'api/v1/questions/create' && method === 'post') {
      const section = db.profileSections.find((item) => item.id === body.profileId || item.id === body.profileManagementId) as any;
      if (!section) {
        return fail('Profile section not found.');
      }
      const now = new Date().toISOString();
      const question = {
        id: nextId('q'),
        text: body.text || body.question || 'Untitled question',
        displayType: Number(body.displayType) || 1,
        displayOrder: Number(body.displayOrder) || section.questions.length + 1,
        isActive: 1,
        hint: body.hint || '',
        createdAt: now,
        updatedAt: now,
        options: Array.isArray(body.options) ? body.options : [],
      };
      section.questions.push(question as any);
      return ok(question);
    }
    if (/^api\/v1\/questions\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      for (const section of db.profileSections) {
        const question = section.questions.find((item) => item.id === id) as any;
        if (question) {
          Object.assign(question, {
            text: body.text || question.text,
            displayType: Number(body.displayType) || question.displayType,
            displayOrder: Number(body.displayOrder) || question.displayOrder,
            hint: body.hint !== undefined ? body.hint : question.hint,
            updatedAt: new Date().toISOString(),
          });
          return ok(question);
        }
      }
      return ok({});
    }
    if (/^api\/v1\/questions\/getQuestionOptions\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      for (const section of db.profileSections) {
        const question = section.questions.find((item) => item.id === id);
        if (question) {
          return ok(question.options);
        }
      }
      return ok([]);
    }
    if (/^api\/v1\/questions\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      const id = seg[4];
      for (const section of db.profileSections) {
        const question = section.questions.find((item) => item.id === id);
        if (question) {
          return ok({ ...question, options: question.options.map((option) => ({ ...option, isActive: 1, questionId: question.id })) });
        }
      }
      return ok(null);
    }
    if (/^api\/v1\/questions\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.profileSections.forEach((section) => {
        section.questions = section.questions.filter((item) => item.id !== id);
      });
      return ok({});
    }
    if (/^api\/v1\/options\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.profileSections.forEach((section) => {
        section.questions.forEach((question) => {
          question.options = question.options.filter((option) => option.id !== id);
        });
      });
      return ok({});
    }

    // ------------------------------------------------------------ newsletters
    if (apiPath === 'api/v1/newsLetters/getAll' || /^api\/v1\/newsLetters\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.newsletters.map(({ sampleIds, ...rest }) => rest).slice(0, limitFrom(seg[4])));
    }
    if (apiPath === 'api/v1/newsLetters/create' && method === 'post') {
      const now = new Date().toISOString();
      const newsletter = {
        ...body,
        id: nextId('newsletter'),
        newsletterStatus: body.newsletterStatus || 'Draft',
        createdAt: now,
        updatedAt: now,
        sampleIds: body.sampleIds || [],
      };
      db.newsletters.unshift(newsletter as any);
      return ok(newsletter);
    }
    if (/^api\/v1\/newsLetters\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const newsletter = db.newsletters.find((item) => item.id === id) as any;
      if (newsletter) {
        Object.assign(newsletter, body, { id, updatedAt: new Date().toISOString() });
      }
      return ok(newsletter || {});
    }
    if (/^api\/v1\/newsLetters\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      return ok(db.newsletters.find((item) => item.id === seg[4]) || null);
    }
    if (/^api\/v1\/newsLetters\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.newsletters = db.newsletters.filter((item) => item.id !== id);
      return ok({});
    }
    if (apiPath === 'api/v1/newsLetters/create-newsletter-sample' && method === 'post') {
      return ok({ id: nextId('newsletter-sample'), ...body });
    }

    // --------------------------------------------------------------- messages
    const messageView = (message: any, index: number) => {
      const user = withUser(db, message.userId);
      return {
        id: message.id || `message-${index + 1}`,
        queryType: message.queryType,
        body: message.body,
        queryStatus: message.queryStatus,
        createdAt: message.createdAt,
        updatedAt: message.updatedAt,
        userId: message.userId,
        user: user ? { email: user.email, firstName: user.basic_profile.firstName, lastName: user.basic_profile.lastName } : null,
      };
    };

    if (apiPath === 'api/v1/messages/getAll' || /^api\/v1\/messages\/getAll\/[^/]+$/.test(apiPath)) {
      return ok(db.messages.slice(0, limitFrom(seg[4])).map(messageView));
    }
    if (apiPath === 'api/v1/messages/create' && method === 'post') {
      const now = new Date().toISOString();
      const message = {
        id: nextId('message'),
        userId: body.userId || DEMO_PANELIST.id,
        queryType: body.queryType || 'General',
        body: body.body || body.message || '',
        queryStatus: 'Pending',
        createdAt: now,
        updatedAt: now,
      };
      db.messages.unshift(message as any);
      return ok(messageView(message, 0));
    }
    if (/^api\/v1\/messages\/getOne\/[^/]+$/.test(apiPath) && method === 'get') {
      const index = db.messages.findIndex((item) => item.id === seg[4]);
      return ok(index >= 0 ? messageView(db.messages[index], index) : null);
    }
    if (/^api\/v1\/messages\/update\/[^/]+$/.test(apiPath) && method === 'put') {
      const id = seg[4];
      const message = db.messages.find((item) => item.id === id) as any;
      if (message) {
        Object.assign(message, body, { id, updatedAt: new Date().toISOString() });
      }
      return ok(message || {});
    }
    if (/^api\/v1\/messages\/delete\/[^/]+$/.test(apiPath) && method === 'delete') {
      const id = seg[4];
      db.messages = db.messages.filter((item) => item.id !== id);
      return ok({});
    }

    return fail(`Demo backend: endpoint not implemented (${method.toUpperCase()} /${path})`, 404);
  };

  return {
    handle,
    db,
  };
}

export { PROFILE_SECTION_IDS };
