// Builds the Swagger 2.0 document served at /api-docs (and written to
// docs/swagger_output.json by `npm run swagger`). Keep this file in sync with
// src/routes when endpoints are added or changed.

const fs = require('fs');
const path = require('path');

const SWAGGER_FILE = path.join(__dirname, '../../docs/swagger_output.json');

const pathParam = (name, description) => ({
  name,
  in: 'path',
  required: true,
  type: 'string',
  description,
});

const limitParam = pathParam('limit', 'Maximum number of records to return (for example 100).');
const idParam = (name = 'id') => pathParam(name, 'Record identifier (UUID).');
const bodyParam = (ref) => ({
  name: 'body',
  in: 'body',
  required: true,
  schema: { $ref: `#/definitions/${ref}` },
});

const envelopeResponse = {
  description: 'Response envelope: { "status": 1, "message": "...", "data": ... }',
  schema: { $ref: '#/definitions/ApiEnvelope' },
};
const errorResponse = {
  description: 'Error envelope: { "status": 0, "message": "...", "data": ... }',
  schema: { $ref: '#/definitions/ApiError' },
};

function operation({ tag, summary, params = [], body, auth = true }) {
  const op = {
    tags: [tag],
    summary,
    consumes: ['application/json'],
    produces: ['application/json'],
    parameters: [...params, ...(body ? [bodyParam(body)] : [])],
    responses: {
      200: envelopeResponse,
      400: errorResponse,
      401: errorResponse,
      404: errorResponse,
    },
  };
  if (!auth) {
    op.security = [];
  }
  return op;
}

// Standard CRUD endpoints produced by routes/crudRouter.js.
function crudPaths(paths, base, tag, singular, bodies = {}) {
  const createBody = bodies.create || null;
  const updateBody = bodies.update || bodies.create || null;
  paths[`/api/v1/${base}/create`] = {
    post: operation({ tag, summary: `Create ${singular}`, body: createBody }),
  };
  paths[`/api/v1/${base}/update/{id}`] = {
    put: operation({ tag, summary: `Update ${singular}`, params: [idParam()], body: updateBody }),
  };
  paths[`/api/v1/${base}/getAll`] = {
    get: operation({ tag, summary: `List ${base} (no limit)` }),
  };
  paths[`/api/v1/${base}/getAll/{limit}`] = {
    get: operation({ tag, summary: `List ${base}`, params: [limitParam] }),
  };
  paths[`/api/v1/${base}/getOne/{id}`] = {
    get: operation({ tag, summary: `Get one ${singular}`, params: [idParam()] }),
  };
  paths[`/api/v1/${base}/delete/{id}`] = {
    delete: operation({ tag, summary: `Soft-delete ${singular}`, params: [idParam()] }),
  };
}

function buildSwaggerDocument(config = {}) {
  const paths = {};
  const host = config.host || 'localhost:9000';
  const schemes = config.schemes || ['http'];

  // ------------------------------------------------------------- auth & users
  paths['/api/v1/auth/user/signup'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Register a new panelist account (sends verification email when SMTP is configured)',
      body: 'SignupRequest',
      auth: false,
    }),
  };
  paths['/api/v1/auth/user/login'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Log in with email and password; returns a JWT token and the basic profile',
      body: 'LoginRequest',
      auth: false,
    }),
  };
  paths['/api/v1/auth/user/verify-mobile'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Mark the phone number as confirmed (demo flow, no SMS provider is called)',
      body: 'VerifyMobileRequest',
      auth: false,
    }),
  };
  paths['/api/v1/auth/user/verify-email'] = {
    get: operation({
      tag: 'Auth & Users',
      summary: 'Confirm an email address using `email` and `token` query parameters',
      params: [
        { name: 'email', in: 'query', required: true, type: 'string' },
        { name: 'token', in: 'query', required: true, type: 'string' },
      ],
      auth: false,
    }),
  };
  paths['/api/v1/auth/user/reset-password'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Request a password reset link by email',
      body: 'EmailRequest',
      auth: false,
    }),
  };
  paths['/api/v1/auth/user/Updatenew-password/{token}'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Set a new password using a reset token',
      params: [pathParam('token', 'Password reset token.')],
      body: 'PasswordRequest',
      auth: false,
    }),
  };
  paths['/api/v1/auth/user/change-password'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Change password (currentPassword + newPassword) or reset it as admin (password)',
      body: 'ChangePasswordRequest',
    }),
  };
  paths['/api/v1/auth/user/update-basic-profile/{userId}'] = {
    put: operation({
      tag: 'Auth & Users',
      summary: 'Create or update the basic profile of a user',
      params: [idParam('userId')],
      body: 'BasicProfileRequest',
    }),
  };
  paths['/api/v1/auth/user/uploadProfile'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Upload a profile image (multipart/form-data: image or myfile + userId)',
    }),
  };
  paths['/api/v1/auth/user/get-user/{id}'] = {
    get: operation({
      tag: 'Auth & Users',
      summary: 'Get a user together with the basic profile',
      params: [idParam()],
    }),
  };
  paths['/api/v1/auth/user/users/{limit}'] = {
    get: operation({ tag: 'Auth & Users', summary: 'List users with profiles', params: [limitParam] }),
  };
  paths['/api/v1/auth/user/list/{limit}/{type}'] = {
    get: operation({
      tag: 'Auth & Users',
      summary: 'List panelists by tab: all, registeredOnly, basicProfileOnly, bouncedOnly, deleteRequestOnly, unsubscribedRequestOnly',
      params: [limitParam, pathParam('type', 'Panelist list type.')],
    }),
  };
  paths['/api/v1/auth/user/allPanelist/{limit}'] = {
    post: operation({ tag: 'Auth & Users', summary: 'List all panelists with profiles', params: [limitParam] }),
  };
  paths['/api/v1/auth/user/unSubscribeUser/{userId}'] = {
    post: operation({ tag: 'Auth & Users', summary: 'Toggle the unsubscribe flag of a user', params: [idParam('userId')] }),
  };
  paths['/api/v1/auth/user/permanentlyDelete/{userId}/{type}'] = {
    post: operation({
      tag: 'Auth & Users',
      summary: 'Soft-delete a user account (type: user or admin)',
      params: [idParam('userId'), pathParam('type', 'user or admin')],
    }),
  };
  paths['/api/v1/auth/user/deleteActions/{userId}/{action}'] = {
    put: operation({
      tag: 'Auth & Users',
      summary: 'Approve (accept/approve) or reject a pending account deletion request',
      params: [idParam('userId'), pathParam('action', 'accept, approve or reject')],
    }),
  };
  paths['/api/v1/auth/user/respondentProfileOverview/{userId}'] = {
    get: operation({
      tag: 'Auth & Users',
      summary: 'Panelist profile overview (sections, basic profile, account flags)',
      params: [idParam('userId')],
    }),
  };

  // ------------------------------------------------------------ countries etc.
  paths['/api/v1/country/create'] = {
    post: operation({ tag: 'Countries', summary: 'Create country', body: 'NameRequest' }),
  };
  paths['/api/v1/country/update/{id}'] = {
    put: operation({ tag: 'Countries', summary: 'Update country', params: [idParam()], body: 'NameRequest' }),
  };
  paths['/api/v1/country/getAll'] = { get: operation({ tag: 'Countries', summary: 'List countries' }) };
  paths['/api/v1/country/getAll/{limit}'] = { get: operation({ tag: 'Countries', summary: 'List countries', params: [limitParam] }) };
  paths['/api/v1/country/getOne/{id}'] = { get: operation({ tag: 'Countries', summary: 'Get country', params: [idParam()] }) };
  paths['/api/v1/country/delete/{id}'] = { delete: operation({ tag: 'Countries', summary: 'Soft-delete country', params: [idParam()] }) };
  paths['/api/v1/country/createState'] = {
    post: operation({ tag: 'Countries', summary: 'Create state', body: 'StateRequest' }),
  };
  paths['/api/v1/country/createCity'] = {
    post: operation({ tag: 'Countries', summary: 'Create city', body: 'CityRequest' }),
  };
  paths['/api/v1/country/getAllStates'] = { get: operation({ tag: 'Countries', summary: 'List states' }) };
  paths['/api/v1/country/getAllStates/{limit}'] = { get: operation({ tag: 'Countries', summary: 'List states', params: [limitParam] }) };
  paths['/api/v1/country/getAllStatesByCountryId/{countryId}/{limit}'] = {
    get: operation({ tag: 'Countries', summary: 'List states of a country', params: [idParam('countryId'), limitParam] }),
  };
  paths['/api/v1/country/getAllCities'] = { get: operation({ tag: 'Countries', summary: 'List cities' }) };
  paths['/api/v1/country/getAllCities/{limit}'] = { get: operation({ tag: 'Countries', summary: 'List cities', params: [limitParam] }) };
  paths['/api/v1/country/getAllCitiesByStateId/{stateId}/{limit}'] = {
    get: operation({ tag: 'Countries', summary: 'List cities of a state', params: [idParam('stateId'), limitParam] }),
  };

  // ------------------------------------------------------------ simple CRUDs
  crudPaths(paths, 'labels', 'Labels', 'label', { create: 'NameDescriptionRequest' });
  crudPaths(paths, 'partners', 'Partners', 'partner', { create: 'PartnerRequest' });
  crudPaths(paths, 'marketingLinks', 'Marketing Links', 'marketing link', { create: 'MarketingLinkRequest' });
  crudPaths(paths, 'redemption', 'Redemption Modes', 'redemption mode', { create: 'RedemptionModeRequest' });
  crudPaths(paths, 'profileManagement', 'Profile Management', 'profile section', { create: 'ProfileSectionRequest' });
  crudPaths(paths, 'options', 'Options', 'option', { create: 'OptionRequest' });
  paths['/api/v1/profileManagement/getOneDetails/{id}/{userId}'] = {
    get: operation({
      tag: 'Profile Management',
      summary: 'Profile section with its questions and options (saved responses are not persisted)',
      params: [idParam(), idParam('userId')],
    }),
  };

  // ------------------------------------------------------------------ questions
  paths['/api/v1/questions/create'] = {
    post: operation({ tag: 'Questions', summary: 'Create question with options', body: 'QuestionRequest' }),
  };
  paths['/api/v1/questions/update/{id}'] = {
    put: operation({ tag: 'Questions', summary: 'Update question and upsert/insert options', params: [idParam()], body: 'QuestionRequest' }),
  };
  paths['/api/v1/questions/getAll/{profileId}/{limit}'] = {
    get: operation({ tag: 'Questions', summary: 'List questions of a profile section', params: [idParam('profileId'), limitParam] }),
  };
  paths['/api/v1/questions/getOne/{id}'] = {
    get: operation({ tag: 'Questions', summary: 'Get question with options', params: [idParam()] }),
  };
  paths['/api/v1/questions/getQuestionOptions/{id}'] = {
    get: operation({ tag: 'Questions', summary: 'List options of a question', params: [idParam()] }),
  };
  paths['/api/v1/questions/delete/{id}'] = {
    delete: operation({ tag: 'Questions', summary: 'Soft-delete question and its options', params: [idParam()] }),
  };

  // ---------------------------------------------------------------------- SEC
  crudPaths(paths, 'sec', 'SEC', 'SEC category', { create: 'SecCategoryRequest' });
  paths['/api/v1/sec/create-questions'] = {
    post: operation({ tag: 'SEC', summary: 'Link a question (and qualifying options) to an SEC category', body: 'SecQuestionRequest' }),
  };
  paths['/api/v1/sec/get-SecQuestion/{id}'] = {
    get: operation({ tag: 'SEC', summary: 'Get an SEC question with question, option and category', params: [idParam()] }),
  };
  paths['/api/v1/sec/get-SecQuestions/{secId}'] = {
    get: operation({ tag: 'SEC', summary: 'List SEC questions of a category', params: [idParam('secId')] }),
  };
  paths['/api/v1/sec/remove-question/{id}'] = {
    delete: operation({ tag: 'SEC', summary: 'Soft-delete an SEC question', params: [idParam()] }),
  };

  // ------------------------------------------------------------------ surveys
  paths['/api/v1/surveys/create'] = {
    post: operation({ tag: 'Surveys', summary: 'Create survey (optionally with blacklistSurvey)', body: 'SurveyRequest' }),
  };
  paths['/api/v1/surveys/update/{id}'] = {
    put: operation({ tag: 'Surveys', summary: 'Update survey and its blacklist entry', params: [idParam()], body: 'SurveyRequest' }),
  };
  paths['/api/v1/surveys/getAll'] = { get: operation({ tag: 'Surveys', summary: 'List surveys' }) };
  paths['/api/v1/surveys/getAll/{limit}'] = { get: operation({ tag: 'Surveys', summary: 'List surveys', params: [limitParam] }) };
  paths['/api/v1/surveys/getOne/{id}'] = {
    get: operation({ tag: 'Surveys', summary: 'Get survey with surveyblacklistentity', params: [idParam()] }),
  };
  paths['/api/v1/surveys/delete/{id}'] = { delete: operation({ tag: 'Surveys', summary: 'Soft-delete survey', params: [idParam()] }) };

  // ------------------------------------------------------------------ rewards
  crudPaths(paths, 'rewards', 'Rewards', 'reward', { create: 'RewardRequest' });
  paths['/api/v1/rewards/getAllByUserId/{userId}/{limit}'] = {
    get: operation({
      tag: 'Rewards',
      summary: 'Panelist rewards with totals ({ data, totalPoints, totalEarned, totalRedeemed, totalPendingRedeemed, totalLeft })',
      params: [idParam('userId'), limitParam],
    }),
  };

  // ---------------------------------------------------------------- referrals
  crudPaths(paths, 'referrals', 'Referrals', 'referral', { create: 'ReferralRequest' });
  paths['/api/v1/referrals/bulkCreateReferrals'] = {
    post: operation({
      tag: 'Referrals',
      summary: 'Bulk-create referrals from { users: [...] } or an array of rows',
      body: 'ReferralBulkRequest',
    }),
  };
  paths['/api/v1/referrals/getAllUserReferrals/{userId}/{limit}'] = {
    get: operation({ tag: 'Referrals', summary: 'List referrals created by a user', params: [idParam('userId'), limitParam] }),
  };

  // -------------------------------------------------------- redemption requests
  crudPaths(paths, 'redemptionRequest', 'Redemption Requests', 'redemption request', { create: 'RedemptionRequestCreate' });
  paths['/api/v1/redemptionRequest/approveRequest'] = {
    post: operation({ tag: 'Redemption Requests', summary: 'Approve a pending redemption request', body: 'RedemptionDecisionRequest' }),
  };
  paths['/api/v1/redemptionRequest/rejectRequest'] = {
    post: operation({ tag: 'Redemption Requests', summary: 'Reject a pending redemption request', body: 'RedemptionDecisionRequest' }),
  };
  paths['/api/v1/redemptionRequest/getAllByUserId/{userId}/{limit}'] = {
    get: operation({
      tag: 'Redemption Requests',
      summary: 'Panelist redemption requests with totals ({ data, totalEarned, totalRedeemed, totalPendingRedeemed, totalLeft })',
      params: [idParam('userId'), limitParam],
    }),
  };

  const definitions = {
    ApiEnvelope: {
      type: 'object',
      properties: {
        status: { type: 'integer', example: 1 },
        message: { type: 'string', example: 'success!' },
        data: { type: 'object' },
      },
    },
    ApiError: {
      type: 'object',
      properties: {
        status: { type: 'integer', example: 0 },
        message: { type: 'string', example: 'Validation failed.' },
        data: { type: 'object' },
      },
    },
    SignupRequest: {
      type: 'object',
      required: ['email', 'password', 'phoneNumber'],
      properties: {
        email: { type: 'string', format: 'email', example: 'alex@example.com' },
        password: { type: 'string', minLength: 6, example: 'ChangeMe123!' },
        phoneNumber: { type: 'string', example: '+1 555 0100' },
      },
    },
    LoginRequest: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email', example: 'admin@example.com' },
        password: { type: 'string', example: 'ChangeMe123!' },
        registerType: { type: 'string', example: 'password', default: 'password' },
      },
    },
    VerifyMobileRequest: {
      type: 'object',
      required: ['userId'],
      properties: { userId: { type: 'string', format: 'uuid' } },
    },
    EmailRequest: {
      type: 'object',
      required: ['email'],
      properties: { email: { type: 'string', format: 'email', example: 'alex@example.com' } },
    },
    PasswordRequest: {
      type: 'object',
      required: ['password'],
      properties: { password: { type: 'string', minLength: 6, example: 'ChangeMe123!' } },
    },
    ChangePasswordRequest: {
      type: 'object',
      required: ['userId'],
      properties: {
        userId: { type: 'string', format: 'uuid' },
        currentPassword: { type: 'string' },
        newPassword: { type: 'string', minLength: 6 },
        password: { type: 'string', minLength: 6, description: 'Admin reset without currentPassword.' },
      },
    },
    BasicProfileRequest: {
      type: 'object',
      properties: {
        firstName: { type: 'string', example: 'Jordan' },
        lastName: { type: 'string', example: 'Lee' },
        gender: { type: 'string', example: 'Female' },
        mobile: { type: 'string', example: '+1 555 0100' },
        dateOfBirth: { type: 'string', example: '1991-04-12' },
        referralSource: { type: 'string', example: 'Search engine' },
        addressLine1: { type: 'string', example: '123 Example Street' },
        addressLine2: { type: 'string', example: 'Apt 4B' },
        country: { type: 'string', example: 'Sampleland' },
        state: { type: 'string', example: 'Example State' },
        city: { type: 'string', example: 'Sample City' },
        pinCode: { type: 'string', example: '10001' },
        acceptTerms: { type: 'boolean', example: true },
        imagePath: { type: 'string' },
      },
    },
    NameRequest: {
      type: 'object',
      required: ['name'],
      properties: { name: { type: 'string', example: 'Sampleland' } },
    },
    NameDescriptionRequest: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'High Value' },
        description: { type: 'string', example: 'Panelists who complete surveys frequently.' },
      },
    },
    StateRequest: {
      type: 'object',
      required: ['name', 'countryId'],
      properties: {
        name: { type: 'string', example: 'Example State' },
        countryId: { type: 'string', format: 'uuid' },
      },
    },
    CityRequest: {
      type: 'object',
      required: ['name', 'stateId'],
      properties: {
        name: { type: 'string', example: 'Sample City' },
        stateId: { type: 'string', format: 'uuid' },
        tier: { type: 'integer', example: 1 },
      },
    },
    PartnerRequest: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Sample Panel Network' },
        description: { type: 'string' },
        successUrl: { type: 'string', example: 'https://partner.example.com/complete?status=complete' },
        overQuotaUrl: { type: 'string', example: 'https://partner.example.com/complete?status=overquota' },
        disqualifiedUrl: { type: 'string', example: 'https://partner.example.com/complete?status=terminate' },
        badTerminatedUrl: { type: 'string', example: 'https://partner.example.com/complete?status=quality' },
      },
    },
    MarketingLinkRequest: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Spring Campaign' },
        description: { type: 'string' },
        clicks: { type: 'integer', example: 348 },
      },
    },
    RedemptionModeRequest: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Gift Voucher' },
        description: { type: 'string' },
        minimumPoints: { type: 'integer', example: 500 },
        useName: { type: 'boolean', example: true },
        usePhone: { type: 'boolean', example: false },
        useAddress: { type: 'boolean', example: false },
      },
    },
    ProfileSectionRequest: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'About' },
        description: { type: 'string' },
        displayOrder: { type: 'integer', example: 1 },
      },
    },
    OptionRequest: {
      type: 'object',
      required: ['questionId', 'value'],
      properties: {
        questionId: { type: 'string', format: 'uuid' },
        value: { type: 'string', example: 'Daily' },
        hint: { type: 'string' },
        displayOrder: { type: 'integer', example: 1 },
        isActive: { type: 'boolean', example: true },
      },
    },
    QuestionRequest: {
      type: 'object',
      required: ['text'],
      properties: {
        text: { type: 'string', example: 'How often do you shop online?' },
        profileId: { type: 'string', format: 'uuid' },
        hint: { type: 'string' },
        displayOrder: { type: 'integer', example: 1 },
        displayType: { type: 'integer', example: 1 },
        dataType: { type: 'integer', example: 1 },
        isActive: { type: 'boolean', example: true },
        options: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid', description: 'Provide to update an existing option.' },
              value: { type: 'string', example: 'Daily' },
              hint: { type: 'string' },
              displayOrder: { type: 'integer', example: 1 },
              isActive: { type: 'boolean', example: true },
            },
          },
        },
      },
    },
    SecCategoryRequest: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Socio-economic Classification' },
        description: { type: 'string' },
        isActive: { type: 'integer', example: 1 },
      },
    },
    SecQuestionRequest: {
      type: 'object',
      required: ['socioeconomicclassificationid', 'questionId'],
      properties: {
        socioeconomicclassificationid: { type: 'string', format: 'uuid' },
        questionId: { type: 'string', format: 'uuid' },
        operand: { type: 'integer', example: 1 },
        optionIds: { type: 'string', example: 'option-uuid-1,option-uuid-2' },
      },
    },
    SurveyRequest: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Consumer Shopping Habits 2026' },
        company: { type: 'string', example: 'Example Retail Co.' },
        client: { type: 'string', example: 'Example Retail Co.' },
        description: { type: 'string' },
        disclaimer: { type: 'string' },
        country: { type: 'string', example: 'Sampleland' },
        colorcode: { type: 'string' },
        isActive: { type: 'boolean', example: true },
        url: { type: 'string', example: 'https://surveys.example.com/s/consumer-shopping-2026' },
        ceggPoints: { type: 'integer', example: 120 },
        publishDate: { type: 'string', format: 'date', example: '2026-01-15' },
        expiryDate: { type: 'string', format: 'date', example: '2026-02-15' },
        userLimitCutoff: { type: 'integer', example: 500 },
        userLimitCommitted: { type: 'integer', example: 180 },
        surveyType: { type: 'string', example: 'Open' },
        pointAllocationType: { type: 'string', example: 'Manual' },
        surveyLength: { type: 'integer', example: 10 },
        outlierCutoffTime: { type: 'integer', example: 3 },
        costPerInterview: { type: 'number', example: 4.5 },
        minimumInterviewDuration: { type: 'integer', example: 120 },
        useUniqueLinks: { type: 'boolean', example: true },
        ipUnique: { type: 'boolean', example: true },
        isPaused: { type: 'boolean', example: false },
        surveyUrlIdentifier: { type: 'string', example: 'SURVEY-1' },
        blacklistSurvey: {
          type: 'array',
          items: { type: 'string', format: 'uuid' },
          description: 'Optional list whose first entry is the survey to exclude panelists from.',
        },
      },
    },
    RewardRequest: {
      type: 'object',
      required: ['userId', 'points'],
      properties: {
        userId: { type: 'string', format: 'uuid' },
        points: { type: 'integer', example: 120 },
        rewardType: { type: 'string', example: 'Survey Completion' },
        rewardStatus: { type: 'string', example: 'Credited' },
        surveyId: { type: 'string', format: 'uuid' },
        referralId: { type: 'string', format: 'uuid' },
      },
    },
    ReferralRequest: {
      type: 'object',
      required: ['userId'],
      properties: {
        userId: { type: 'string', format: 'uuid' },
        name: { type: 'string', example: 'Sam Taylor' },
        email: { type: 'string', format: 'email', example: 'sam.taylor@example.com' },
        phoneNumber: { type: 'string', example: '+1 555 0111' },
        referralStatus: { type: 'string', example: 'Invited' },
        referralMethod: { type: 'string', example: 'Manual' },
      },
    },
    ReferralBulkRequest: {
      type: 'object',
      properties: {
        users: { type: 'array', items: { $ref: '#/definitions/ReferralRequest' } },
      },
    },
    RedemptionRequestCreate: {
      type: 'object',
      required: ['userId', 'redemptionModeId'],
      properties: {
        userId: { type: 'string', format: 'uuid' },
        redemptionModeId: { type: 'string', format: 'uuid' },
        redemptionModeTitle: { type: 'string', example: 'Gift Voucher' },
        pointsRequested: { type: 'integer', example: 500 },
        pointsRedeemed: { type: 'integer', example: 0 },
        redemptionRequestStatus: { type: 'string', example: 'Pending' },
        notes: { type: 'string' },
      },
    },
    RedemptionDecisionRequest: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', format: 'uuid', description: 'Redemption request id.' },
        approvedById: { type: 'string', format: 'uuid', description: 'Admin user id approving or rejecting.' },
      },
    },
  };

  return {
    swagger: '2.0',
    info: {
      title: 'Survey Client App API',
      description:
        'REST API for Survey Client App: authentication, panelist profiles, surveys, rewards, redemptions, referrals and master data. '
        + 'All successful responses use the envelope { "status": 1, "message": "...", "data": ... }.',
      version: '1.0.0',
    },
    host,
    basePath: '/',
    schemes,
    consumes: ['application/json'],
    produces: ['application/json'],
    tags: [
      { name: 'Auth & Users' },
      { name: 'Countries' },
      { name: 'Labels' },
      { name: 'Partners' },
      { name: 'Marketing Links' },
      { name: 'Redemption Modes' },
      { name: 'Redemption Requests' },
      { name: 'Rewards' },
      { name: 'Referrals' },
      { name: 'SEC' },
      { name: 'Profile Management' },
      { name: 'Questions' },
      { name: 'Options' },
      { name: 'Surveys' },
    ],
    securityDefinitions: {
      bearerAuth: {
        type: 'apiKey',
        name: 'Authorization',
        in: 'header',
        description: 'JWT access token from POST /api/v1/auth/user/login. Send as "Bearer <token>".',
      },
    },
    security: [{ bearerAuth: [] }],
    paths,
    definitions,
    'x-generated-by': 'survey-client-app-server/src/docs/swagger.js',
  };
}

function loadDocument() {
  try {
    return JSON.parse(fs.readFileSync(SWAGGER_FILE, 'utf8'));
  } catch (err) {
    return buildSwaggerDocument();
  }
}

module.exports = { buildSwaggerDocument, loadDocument };
