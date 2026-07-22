import axios, { AxiosError, type AxiosInstance } from 'axios';
import { ApiClientError } from './errors';
import { getStoredUserId } from './session';
import type { ApiFailure, ApiSuccess } from '../types';

const AUTH_HEADER = 'X-User-Id';

function getBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
}

/**
 * Shared Axios instance — all frontend → backend traffic goes through here.
 * Attaches X-User-Id from localStorage; normalizes API errors to ApiClientError.
 */
export const axiosClient: AxiosInstance = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

axiosClient.interceptors.request.use((config) => {
  const skipAuthHeader = config.headers?.['X-Skip-Auth'];
  const skipAuth =
    skipAuthHeader === '1' ||
    skipAuthHeader === 1 ||
    (typeof skipAuthHeader === 'string' && skipAuthHeader.toLowerCase() === 'true');

  if (skipAuth) {
    if (typeof config.headers?.delete === 'function') {
      config.headers.delete('X-Skip-Auth');
    } else if (config.headers) {
      delete config.headers['X-Skip-Auth'];
    }
    return config;
  }

  const userId = getStoredUserId();
  if (userId) {
    config.headers.set(AUTH_HEADER, userId);
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiSuccess<unknown> | ApiFailure | unknown;

    if (
      payload &&
      typeof payload === 'object' &&
      'success' in payload &&
      (payload as ApiSuccess<unknown> | ApiFailure).success === false
    ) {
      const failure = payload as ApiFailure;
      throw new ApiClientError(
        failure.error.message,
        response.status,
        failure.error.code,
        failure.error.details,
      );
    }

    return response;
  },
  (error: unknown) => {
    if (error instanceof ApiClientError) {
      return Promise.reject(error);
    }

    if (axios.isAxiosError(error)) {
      return Promise.reject(toApiClientError(error));
    }

    return Promise.reject(
      new ApiClientError('Unexpected network error', 0, 'NETWORK_ERROR'),
    );
  },
);

function toApiClientError(error: AxiosError<ApiFailure>): ApiClientError {
  const status = error.response?.status ?? 0;
  const body = error.response?.data;

  if (body && typeof body === 'object' && body.success === false && body.error) {
    return new ApiClientError(body.error.message, status, body.error.code, body.error.details);
  }

  if (error.code === 'ECONNABORTED') {
    return new ApiClientError('Request timed out', status, 'TIMEOUT');
  }

  if (!error.response) {
    return new ApiClientError(
      'Cannot reach the API. Is the backend running?',
      0,
      'NETWORK_ERROR',
    );
  }

  return new ApiClientError(
    error.message || `Request failed with status ${status}`,
    status,
    'REQUEST_FAILED',
  );
}

/** Unwrap `{ success, data }` envelopes from the backend. */
export function unwrapData<T>(payload: ApiSuccess<T> | T): T {
  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return (payload as ApiSuccess<T>).data;
  }
  return payload as T;
}
