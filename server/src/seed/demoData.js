const bcrypt = require('bcryptjs');

const DAY_MS = 24 * 60 * 60 * 1000;

// Deterministic UUIDs (valid v4 format) keep example data stable across resets
// and make the seed easy to reference in docs and tests.
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

function buildDemoData(config) {
  const now = Date.now();
  const daysAgo = (days, hours = 0) => new Date(now - days * DAY_MS - hours * 3600 * 1000);
  const daysAhead = (days) => new Date(now + days * DAY_MS);
  const passwordHash = bcrypt.hashSync(config.demoUserPassword, 10);

  const ADMIN_ID = uuid(1);
  const PANELISTS = [
    { id: uuid(101), firstName: 'Jordan', lastName: 'Lee', email: 'panelist@example.com', city: 'Sample City', state: 'Example State', gender: 'Female', dob: '1991-04-12T00:00:00.000Z', phone: '+1 555 0101', status: 1 },
    { id: uuid(102), firstName: 'Taylor', lastName: 'Brooks', email: 'taylor.brooks@example.com', city: 'Metroville', state: 'Example State', gender: 'Male', dob: '1986-09-03T00:00:00.000Z', phone: '+1 555 0102', status: 1 },
    { id: uuid(103), firstName: 'Casey', lastName: 'Rivera', email: 'casey.rivera@example.com', city: 'Riverton', state: 'Northshire', gender: 'Female', dob: '1994-01-25T00:00:00.000Z', phone: '+1 555 0103', status: 1 },
    { id: uuid(104), firstName: 'Morgan', lastName: 'Patel', email: 'morgan.patel@example.com', city: 'Lakeside', state: 'Westford', gender: 'Male', dob: '1979-11-17T00:00:00.000Z', phone: '+1 555 0104', status: 0 },
    { id: uuid(105), firstName: 'Riley', lastName: 'Chen', email: 'riley.chen@example.com', city: 'Sample City', state: 'Example State', gender: 'Female', dob: '1998-06-30T00:00:00.000Z', phone: '+1 555 0105', status: 1, unsubscribeDate: daysAgo(9) },
    { id: uuid(106), firstName: 'Avery', lastName: 'Johnson', email: 'avery.johnson@example.com', city: 'Metroville', state: 'Example State', gender: 'Male', dob: '1983-02-08T00:00:00.000Z', phone: '+1 555 0106', status: 1, deleteRequestDate: daysAgo(4), deletedAt: daysAgo(4) },
    { id: uuid(107), firstName: 'Quinn', lastName: 'Nguyen', email: 'quinn.nguyen@example.com', city: 'Riverton', state: 'Northshire', gender: 'Female', dob: '1996-12-21T00:00:00.000Z', phone: '+1 555 0107', status: 1, emailConfirmed: false, bounced: true },
    { id: uuid(108), firstName: 'Drew', lastName: 'Carter', email: 'drew.carter@example.com', city: 'Lakeside', state: 'Westford', gender: 'Male', dob: '1975-07-09T00:00:00.000Z', phone: '+1 555 0108', status: 0, phoneNumberConfirmed: false },
  ];
  // JORDAN, TAYLOR, CASEY, RILEY -> panelists 1, 2, 3 and 5 (index 4).
  const [
    JORDAN, TAYLOR, CASEY, , RILEY,
  ] = PANELISTS.map((panelist) => panelist.id);

  const users = [
    {
      id: ADMIN_ID,
      email: 'admin@example.com',
      username: 'admin@example.com',
      phoneNumber: '+1 555 0100',
      passwordHash,
      registerType: 'password',
      role: 'admin',
      emailConfirmed: true,
      phoneNumberConfirmed: true,
      activeStatus: 1,
      createdAt: daysAgo(240),
      updatedAt: daysAgo(30),
    },
  ];

  const basicProfiles = [
    {
      userId: ADMIN_ID,
      firstName: 'Alex',
      lastName: 'Morgan',
      gender: 'Male',
      mobile: '+1 555 0100',
      dateOfBirth: '1988-03-21T00:00:00.000Z',
      referralSource: 'Internal',
      addressLine1: '123 Example Street',
      addressLine2: 'Suite 100',
      country: 'Sampleland',
      state: 'Example State',
      city: 'Sample City',
      pinCode: '10001',
      acceptTerms: true,
      createdAt: daysAgo(240),
      updatedAt: daysAgo(240),
    },
  ];

  PANELISTS.forEach((panelist, index) => {
    const createdAt = daysAgo(180 - index * 17, index * 3);
    users.push({
      id: panelist.id,
      email: panelist.email,
      username: panelist.email,
      phoneNumber: panelist.phone,
      passwordHash,
      registerType: 'password',
      role: 'panelist',
      emailConfirmed: panelist.emailConfirmed !== false,
      phoneNumberConfirmed: panelist.phoneNumberConfirmed !== false,
      activeStatus: panelist.status,
      bounced: Boolean(panelist.bounced),
      signupIp: `203.0.113.${10 + index}`,
      unsubscribeDate: panelist.unsubscribeDate || null,
      unsubscribeRequestDate: panelist.unsubscribeDate || null,
      deleteRequestDate: panelist.deleteRequestDate || null,
      deleteConfirmDate: null,
      deletedAt: panelist.deletedAt || null,
      createdAt,
      updatedAt: daysAgo(30 - index, index),
    });
    basicProfiles.push({
      userId: panelist.id,
      firstName: panelist.firstName,
      lastName: panelist.lastName,
      gender: panelist.gender,
      mobile: panelist.phone,
      dateOfBirth: panelist.dob,
      referralSource: 'Search engine',
      addressLine1: '123 Example Street',
      addressLine2: 'Apt 4B',
      country: 'Sampleland',
      state: panelist.state,
      city: panelist.city,
      pinCode: '10001',
      acceptTerms: true,
      createdAt,
      updatedAt: daysAgo(30 - index, index),
    });
  });

  // ------------------------------------------------------------ master data
  const countries = [
    { id: uuid(1001), name: 'Sampleland', createdAt: daysAgo(220), updatedAt: daysAgo(120) },
    { id: uuid(1002), name: 'Demoland', createdAt: daysAgo(200), updatedAt: daysAgo(110) },
  ];
  const states = [
    { id: uuid(1101), name: 'Example State', countryId: uuid(1001), createdAt: daysAgo(210), updatedAt: daysAgo(115) },
    { id: uuid(1102), name: 'Northshire', countryId: uuid(1001), createdAt: daysAgo(205), updatedAt: daysAgo(112) },
    { id: uuid(1103), name: 'Westford', countryId: uuid(1002), createdAt: daysAgo(190), updatedAt: daysAgo(100) },
  ];
  const cities = [
    { id: uuid(1201), name: 'Sample City', stateId: uuid(1101), tier: 1, createdAt: daysAgo(210), updatedAt: daysAgo(115) },
    { id: uuid(1202), name: 'Metroville', stateId: uuid(1101), tier: 1, createdAt: daysAgo(208), updatedAt: daysAgo(113) },
    { id: uuid(1203), name: 'Riverton', stateId: uuid(1102), tier: 2, createdAt: daysAgo(200), updatedAt: daysAgo(105) },
    { id: uuid(1204), name: 'Lakeside', stateId: uuid(1103), tier: 3, createdAt: daysAgo(190), updatedAt: daysAgo(100) },
  ];

  const partners = [
    {
      id: uuid(2001),
      name: 'Sample Panel Network',
      description: 'Partner network for demo survey traffic.',
      successUrl: 'https://partner.example.com/complete?status=complete',
      overQuotaUrl: 'https://partner.example.com/complete?status=overquota',
      disqualifiedUrl: 'https://partner.example.com/complete?status=terminate',
      badTerminatedUrl: 'https://partner.example.com/complete?status=quality',
      createdAt: daysAgo(150),
      updatedAt: daysAgo(60),
    },
    {
      id: uuid(2002),
      name: 'Example Insights Exchange',
      description: 'Secondary sample provider used for demo data.',
      successUrl: 'https://exchange.example.com/callback?result=done',
      overQuotaUrl: 'https://exchange.example.com/callback?result=full',
      disqualifiedUrl: 'https://exchange.example.com/callback?result=screenout',
      badTerminatedUrl: 'https://exchange.example.com/callback?result=quality',
      createdAt: daysAgo(140),
      updatedAt: daysAgo(45),
    },
    {
      id: uuid(2003),
      name: 'Demo Research Collective',
      description: 'Not yet attached to a survey.',
      successUrl: 'https://collective.example.com/complete',
      overQuotaUrl: 'https://collective.example.com/overquota',
      disqualifiedUrl: 'https://collective.example.com/terminate',
      badTerminatedUrl: 'https://collective.example.com/quality',
      createdAt: daysAgo(90),
      updatedAt: daysAgo(30),
    },
  ];

  const labels = [
    { id: uuid(2101), name: 'High Value', description: 'Panelists who complete surveys frequently.', createdAt: daysAgo(120), updatedAt: daysAgo(20) },
    { id: uuid(2102), name: 'New Joiner', description: 'Registered within the last 30 days.', createdAt: daysAgo(100), updatedAt: daysAgo(15) },
    { id: uuid(2103), name: 'Survey Champion', description: 'Completed more than ten surveys.', createdAt: daysAgo(80), updatedAt: daysAgo(10) },
    { id: uuid(2104), name: 'Needs Re-engagement', description: 'No survey activity in the last 60 days.', createdAt: daysAgo(60), updatedAt: daysAgo(5) },
  ];

  const marketingLinks = [
    { id: uuid(2201), name: 'Spring Campaign', description: 'Landing page link for the spring awareness campaign.', clicks: 348, createdAt: daysAgo(75), updatedAt: daysAgo(12) },
    { id: uuid(2202), name: 'Partner Referral Banner', description: 'Banner placed on partner websites.', clicks: 129, createdAt: daysAgo(50), updatedAt: daysAgo(8) },
    { id: uuid(2203), name: 'Newsletter Footer', description: 'Link included in the monthly newsletter.', clicks: 512, createdAt: daysAgo(30), updatedAt: daysAgo(3) },
  ];

  const redemptionModes = [
    { id: uuid(2301), name: 'Gift Voucher', description: 'Digital gift voucher delivered by email.', minimumPoints: 500, useName: true, usePhone: false, useAddress: false, createdAt: daysAgo(160), updatedAt: daysAgo(40) },
    { id: uuid(2302), name: 'Prepaid Wallet Top-up', description: 'Mobile wallet top-up processed within 7 business days.', minimumPoints: 250, useName: true, usePhone: true, useAddress: false, createdAt: daysAgo(150), updatedAt: daysAgo(35) },
    { id: uuid(2303), name: 'Charity Donation', description: 'Donate your points to a partner charity.', minimumPoints: 100, useName: false, usePhone: false, useAddress: false, createdAt: daysAgo(140), updatedAt: daysAgo(30) },
  ];

  // ---------------------------------------------------------------- surveys
  const surveys = [
    {
      id: uuid(3001),
      name: 'Consumer Shopping Habits 2026',
      company: 'Example Retail Co.',
      client: 'Example Retail Co.',
      description: 'A short survey about online and in-store shopping preferences.',
      isActive: true,
      ceggPoints: 120,
      surveyType: 'Open',
      pointAllocationType: 'Manual',
      publishDate: daysAgo(6),
      expiryDate: daysAhead(20),
      closeDate: daysAhead(20),
      userLimitCutoff: 500,
      userLimitCommitted: 180,
      surveyLength: 10,
      outlierCutoffTime: 3,
      costPerInterview: 4.5,
      minimumInterviewDuration: 120,
      useUniqueLinks: true,
      ipUnique: true,
      isPaused: false,
      surveyUrlIdentifier: 'SURVEY-1',
      url: 'https://surveys.example.com/s/consumer-shopping-2026',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      createdAt: daysAgo(16),
      updatedAt: daysAgo(2),
    },
    {
      id: uuid(3002),
      name: 'Streaming & Media Trends',
      company: 'Demo Media Group',
      client: 'Demo Media Group',
      description: 'Questions about streaming subscriptions and viewing habits.',
      isActive: true,
      ceggPoints: 90,
      surveyType: 'Open',
      pointAllocationType: 'Manual',
      publishDate: daysAgo(3),
      expiryDate: daysAhead(12),
      closeDate: daysAhead(12),
      userLimitCutoff: 300,
      userLimitCommitted: 96,
      surveyLength: 8,
      outlierCutoffTime: 2,
      costPerInterview: 3.25,
      minimumInterviewDuration: 90,
      useUniqueLinks: true,
      ipUnique: true,
      isPaused: false,
      surveyUrlIdentifier: 'SURVEY-2',
      url: 'https://surveys.example.com/s/media-trends',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      createdAt: daysAgo(10),
      updatedAt: daysAgo(1),
    },
    {
      id: uuid(3003),
      name: 'Personal Finance Check-up',
      company: 'Sample Bank',
      client: 'Sample Bank',
      description: 'A study on budgeting, savings and banking preferences.',
      isActive: true,
      ceggPoints: 150,
      surveyType: 'Open',
      pointAllocationType: 'Manual',
      publishDate: daysAgo(12),
      expiryDate: daysAhead(5),
      closeDate: daysAhead(5),
      userLimitCutoff: 400,
      userLimitCommitted: 342,
      surveyLength: 12,
      outlierCutoffTime: 4,
      costPerInterview: 5.0,
      minimumInterviewDuration: 150,
      useUniqueLinks: true,
      ipUnique: true,
      isPaused: false,
      surveyUrlIdentifier: 'SURVEY-3',
      url: 'https://surveys.example.com/s/personal-finance',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      createdAt: daysAgo(25),
      updatedAt: daysAgo(4),
    },
    {
      id: uuid(3004),
      name: 'Healthy Snacking Study',
      company: 'Example Foods',
      client: 'Example Foods',
      description: 'Closed study about snack choices and nutrition labels.',
      isActive: false,
      ceggPoints: 75,
      surveyType: 'Close',
      pointAllocationType: 'Manual',
      publishDate: daysAgo(60),
      expiryDate: daysAgo(15),
      closeDate: daysAgo(15),
      userLimitCutoff: 250,
      userLimitCommitted: 250,
      surveyLength: 7,
      outlierCutoffTime: 2,
      costPerInterview: 2.75,
      minimumInterviewDuration: 80,
      useUniqueLinks: false,
      ipUnique: false,
      isPaused: false,
      surveyUrlIdentifier: 'SURVEY-4',
      url: 'https://surveys.example.com/s/healthy-snacking',
      country: 'Demoland',
      disclaimer: 'This study is now closed.',
      createdAt: daysAgo(70),
      updatedAt: daysAgo(15),
    },
    {
      id: uuid(3005),
      name: 'Commuter Travel Survey',
      company: 'Sample Transit Authority',
      client: 'Sample Transit Authority',
      description: 'How people get to work and what they value in public transport.',
      isActive: true,
      ceggPoints: 100,
      surveyType: 'Open',
      pointAllocationType: 'Manual',
      publishDate: daysAgo(1),
      expiryDate: daysAhead(30),
      closeDate: daysAhead(30),
      userLimitCutoff: 600,
      userLimitCommitted: 42,
      surveyLength: 9,
      outlierCutoffTime: 3,
      costPerInterview: 3.8,
      minimumInterviewDuration: 100,
      useUniqueLinks: true,
      ipUnique: true,
      isPaused: false,
      surveyUrlIdentifier: 'SURVEY-5',
      url: 'https://surveys.example.com/s/commuter-travel',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
    },
  ];

  const blacklistedSurveys = [
    { id: uuid(3101), surveyId: uuid(3002), blacklistSurveyId: uuid(3004) },
  ];

  // ------------------------------------------------------- profile sections
  const profileSections = [
    ['About', '11111111-1111-4111-8111-111111111111'],
    ['Personal Finance', '22222222-2222-4222-8222-222222222222'],
    ['Shopping', '33333333-3333-4333-8333-333333333333'],
    ['Travel', '44444444-4444-4444-8444-444444444444'],
    ['Leisure & Activity', '55555555-5555-4555-8555-555555555555'],
    ['Media', '66666666-6666-4666-8666-666666666666'],
    ['Household', '77777777-7777-4777-8777-777777777777'],
    ['Health & Wellness', '88888888-8888-4888-8888-888888888888'],
    ['Professional', '99999999-9999-4999-8999-999999999999'],
    ['Electronics', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'],
    ['Smokers', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'],
    ['Auto', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'],
    ['Food and Beverage', 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'],
  ];

  const profiles = [];
  const questions = [];
  const options = [];
  let questionCounter = 40001;
  let optionCounter = 50001;

  const addQuestion = ({ profileId, text, hint, displayOrder, displayType, dataType, isActive = true, optionValues }) => {
    const questionId = uuid(questionCounter);
    questionCounter += 1;
    questions.push({
      id: questionId,
      profileId,
      text,
      hint: hint || null,
      displayOrder,
      isActive,
      displayType,
      dataType: dataType || 1,
      createdAt: daysAgo(120),
      updatedAt: daysAgo(30),
    });
    const createdOptions = optionValues.map((value, index) => {
      const optionId = uuid(optionCounter);
      optionCounter += 1;
      options.push({
        id: optionId,
        questionId,
        value,
        hint: null,
        displayOrder: index + 1,
        isActive: true,
        createdAt: daysAgo(120),
        updatedAt: daysAgo(30),
      });
      return optionId;
    });
    return { questionId, optionIds: createdOptions };
  };

  profileSections.forEach(([name, id], index) => {
    const profileId = id;
    profiles.push({
      id: profileId,
      name,
      description: `Qualification questions for the ${name} profile section.`,
      displayOrder: index + 1,
      createdAt: daysAgo(120 - index),
      updatedAt: daysAgo(30 - index),
    });
    addQuestion({
      profileId,
      text: `${name}: how often do you engage with this category?`,
      hint: 'Select the option that fits best.',
      displayOrder: 1,
      displayType: 1,
      dataType: 1,
      optionValues: ['Daily', 'Weekly', 'Monthly', 'Rarely'],
    });
    addQuestion({
      profileId,
      text: `Which statement best describes your interest in ${name.toLowerCase()}?`,
      hint: null,
      displayOrder: 2,
      displayType: 2,
      dataType: 1,
      optionValues: ['Very interested', 'Somewhat interested', 'Not interested'],
    });
    addQuestion({
      profileId,
      text: `Which of these apply to you (${name})?`,
      hint: 'Select all that apply.',
      displayOrder: 3,
      displayType: 4,
      dataType: 1,
      optionValues: [
        'Research online before buying',
        'Follow recommendations from friends',
        'Prefer well-known brands',
      ],
    });
  });

  // ------------------------------------------- socio-economic classification
  const sec = [
    { id: uuid(6001), name: 'Socio-economic Classification', description: 'Standard SEC questions asked at registration.', isActive: 1, createdAt: daysAgo(130), updatedAt: daysAgo(30) },
    { id: uuid(6002), name: 'Household Profile', description: 'Household composition and income band questions.', isActive: 1, createdAt: daysAgo(125), updatedAt: daysAgo(25) },
  ];
  const secQuestions = [];

  const secQuestionSeeds = [
    {
      secId: uuid(6001),
      text: 'What is the highest level of education completed in your household?',
      displayOrder: 1,
      displayType: 1,
      optionValues: ['High school', 'Bachelor degree', 'Master degree or higher'],
    },
    {
      secId: uuid(6001),
      text: 'Which best describes your current employment status?',
      displayOrder: 2,
      displayType: 2,
      optionValues: ['Employed full-time', 'Employed part-time', 'Student', 'Not currently employed'],
    },
    {
      secId: uuid(6002),
      text: 'How many people live in your household?',
      displayOrder: 1,
      displayType: 1,
      optionValues: ['1', '2', '3-4', '5 or more'],
    },
  ];
  secQuestionSeeds.forEach((seed, index) => {
    const created = addQuestion({
      profileId: null,
      text: seed.text,
      hint: null,
      displayOrder: seed.displayOrder,
      displayType: seed.displayType,
      dataType: 1,
      optionValues: seed.optionValues,
    });
    secQuestions.push({
      id: uuid(6101 + index),
      socioeconomicclassificationid: seed.secId,
      questionId: created.questionId,
      operand: 1,
      optionIds: created.optionIds.join(','),
      createdAt: daysAgo(125),
      updatedAt: daysAgo(25),
    });
  });

  // -------------------------------------------------------- rewards & referrals
  const rewardSeeds = [
    { userId: JORDAN, points: 120, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: uuid(3001), days: 5 },
    { userId: JORDAN, points: 90, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: uuid(3002), days: 3 },
    { userId: JORDAN, points: 150, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: uuid(3003), days: 11 },
    { userId: JORDAN, points: 100, rewardType: 'Referral Bonus', rewardStatus: 'Credited', referralId: uuid(2601), days: 8 },
    { userId: JORDAN, points: 75, rewardType: 'Survey Completion', rewardStatus: 'Pending', surveyId: uuid(3004), days: 20 },
    { userId: TAYLOR, points: 120, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: uuid(3001), days: 5 },
    { userId: CASEY, points: 90, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: uuid(3002), days: 3 },
    { userId: RILEY, points: 150, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: uuid(3003), days: 11 },
  ];
  const rewards = rewardSeeds.map((seed, index) => ({
    id: uuid(2501 + index),
    userId: seed.userId,
    points: seed.points,
    rewardType: seed.rewardType,
    rewardStatus: seed.rewardStatus,
    surveyId: seed.surveyId || null,
    referralId: seed.referralId || null,
    rewardDate: daysAgo(seed.days),
    createdAt: daysAgo(seed.days),
    updatedAt: daysAgo(seed.days),
  }));

  const referralSeeds = [
    { userId: JORDAN, name: 'Sam Taylor', email: 'sam.taylor@example.com', phoneNumber: '+1 555 0111', referralStatus: 'Completed', referralMethod: 'Manual' },
    { userId: JORDAN, name: 'Jamie Fox', email: 'jamie.fox@example.com', phoneNumber: '+1 555 0112', referralStatus: 'Joined', referralMethod: 'Manual' },
    { userId: JORDAN, name: 'Robin Patel', email: 'robin.patel@example.com', phoneNumber: '+1 555 0113', referralStatus: 'Invited', referralMethod: 'File' },
    { userId: JORDAN, name: 'Dana Kim', email: 'dana.kim@example.com', phoneNumber: '+1 555 0114', referralStatus: 'Invited', referralMethod: 'File' },
    { userId: TAYLOR, name: 'Chris Owen', email: 'chris.owen@example.com', phoneNumber: '+1 555 0115', referralStatus: 'Completed', referralMethod: 'Manual' },
    { userId: CASEY, name: 'Pat Riley', email: 'pat.riley@example.com', phoneNumber: '+1 555 0116', referralStatus: 'Joined', referralMethod: 'File' },
  ];
  const referrals = referralSeeds.map((seed, index) => ({
    id: uuid(2601 + index),
    userId: seed.userId,
    name: seed.name,
    email: seed.email,
    phoneNumber: seed.phoneNumber,
    referralStatus: seed.referralStatus,
    referralMethod: seed.referralMethod,
    createdAt: daysAgo(40 - index * 5),
    updatedAt: daysAgo(30 - index * 5),
  }));

  const modeById = new Map(redemptionModes.map((mode) => [mode.id, mode]));
  const redemptionSeeds = [
    { userId: JORDAN, modeId: uuid(2301), pointsRequested: 500, pointsRedeemed: 500, status: 'Pending', approvedById: null, days: 6 },
    { userId: JORDAN, modeId: uuid(2302), pointsRequested: 250, pointsRedeemed: 250, status: 'Redeemed', approvedById: ADMIN_ID, days: 14 },
    { userId: TAYLOR, modeId: uuid(2301), pointsRequested: 1000, pointsRedeemed: 1000, status: 'Approved', approvedById: ADMIN_ID, days: 9 },
    { userId: CASEY, modeId: uuid(2303), pointsRequested: 150, pointsRedeemed: 150, status: 'Rejected', approvedById: null, cancelledById: ADMIN_ID, days: 12 },
    { userId: RILEY, modeId: uuid(2302), pointsRequested: 300, pointsRedeemed: 300, status: 'Pending', approvedById: null, days: 2 },
  ];
  const redemptionRequests = redemptionSeeds.map((seed, index) => ({
    id: uuid(2401 + index),
    userId: seed.userId,
    redemptionModeId: seed.modeId,
    redemptionModeTitle: modeById.get(seed.modeId).name,
    requestDate: daysAgo(seed.days),
    pointsRequested: seed.pointsRequested,
    pointsRedeemed: seed.pointsRedeemed,
    redemptionRequestStatus: seed.status,
    notes: null,
    adminNotes: null,
    redemptionDate: ['Redeemed', 'Approved'].includes(seed.status) ? daysAgo(seed.days - 1) : null,
    cancellationDate: seed.status === 'Rejected' ? daysAgo(seed.days - 1) : null,
    approvedById: seed.approvedById,
    cancelledById: seed.cancelledById || null,
    createdAt: daysAgo(seed.days),
    updatedAt: daysAgo(Math.max(seed.days - 1, 0)),
  }));

  return {
    adminId: ADMIN_ID,
    users,
    basicProfiles,
    countries,
    states,
    cities,
    partners,
    labels,
    marketingLinks,
    redemptionModes,
    surveys,
    blacklistedSurveys,
    profiles,
    questions,
    options,
    sec,
    secQuestions,
    rewards,
    referrals,
    redemptionRequests,
  };
}

module.exports = { buildDemoData, DAY_MS };
