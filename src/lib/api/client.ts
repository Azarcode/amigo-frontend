import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from '../auth/token';
import { getErrorMessage } from './errors';

const configuredBaseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
// Route browser requests for remote ngrok tunnels through same-origin Next.js /api proxy
// to avoid ERR_NGROK_6024 browser-warning HTML interstitials and cross-origin CORS preflight blocks.
const baseURL =
  typeof window !== 'undefined' && /ngrok/i.test(configuredBaseURL)
    ? '/api'
    : configuredBaseURL;

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Set of in-flight mutation signatures to guard against accidental double-clicks
const activeInFlightMutations = new Set<string>();

function getMutationSignature(config: InternalAxiosRequestConfig): string | null {
  const method = config.method?.toUpperCase();
  if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
    let payload = '';
    try {
      payload = typeof config.data === 'string' ? config.data : JSON.stringify(config.data || {});
    } catch {
      payload = '';
    }
    return `${method}:${config.url}:${payload}`;
  }
  return null;
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const isPublicEndpoint =
      config.url?.includes('/auth/login') ||
      config.url?.includes('/auth/refresh') ||
      config.url?.includes('/public/');
    const token = tokenStorage.get();

    // 1. Attach authorization token when available
    if (token && config.headers) {
      const authHeaderValue = `Bearer ${token}`;
      if (typeof (config.headers as unknown as { set?: (k: string, v: string) => void }).set === 'function') {
        (config.headers as unknown as { set: (k: string, v: string) => void }).set(
          'Authorization',
          authHeaderValue,
        );
      }
      config.headers.Authorization = authHeaderValue;
      config.headers['Authorization'] = authHeaderValue;
    } else if (!isPublicEndpoint && typeof window !== 'undefined') {
      // In browser, if unauthenticated, avoid sending unauthenticated protected requests
      // This will be caught by TanStack Query or UI redirects without spamming 401s
      return Promise.reject(
        new AxiosError(
          'Your session has expired. Please log in again to continue.',
          'ERR_UNAUTHORIZED',
          config,
          undefined,
          {
            status: 401,
            statusText: 'Unauthorized',
            data: {
              statusCode: 401,
              message: 'Your session has expired. Please log in again to continue.',
            },
            headers: {},
            config,
          },
        ),
      );
    }

    // 2. Prevent accidental rapid double-click submissions for mutations
    const signature = getMutationSignature(config);
    if (signature) {
      if (activeInFlightMutations.has(signature)) {
        return Promise.reject(
          new Error('A request with the same parameters is already being processed. Please wait.'),
        );
      }
      activeInFlightMutations.add(signature);
    }

    // 3. Attach Idempotency-Key for mutating HTTP methods (POST, PUT, PATCH)
    const method = config.method?.toUpperCase();
    if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
      if (config.headers && !config.headers['Idempotency-Key']) {
        const idKey = generateUUID();
        if (typeof (config.headers as unknown as { set?: (k: string, v: string) => void }).set === 'function') {
          (config.headers as unknown as { set: (k: string, v: string) => void }).set(
            'Idempotency-Key',
            idKey,
          );
        }
        config.headers['Idempotency-Key'] = idKey;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => {
    // Clean up in-flight mutation lock
    const signature = getMutationSignature(response.config);
    if (signature) {
      activeInFlightMutations.delete(signature);
    }
    return response;
  },
  (error: AxiosError) => {
    // Clean up in-flight mutation lock on failure
    if (error.config) {
      const signature = getMutationSignature(error.config);
      if (signature) {
        activeInFlightMutations.delete(signature);
      }
    }

    // Convert raw technical Axios / HTTP message into a user-friendly message
    const friendlyMessage = getErrorMessage(error);
    error.message = friendlyMessage;
    (error as any).userMessage = friendlyMessage;

    // Handle expired or invalid session
    if (error.response?.status === 401) {
      const isLoginRequest = error.config?.url?.includes('/auth/login');
      if (!isLoginRequest && typeof window !== 'undefined') {
        tokenStorage.clear();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  },
);
