import { createMockBackend } from './handlers';

const backend = createMockBackend();

const LATENCY_MS = 80;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const runMockRequest = (method: string, url: string, body: any) => backend.handle(method, url, body);

export const demoAdapter = async (config: any) => {
  const method = (config.method || 'get').toUpperCase();
  const url = `${config.baseURL || ''}${config.url || ''}`;
  let payload = config.data;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch (error) {
      payload = {};
    }
  }

  await wait(LATENCY_MS);

  const result = backend.handle(method, url, payload);
  const response: any = {
    data: result.body,
    status: result.status,
    statusText: result.status === 200 ? 'OK' : 'Error',
    headers: {},
    config,
    request: null,
  };

  if (result.status >= 400) {
    const error: any = new Error(result.body?.message || 'Demo request failed');
    error.isAxiosError = true;
    error.config = config;
    error.response = response;
    throw error;
  }

  return response;
};

let isInstalled = false;

export function setupDemoMode() {
  if (isInstalled || typeof window === 'undefined') {
    return;
  }
  isInstalled = true;

  const originalFetch = window.fetch ? window.fetch.bind(window) : null;

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    if (rawUrl.includes('/api/v1/')) {
      const method = (init?.method || 'GET').toUpperCase();
      let payload: any = init?.body;
      if (typeof payload === 'string') {
        try {
          payload = JSON.parse(payload);
        } catch (error) {
          payload = {};
        }
      }
      await wait(LATENCY_MS);
      const result = backend.handle(method, rawUrl, payload);
      return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (originalFetch) {
      return originalFetch(input as any, init);
    }
    throw new Error(`Demo mode: network request blocked (${rawUrl}).`);
  };

  console.info(
    '[Survey Client App] Demo mode is active: API requests are served by the bundled mock backend. '
      + 'Sign in with admin@example.com or panelist@example.com (any password).',
  );
}

export { createMockBackend };
