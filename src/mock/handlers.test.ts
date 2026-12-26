import { describe, expect, it } from 'vitest';
import { createMockBackend } from './handlers';
import { parseCsv } from '../Utils/csv';

describe('demo backend', () => {
  it('signs in as admin for admin@example.com with any password', () => {
    const backend = createMockBackend();
    const result = backend.handle('post', '/api/v1/auth/user/login', {
      email: 'admin@example.com',
      password: 'anything',
    });
    expect(result.status).toBe(200);
    expect(result.body.status).toBe(1);
    expect(result.body.data.role).toBe('admin');
    expect(result.body.data.emailConfirmed).toBe(true);
    expect(result.body.data.basicProfile).toBeTruthy();
  });

  it('signs in as panelist for panelist@example.com', () => {
    const backend = createMockBackend();
    const result = backend.handle('post', '/api/v1/auth/user/login', {
      email: 'panelist@example.com',
      password: 'anything',
    });
    expect(result.status).toBe(200);
    expect(result.body.data.role).toBe('panelist');
    expect(result.body.data.id).toBe('u-panelist');
  });

  it('rejects login without credentials', () => {
    const backend = createMockBackend();
    const result = backend.handle('post', '/api/v1/auth/user/login', {});
    expect(result.status).toBe(400);
    expect(result.body.status).toBe(0);
  });

  it('serves surveys, details, dashboard and callback endpoints', () => {
    const backend = createMockBackend();

    const list = backend.handle('get', '/api/v1/surveys/getAll/10000', null);
    expect(list.body.data.length).toBeGreaterThan(0);
    const surveyId = list.body.data[0].id;

    const details = backend.handle('get', `/api/v1/surveys/getOneDetails/${surveyId}`, null);
    expect(details.body.data.data.id).toBe(surveyId);
    expect(details.body.data.user.length).toBeGreaterThan(0);
    expect(details.body.data.assignUsers.length).toBe(details.body.data.user.length);

    const dashboard = backend.handle('get', '/api/v1/surveys/adminRespondentDashboardWeb', null);
    expect(dashboard.body.data.totalSurveys.points).toBeTypeOf('number');
    expect(dashboard.body.data.totalRewardPoints.name).toBeTruthy();

    const callback = backend.handle('post', '/api/v1/surveys/GetUserOneAssignedSurveyCallback', {
      surveyId,
      userId: 'u-panelist',
      status: 'Completed',
    });
    expect(callback.body.data.surveysDetails.survey.name).toBeTruthy();
    expect(callback.body.data.user.email).toBeUndefined();
    expect(callback.body.data.user.firstName).toBeTruthy();
  });

  it('creates and updates entities in memory', () => {
    const backend = createMockBackend();
    const created = backend.handle('post', '/api/v1/labels/create', {
      name: 'Test Label',
      description: 'Created by unit test',
    });
    expect(created.status).toBe(200);
    const id = created.body.data.id;

    const fetched = backend.handle('get', `/api/v1/labels/getOne/${id}`, null);
    expect(fetched.body.data.name).toBe('Test Label');

    const updated = backend.handle('put', `/api/v1/labels/update/${id}`, {
      name: 'Updated Label',
      description: 'Updated by unit test',
    });
    expect(updated.body.data.name).toBe('Updated Label');

    const list = backend.handle('get', '/api/v1/labels/getAll/10000', null);
    expect(list.body.data.some((item: any) => item.id === id)).toBe(true);
  });

  it('handles panelist profile and redemption workflows', () => {
    const backend = createMockBackend();
    const overview = backend.handle('get', '/api/v1/auth/user/respondentProfileOverview/u-panelist', null);
    expect(overview.body.data.result.length).toBe(13);
    expect(overview.body.data.basicProfile.email).toBe('panelist@example.com');

    const request = backend.handle('post', '/api/v1/redemptionRequest/create', {
      userId: 'u-panelist',
      redemptionModeId: 'rmode-1',
      points: 500,
    });
    expect(request.body.data.redemptionRequestStatus).toBe('Pending');
    const requestId = request.body.data.id;

    const approved = backend.handle('post', '/api/v1/redemptionRequest/approveRequest', { id: requestId });
    expect(approved.body.data.redemptionRequestStatus).toBe('Approved');

    const raw = backend.handle('get', '/api/v1/auth/user/get-user/u-panelist', null);
    expect(raw.body.data.dataValues.email).toBe('panelist@example.com');
    expect(raw.body.data.profile.firstName).toBe('Jordan');
  });

  it('returns profile questions for the About section id used by the panelist portal', () => {
    const backend = createMockBackend();
    const result = backend.handle(
      'get',
      '/api/v1/profileManagement/getOneDetails/11111111-1111-4111-8111-111111111111/u-panelist',
      null,
    );
    expect(result.body.data.name).toBe('About');
    expect(result.body.data.questions.length).toBeGreaterThan(0);
    expect(result.body.data.questions[0].options.length).toBeGreaterThan(0);
  });

  it('returns a helpful error for unknown endpoints', () => {
    const backend = createMockBackend();
    const result = backend.handle('get', '/api/v1/does-not-exist', null);
    expect(result.status).toBe(404);
    expect(result.body.status).toBe(0);
    expect(result.body.message).toContain('endpoint not implemented');
  });
});

describe('parseCsv', () => {
  it('parses headers and rows including quoted values', () => {
    const rows = parseCsv('Name,Email,Mobile\n"Morgan, Alex",alex@example.com,+1 555 0100\nJordan Lee,jordan@example.com,\n');
    expect(rows).toEqual([
      { Name: 'Morgan, Alex', Email: 'alex@example.com', Mobile: '+1 555 0100' },
      { Name: 'Jordan Lee', Email: 'jordan@example.com', Mobile: '' },
    ]);
  });

  it('returns an empty array for empty input', () => {
    expect(parseCsv('')).toEqual([]);
  });
});
