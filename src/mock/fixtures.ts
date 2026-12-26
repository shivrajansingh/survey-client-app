const DAY = 24 * 60 * 60 * 1000;
const BASE = Date.now();

const daysAgo = (days: number, hours = 0) => new Date(BASE - days * DAY - hours * 3600 * 1000).toISOString();
const daysAhead = (days: number) => new Date(BASE + days * DAY).toISOString();

export const PROFILE_SECTION_IDS: Record<string, string> = {
  About: '11111111-1111-4111-8111-111111111111',
  'Personal Finance': '22222222-2222-4222-8222-222222222222',
  Shopping: '33333333-3333-4333-8333-333333333333',
  Travel: '44444444-4444-4444-8444-444444444444',
  'Leisure & Activity': '55555555-5555-4555-8555-555555555555',
  Media: '66666666-6666-4666-8666-666666666666',
  Household: '77777777-7777-4777-8777-777777777777',
  'Health & Wellness': '88888888-8888-4888-8888-888888888888',
  Professional: '99999999-9999-4999-8999-999999999999',
  Electronics: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  Smokers: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  Auto: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  'Food and Beverage': 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
};

export const DEMO_ADMIN = {
  id: 'u-admin',
  token: 'demo-admin-token',
  role: 'admin',
  roleName: 'Administrator',
  firstName: 'Alex',
  lastName: 'Morgan',
  email: 'admin@example.com',
  phoneNumber: '+1 555 0100',
  emailConfirmed: true,
  phoneNumberConfirmed: true,
};

export const DEMO_PANELIST = {
  id: 'u-panelist',
  token: 'demo-panelist-token',
  role: 'panelist',
  roleName: 'Panelist',
  firstName: 'Jordan',
  lastName: 'Lee',
  email: 'panelist@example.com',
  phoneNumber: '+1 555 0101',
  emailConfirmed: true,
  phoneNumberConfirmed: true,
};

const makeBasicProfile = (firstName: string, lastName: string, email: string, overrides: Record<string, any> = {}) => ({
  id: `bp-${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
  userId: overrides.userId,
  firstName,
  lastName,
  email,
  mobile: overrides.mobile || '+1 555 0100',
  phoneNumber: overrides.mobile || '+1 555 0100',
  gender: overrides.gender || 'Female',
  dateOfBirth: overrides.dateOfBirth || '1990-05-14T00:00:00.000Z',
  addressLine1: overrides.addressLine1 || '123 Example Street',
  addressLine2: overrides.addressLine2 || 'Apt 4B',
  city: overrides.city || 'Sample City',
  state: overrides.state || 'Example State',
  country: overrides.country || 'Sampleland',
  pinCode: overrides.pinCode || '10001',
  imagePath: '',
  ...overrides,
});

export const createFixtures = () => {
  const countries = [
    { id: 'country-1', name: 'Sampleland', createdAt: daysAgo(220), updatedAt: daysAgo(120) },
    { id: 'country-2', name: 'Demoland', createdAt: daysAgo(200), updatedAt: daysAgo(110) },
  ];

  const states = [
    { id: 'state-1', name: 'Example State', countryId: 'country-1', country: { id: 'country-1', name: 'Sampleland' }, createdAt: daysAgo(210), updatedAt: daysAgo(115) },
    { id: 'state-2', name: 'Northshire', countryId: 'country-1', country: { id: 'country-1', name: 'Sampleland' }, createdAt: daysAgo(205), updatedAt: daysAgo(112) },
    { id: 'state-3', name: 'Westford', countryId: 'country-2', country: { id: 'country-2', name: 'Demoland' }, createdAt: daysAgo(190), updatedAt: daysAgo(100) },
  ];

  const cities = [
    { id: 'city-1', name: 'Sample City', stateId: 'state-1', tier: 'Tier 1', countryId: 'country-1', state: { id: 'state-1', name: 'Example State', country: { id: 'country-1', name: 'Sampleland' } }, country: { id: 'country-1', name: 'Sampleland' }, createdAt: daysAgo(210), updatedAt: daysAgo(115) },
    { id: 'city-2', name: 'Metroville', stateId: 'state-1', tier: 'Tier 1', countryId: 'country-1', state: { id: 'state-1', name: 'Example State', country: { id: 'country-1', name: 'Sampleland' } }, country: { id: 'country-1', name: 'Sampleland' }, createdAt: daysAgo(208), updatedAt: daysAgo(113) },
    { id: 'city-3', name: 'Riverton', stateId: 'state-2', tier: 'Tier 2', countryId: 'country-1', state: { id: 'state-2', name: 'Northshire', country: { id: 'country-1', name: 'Sampleland' } }, country: { id: 'country-1', name: 'Sampleland' }, createdAt: daysAgo(200), updatedAt: daysAgo(105) },
    { id: 'city-4', name: 'Lakeside', stateId: 'state-3', tier: 'Tier 3', countryId: 'country-2', state: { id: 'state-3', name: 'Westford', country: { id: 'country-2', name: 'Demoland' } }, country: { id: 'country-2', name: 'Demoland' }, createdAt: daysAgo(190), updatedAt: daysAgo(100) },
  ];

  const partners = [
    {
      id: 'partner-1',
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
      id: 'partner-2',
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
      id: 'partner-3',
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
    { id: 'label-1', name: 'High Value', description: 'Panelists who complete surveys frequently.', createdAt: daysAgo(120), updatedAt: daysAgo(20) },
    { id: 'label-2', name: 'New Joiner', description: 'Registered within the last 30 days.', createdAt: daysAgo(100), updatedAt: daysAgo(15) },
    { id: 'label-3', name: 'Survey Champion', description: 'Completed more than ten surveys.', createdAt: daysAgo(80), updatedAt: daysAgo(10) },
    { id: 'label-4', name: 'Needs Re-engagement', description: 'No survey activity in the last 60 days.', createdAt: daysAgo(60), updatedAt: daysAgo(5) },
  ];

  const marketingLinks = [
    { id: 'mlink-1', name: 'Spring Campaign', description: 'Landing page link for the spring awareness campaign.', clicks: 348, createdAt: daysAgo(75), updatedAt: daysAgo(12) },
    { id: 'mlink-2', name: 'Partner Referral Banner', description: 'Banner placed on partner websites.', clicks: 129, createdAt: daysAgo(50), updatedAt: daysAgo(8) },
    { id: 'mlink-3', name: 'Newsletter Footer', description: 'Link included in the monthly newsletter.', clicks: 512, createdAt: daysAgo(30), updatedAt: daysAgo(3) },
  ];

  const redemptionModes = [
    { id: 'rmode-1', name: 'Gift Voucher', description: 'Digital gift voucher delivered by email.', minimumPoints: 500, useName: true, usePhone: false, useAddress: false, createdAt: daysAgo(160), updatedAt: daysAgo(40) },
    { id: 'rmode-2', name: 'Prepaid Wallet Top-up', description: 'Mobile wallet top-up processed within 7 business days.', minimumPoints: 250, useName: true, usePhone: true, useAddress: false, createdAt: daysAgo(150), updatedAt: daysAgo(35) },
    { id: 'rmode-3', name: 'Charity Donation', description: 'Donate your points to a partner charity.', minimumPoints: 100, useName: false, usePhone: false, useAddress: false, createdAt: daysAgo(140), updatedAt: daysAgo(30) },
  ];

  const panelistSeeds = [
    { firstName: 'Jordan', lastName: 'Lee', email: 'panelist@example.com', city: 'Sample City', state: 'Example State', gender: 'Female', dob: '1991-04-12T00:00:00.000Z', phone: '+1 555 0101', status: 1, id: 'u-panelist' },
    { firstName: 'Taylor', lastName: 'Brooks', email: 'taylor.brooks@example.com', city: 'Metroville', state: 'Example State', gender: 'Male', dob: '1986-09-03T00:00:00.000Z', phone: '+1 555 0102', status: 1, id: 'user-2' },
    { firstName: 'Casey', lastName: 'Rivera', email: 'casey.rivera@example.com', city: 'Riverton', state: 'Northshire', gender: 'Female', dob: '1994-01-25T00:00:00.000Z', phone: '+1 555 0103', status: 1, id: 'user-3' },
    { firstName: 'Morgan', lastName: 'Patel', email: 'morgan.patel@example.com', city: 'Lakeside', state: 'Westford', gender: 'Male', dob: '1979-11-17T00:00:00.000Z', phone: '+1 555 0104', status: 0, id: 'user-4' },
    { firstName: 'Riley', lastName: 'Chen', email: 'riley.chen@example.com', city: 'Sample City', state: 'Example State', gender: 'Female', dob: '1998-06-30T00:00:00.000Z', phone: '+1 555 0105', status: 1, id: 'user-5' },
    { firstName: 'Avery', lastName: 'Johnson', email: 'avery.johnson@example.com', city: 'Metroville', state: 'Example State', gender: 'Male', dob: '1983-02-08T00:00:00.000Z', phone: '+1 555 0106', status: 1, id: 'user-6' },
    { firstName: 'Quinn', lastName: 'Nguyen', email: 'quinn.nguyen@example.com', city: 'Riverton', state: 'Northshire', gender: 'Female', dob: '1996-12-21T00:00:00.000Z', phone: '+1 555 0107', status: 1, id: 'user-7' },
    { firstName: 'Drew', lastName: 'Carter', email: 'drew.carter@example.com', city: 'Lakeside', state: 'Westford', gender: 'Male', dob: '1975-07-09T00:00:00.000Z', phone: '+1 555 0108', status: 0, id: 'user-8' },
  ];

  const users = panelistSeeds.map((seed, index) => {
    const basic = makeBasicProfile(seed.firstName, seed.lastName, seed.email, {
      userId: seed.id,
      city: seed.city,
      state: seed.state,
      gender: seed.gender,
      dateOfBirth: seed.dob,
      mobile: seed.phone,
      phoneNumber: seed.phone,
    });
    return {
      id: seed.id,
      userId: seed.id,
      role: 'panelist',
      firstName: seed.firstName,
      lastName: seed.lastName,
      email: seed.email,
      phoneNumber: seed.phone,
      emailConfirmed: index !== 6,
      phoneNumberConfirmed: index !== 7,
      activeStatus: seed.status,
      isActive: seed.status === 1,
      createdAt: daysAgo(180 - index * 17, index * 3),
      updatedAt: daysAgo(30 - index, index),
      unsubscribeDate: index === 4 ? daysAgo(9) : null,
      deleteRequestDate: index === 5 ? daysAgo(4) : null,
      deleteConfirmDate: null,
      deletedAt: index === 5 ? daysAgo(4) : null,
      bounced: index === 6,
      basic_profile: basic,
      basicProfile: basic,
      profile: basic,
      aboutme: 'Demo panelist profile used for local development.',
    };
  });

  const surveys = [
    {
      id: 'survey-1',
      name: 'Consumer Shopping Habits 2026',
      company: 'Example Retail Co.',
      client: 'Example Retail Co.',
      description: 'A short survey about online and in-store shopping preferences.',
      isActive: true,
      ceggPoints: 120,
      surveyType: 'Open',
      publishDate: daysAgo(6),
      expiryDate: daysAhead(20),
      closeDate: daysAhead(20),
      createdAt: daysAgo(16),
      updatedAt: daysAgo(2),
      userLimitCutoff: 500,
      userLimitCommitted: 180,
      pointAllocationType: 'Manual',
      surveyLength: '10',
      outlierCutoffTime: '3',
      costPerInterview: '4.50',
      minimumInterviewDuration: '120',
      useUniqueLinks: 'Yes',
      ipUnique: true,
      surveyUrlIdentifier: 'SURVEY-1',
      url: 'https://surveys.example.com/s/consumer-shopping-2026',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      assignedSurveys: [{ temporarySurveyLinkId: 'TMP-SURVEY-1' }],
      surveypartners: [{ partnerId: 'partner-1' }],
    },
    {
      id: 'survey-2',
      name: 'Streaming & Media Trends',
      company: 'Demo Media Group',
      client: 'Demo Media Group',
      description: 'Questions about streaming subscriptions and viewing habits.',
      isActive: true,
      ceggPoints: 90,
      surveyType: 'Open',
      publishDate: daysAgo(3),
      expiryDate: daysAhead(12),
      closeDate: daysAhead(12),
      createdAt: daysAgo(10),
      updatedAt: daysAgo(1),
      userLimitCutoff: 300,
      userLimitCommitted: 96,
      pointAllocationType: 'Manual',
      surveyLength: '8',
      outlierCutoffTime: '2',
      costPerInterview: '3.25',
      minimumInterviewDuration: '90',
      useUniqueLinks: 'Yes',
      ipUnique: true,
      surveyUrlIdentifier: 'SURVEY-2',
      url: 'https://surveys.example.com/s/media-trends',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      assignedSurveys: [{ temporarySurveyLinkId: 'TMP-SURVEY-2' }],
      surveypartners: [{ partnerId: 'partner-2' }],
    },
    {
      id: 'survey-3',
      name: 'Personal Finance Check-up',
      company: 'Sample Bank',
      client: 'Sample Bank',
      description: 'A study on budgeting, savings and banking preferences.',
      isActive: true,
      ceggPoints: 150,
      surveyType: 'Open',
      publishDate: daysAgo(12),
      expiryDate: daysAhead(5),
      closeDate: daysAhead(5),
      createdAt: daysAgo(25),
      updatedAt: daysAgo(4),
      userLimitCutoff: 400,
      userLimitCommitted: 342,
      pointAllocationType: 'Manual',
      surveyLength: '12',
      outlierCutoffTime: '4',
      costPerInterview: '5.00',
      minimumInterviewDuration: '150',
      useUniqueLinks: 'Yes',
      ipUnique: true,
      surveyUrlIdentifier: 'SURVEY-3',
      url: 'https://surveys.example.com/s/personal-finance',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      assignedSurveys: [],
      surveypartners: [],
    },
    {
      id: 'survey-4',
      name: 'Healthy Snacking Study',
      company: 'Example Foods',
      client: 'Example Foods',
      description: 'Closed study about snack choices and nutrition labels.',
      isActive: false,
      ceggPoints: 75,
      surveyType: 'Close',
      publishDate: daysAgo(60),
      expiryDate: daysAgo(15),
      closeDate: daysAgo(15),
      createdAt: daysAgo(70),
      updatedAt: daysAgo(15),
      userLimitCutoff: 250,
      userLimitCommitted: 250,
      pointAllocationType: 'Manual',
      surveyLength: '7',
      outlierCutoffTime: '2',
      costPerInterview: '2.75',
      minimumInterviewDuration: '80',
      useUniqueLinks: 'No',
      ipUnique: false,
      surveyUrlIdentifier: 'SURVEY-4',
      url: 'https://surveys.example.com/s/healthy-snacking',
      country: 'Demoland',
      disclaimer: 'This study is now closed.',
      assignedSurveys: [],
      surveypartners: [],
    },
    {
      id: 'survey-5',
      name: 'Commuter Travel Survey',
      company: 'Sample Transit Authority',
      client: 'Sample Transit Authority',
      description: 'How people get to work and what they value in public transport.',
      isActive: true,
      ceggPoints: 100,
      surveyType: 'Open',
      publishDate: daysAgo(1),
      expiryDate: daysAhead(30),
      closeDate: daysAhead(30),
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
      userLimitCutoff: 600,
      userLimitCommitted: 42,
      pointAllocationType: 'Manual',
      surveyLength: '9',
      outlierCutoffTime: '3',
      costPerInterview: '3.80',
      minimumInterviewDuration: '100',
      useUniqueLinks: 'Yes',
      ipUnique: true,
      surveyUrlIdentifier: 'SURVEY-5',
      url: 'https://surveys.example.com/s/commuter-travel',
      country: 'Sampleland',
      disclaimer: 'Thank you for participating in this demo survey.',
      assignedSurveys: [{ temporarySurveyLinkId: 'TMP-SURVEY-5' }],
      surveypartners: [],
    },
  ];

  const surveyAssignments = users.map((user, index) => ({
    id: `assign-${index + 1}`,
    userId: user.id,
    surveyId: index < 3 ? 'survey-1' : 'survey-2',
    status: ['Completed', 'Completed', 'Started', 'Not Started', 'Completed'][index % 5],
    temporarySurveyLinkId: `TMP-${String(index + 1).padStart(4, '0')}`,
    temporarySurveyLink: 'https://surveys.example.com/start/demo-link',
    createdAt: daysAgo(5 - (index % 5), index),
    updatedAt: daysAgo(1, index),
  }));

  const rewardSeeds = [
    { userId: 'u-panelist', points: 120, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: 'survey-1' },
    { userId: 'u-panelist', points: 90, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: 'survey-2' },
    { userId: 'u-panelist', points: 150, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: 'survey-3' },
    { userId: 'u-panelist', points: 100, rewardType: 'Referral Bonus', rewardStatus: 'Credited', referralIndex: 0 },
    { userId: 'u-panelist', points: 75, rewardType: 'Survey Completion', rewardStatus: 'Pending', surveyId: 'survey-4' },
    { userId: 'user-2', points: 120, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: 'survey-1' },
    { userId: 'user-3', points: 90, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: 'survey-2' },
    { userId: 'user-5', points: 150, rewardType: 'Survey Completion', rewardStatus: 'Credited', surveyId: 'survey-3' },
  ];

  const referralSeeds = [
    { userId: 'u-panelist', name: 'Sam Taylor', email: 'sam.taylor@example.com', phoneNumber: '+1 555 0111', referralStatus: 'Completed', referralMethod: 'Manual' },
    { userId: 'u-panelist', name: 'Jamie Fox', email: 'jamie.fox@example.com', phoneNumber: '+1 555 0112', referralStatus: 'Joined', referralMethod: 'Manual' },
    { userId: 'u-panelist', name: 'Robin Patel', email: 'robin.patel@example.com', phoneNumber: '+1 555 0113', referralStatus: 'Invited', referralMethod: 'File' },
    { userId: 'u-panelist', name: 'Dana Kim', email: 'dana.kim@example.com', phoneNumber: '+1 555 0114', referralStatus: 'Invited', referralMethod: 'File' },
    { userId: 'user-2', name: 'Chris Owen', email: 'chris.owen@example.com', phoneNumber: '+1 555 0115', referralStatus: 'Completed', referralMethod: 'Manual' },
    { userId: 'user-3', name: 'Pat Riley', email: 'pat.riley@example.com', phoneNumber: '+1 555 0116', referralStatus: 'Joined', referralMethod: 'File' },
  ];

  const redemptionSeeds = [
    { userId: 'u-panelist', modeId: 'rmode-1', pointsRequested: 500, pointsRedeemed: 500, status: 'Pending', approvedById: null },
    { userId: 'u-panelist', modeId: 'rmode-2', pointsRequested: 250, pointsRedeemed: 250, status: 'Redeemed', approvedById: 'u-admin' },
    { userId: 'user-2', modeId: 'rmode-1', pointsRequested: 1000, pointsRedeemed: 1000, status: 'Approved', approvedById: 'u-admin' },
    { userId: 'user-3', modeId: 'rmode-3', pointsRequested: 150, pointsRedeemed: 150, status: 'Rejected', approvedById: null, cancelledById: 'u-admin' },
    { userId: 'user-5', modeId: 'rmode-2', pointsRequested: 300, pointsRedeemed: 300, status: 'Pending', approvedById: null },
  ];

  const profileQuestionBuilder = (sectionName: string, seed: string) => {
    const id = PROFILE_SECTION_IDS[sectionName];
    const questions = [
      {
        id: `${seed}-q1`,
        text: `${sectionName}: how often do you engage with this category?`,
        displayType: 1,
        displayOrder: 1,
        isActive: 1,
        hint: 'Select the option that fits best.',
        options: [
          { id: `${seed}-q1-o1`, value: 'Daily' },
          { id: `${seed}-q1-o2`, value: 'Weekly' },
          { id: `${seed}-q1-o3`, value: 'Monthly' },
          { id: `${seed}-q1-o4`, value: 'Rarely' },
        ],
      },
      {
        id: `${seed}-q2`,
        text: `Which statement best describes your interest in ${sectionName.toLowerCase()}?`,
        displayType: 2,
        displayOrder: 2,
        isActive: 1,
        hint: '',
        options: [
          { id: `${seed}-q2-o1`, value: 'Very interested' },
          { id: `${seed}-q2-o2`, value: 'Somewhat interested' },
          { id: `${seed}-q2-o3`, value: 'Not interested' },
        ],
      },
      {
        id: `${seed}-q3`,
        text: `Which of these apply to you (${sectionName})?`,
        displayType: 4,
        displayOrder: 3,
        isActive: 1,
        hint: 'Select all that apply.',
        options: [
          { id: `${seed}-q3-o1`, value: 'Research online before buying' },
          { id: `${seed}-q3-o2`, value: 'Follow recommendations from friends' },
          { id: `${seed}-q3-o3`, value: 'Prefer well-known brands' },
        ],
      },
    ];
    return { id, name: sectionName, questions };
  };

  const profileSections = Object.keys(PROFILE_SECTION_IDS).map((name, index) => ({
    ...profileQuestionBuilder(name, `p${index + 1}`),
    description: `Qualification questions for the ${name} profile section.`,
    displayOrder: index + 1,
    createdAt: daysAgo(120 - index),
    updatedAt: daysAgo(30 - index),
  }));

  const secCategories = [
    {
      id: 'sec-1',
      name: 'Socio-economic Classification',
      description: 'Standard SEC questions asked at registration.',
      isActive: 1,
      createdAt: daysAgo(130),
      updatedAt: daysAgo(30),
      questions: [
        {
          id: 'sec-1-q1',
          text: 'What is the highest level of education completed in your household?',
          displayType: 1,
          displayOrder: 1,
          isActive: 1,
          hint: '',
          options: [
            { id: 'sec-1-q1-o1', value: 'High school' },
            { id: 'sec-1-q1-o2', value: 'Bachelor degree' },
            { id: 'sec-1-q1-o3', value: 'Master degree or higher' },
          ],
        },
        {
          id: 'sec-1-q2',
          text: 'Which best describes your current employment status?',
          displayType: 2,
          displayOrder: 2,
          isActive: 1,
          hint: '',
          options: [
            { id: 'sec-1-q2-o1', value: 'Employed full-time' },
            { id: 'sec-1-q2-o2', value: 'Employed part-time' },
            { id: 'sec-1-q2-o3', value: 'Student' },
            { id: 'sec-1-q2-o4', value: 'Not currently employed' },
          ],
        },
      ],
    },
    {
      id: 'sec-2',
      name: 'Household Profile',
      description: 'Household composition and income band questions.',
      isActive: 1,
      createdAt: daysAgo(125),
      updatedAt: daysAgo(25),
      questions: [
        {
          id: 'sec-2-q1',
          text: 'How many people live in your household?',
          displayType: 1,
          displayOrder: 1,
          isActive: 1,
          hint: '',
          options: [
            { id: 'sec-2-q1-o1', value: '1' },
            { id: 'sec-2-q1-o2', value: '2' },
            { id: 'sec-2-q1-o3', value: '3-4' },
            { id: 'sec-2-q1-o4', value: '5 or more' },
          ],
        },
      ],
    },
  ];

  const samples = [
    {
      id: 'sample-1',
      name: 'General Population Sample',
      description: 'Balanced sample of adults aged 18 and over.',
      gender: 'All',
      isActive: true,
      createdAt: daysAgo(95),
      updatedAt: daysAgo(20),
      questions: [
        {
          id: 'sample-1-q1',
          text: 'Are you the person who usually does the grocery shopping in your household?',
          displayType: 2,
          displayOrder: 1,
          isActive: 1,
          hint: '',
          options: [
            { id: 'sample-1-q1-o1', value: 'Yes' },
            { id: 'sample-1-q1-o2', value: 'No' },
          ],
        },
      ],
    },
    {
      id: 'sample-2',
      name: 'Frequent Online Shoppers',
      description: 'Panelists who shop online at least once a month.',
      gender: 'All',
      isActive: true,
      createdAt: daysAgo(70),
      updatedAt: daysAgo(14),
      questions: [],
    },
  ];

  const newsletters = [
    {
      id: 'newsletter-1',
      name: 'Monthly Panel Update',
      subject: 'New surveys are waiting for you',
      sendDate: daysAgo(12),
      newsletterStatus: 'Sent',
      body: '<p>Hello,</p><p>New surveys matching your profile are available in your dashboard. Sign in and share your opinion today.</p><p>The Survey Client App Team</p>',
      createdAt: daysAgo(14),
      updatedAt: daysAgo(12),
      sampleIds: ['sample-1'],
    },
    {
      id: 'newsletter-2',
      name: 'Rewards Reminder',
      subject: 'You have reward points waiting',
      sendDate: daysAhead(3),
      newsletterStatus: 'Scheduled',
      body: '<p>Hello,</p><p>Did you know you can redeem your reward points for gift vouchers and wallet top-ups? Visit the My Rewards section to learn more.</p>',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
      sampleIds: ['sample-2'],
    },
    {
      id: 'newsletter-3',
      name: 'Welcome Series',
      subject: 'Welcome to the panel',
      sendDate: daysAgo(40),
      newsletterStatus: 'Draft',
      body: '<p>Welcome aboard! Complete your profile to receive better matched surveys.</p>',
      createdAt: daysAgo(41),
      updatedAt: daysAgo(40),
      sampleIds: [],
    },
  ];

  const messages = [
    { id: 'message-1', userId: 'u-panelist', queryType: 'Rewards', body: 'When will my pending redemption request be processed?', queryStatus: 'Pending', createdAt: daysAgo(2), updatedAt: daysAgo(2) },
    { id: 'message-2', userId: 'user-2', queryType: 'Account', body: 'I would like to update the phone number linked to my account.', queryStatus: 'Pending', createdAt: daysAgo(5), updatedAt: daysAgo(5) },
    { id: 'message-3', userId: 'user-3', queryType: 'Surveys', body: 'The survey link I received says the quota is full.', queryStatus: 'Resolved', createdAt: daysAgo(9), updatedAt: daysAgo(8) },
  ];

  const surveyTemplates = [
    { id: 'template-1', surveyId: 'survey-1', name: 'Standard Invitation', subject: 'You are invited to a new survey', body: '<p>Hello,</p><p>You are invited to take part in a short survey. Your opinion matters!</p>', isActive: 1, createdAt: daysAgo(15), updatedAt: daysAgo(7) },
    { id: 'template-2', surveyId: 'survey-1', name: 'Reminder Invitation', subject: 'Reminder: your survey is waiting', body: '<p>Hello,</p><p>This is a friendly reminder that your survey is still open.</p>', isActive: 1, createdAt: daysAgo(10), updatedAt: daysAgo(4) },
    { id: 'template-3', surveyId: 'survey-2', name: 'Launch Invitation', subject: 'New media survey now open', body: '<p>Hello,</p><p>Share your views on streaming and media in our latest survey.</p>', isActive: 0, createdAt: daysAgo(9), updatedAt: daysAgo(9) },
  ];

  const emailSchedules = [
    { id: 'schedule-1', surveyId: 'survey-1', templateId: 'template-1', name: 'Initial invite wave', scheduleDate: daysAgo(5), scheduleStatus: 'Sent', scheduleType: 'Invitation', sampleId: 'sample-1', createdAt: daysAgo(7), updatedAt: daysAgo(5) },
    { id: 'schedule-2', surveyId: 'survey-1', templateId: 'template-2', name: 'Reminder wave', scheduleDate: daysAhead(2), scheduleStatus: 'Scheduled', scheduleType: 'Reminder', sampleId: 'sample-1', createdAt: daysAgo(2), updatedAt: daysAgo(1) },
  ];

  const notifications = [
    { id: 'notification-1', message: 'New redemption request received from Jordan Lee.', createdAt: daysAgo(1) },
    { id: 'notification-2', message: 'Survey "Commuter Travel Survey" is now live.', createdAt: daysAgo(1, 3) },
    { id: 'notification-3', message: '3 panelists completed their profile this week.', createdAt: daysAgo(3) },
  ];

  const panelistProfiles: Record<string, any> = {};
  users.forEach((user, index) => {
    panelistProfiles[user.id] = {
      profile: {
        About: '100% Completed',
        'Personal Finance': '100% Completed',
        Shopping: '66% Completed',
        Travel: '33% Completed',
        Household: '50% Completed',
        Professional: 'Not Started',
      },
      profilesTotalPercentage: `${45 + (index % 5) * 10}%`,
      surveys: { totalCount: 12, completedCount: 8, list: [] },
      rewards: { totalCount: 6, completedCount: 5, inCompletedCount: 1, notStartedCount: 0, list: [] },
      referrals: { totalCount: 4, completedCount: 2, list: [] },
      redemption: { completedCount: 2, list: [] },
    };
  });

  return {
    countries,
    states,
    cities,
    partners,
    labels,
    marketingLinks,
    redemptionModes,
    users,
    surveys,
    surveyAssignments,
    rewards: rewardSeeds,
    referrals: referralSeeds,
    redemptions: redemptionSeeds,
    profileSections,
    secCategories,
    samples,
    newsletters,
    messages,
    surveyTemplates,
    emailSchedules,
    notifications,
    panelistProfiles,
  };
};

export type DemoDb = ReturnType<typeof createFixtures>;

export const profileOverviewFor = (userId: string) => ({
  overallAttemptedPercentage: 62,
  result: [
    { name: 'About', attemptedPercentage: 100 },
    { name: 'Personal Finance', attemptedPercentage: 100 },
    { name: 'Shopping', attemptedPercentage: 100 },
    { name: 'Travel', attemptedPercentage: 66 },
    { name: 'Leisure & Activity', attemptedPercentage: 0 },
    { name: 'Media', attemptedPercentage: 33 },
    { name: 'Household', attemptedPercentage: 66 },
    { name: 'Health & Wellness', attemptedPercentage: 0 },
    { name: 'Professional', attemptedPercentage: 100 },
    { name: 'Electronics', attemptedPercentage: 33 },
    { name: 'Smokers', attemptedPercentage: 0 },
    { name: 'Auto', attemptedPercentage: 0 },
    { name: 'Food and Beverage', attemptedPercentage: 66 },
  ],
  basicProfile: makeBasicProfile('Jordan', 'Lee', 'panelist@example.com', { userId }),
  users: { unsubscribeDate: null, deleteRequestDate: null, deleteConfirmDate: null, userId },
});
