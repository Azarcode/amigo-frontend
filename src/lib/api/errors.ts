import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/common.types';

const TECHNICAL_PATTERNS = [
  /request failed with status code \d+/i,
  /status code 401/i,
  /status code 403/i,
  /status code 404/i,
  /status code 500/i,
  /status code 502/i,
  /status code 503/i,
  /status code 504/i,
  /network error/i,
  /connect econnrefused/i,
  /econnreset/i,
  /etimedout/i,
  /\bprismaclient/i,
  /\bprisma\s+client\b/i,
  /^internal server error$/i,
  /^cannot (get|post|put|patch|delete)\s+\//i,
  /\bsyntaxerror\b/i,
  /violates foreign key constraint/i,
  /duplicate key value violates unique constraint/i,
];

function isTechnicalMessage(msg: string): boolean {
  if (!msg || typeof msg !== 'string') return false;
  return TECHNICAL_PATTERNS.some((pattern) => pattern.test(msg));
}

function cleanValidationMessage(msg: string): string {
  if (!msg) return '';
  const trimmed = msg.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function getErrorMessage(error: unknown, fallbackMessage?: string): string {
  if (!error) {
    return fallbackMessage || 'An unexpected error occurred. Please try again.';
  }

  // If already a plain string
  if (typeof error === 'string') {
    if (isTechnicalMessage(error)) {
      if (/401/i.test(error)) {
        return 'Your session has expired. Please log in again to continue.';
      }
      if (/403/i.test(error)) {
        return 'You do not have permission to perform this action.';
      }
      if (/404/i.test(error)) {
        return 'The requested record or resource was not found.';
      }
      if (/network|econnrefused/i.test(error)) {
        return 'Unable to connect to the server. Please check your internet connection.';
      }
      return fallbackMessage || 'A temporary server error occurred. Please try again shortly.';
    }
    return error;
  }

  // Handle Axios errors
  if (error instanceof AxiosError || (typeof error === 'object' && error !== null && 'isAxiosError' in error)) {
    const axiosErr = error as AxiosError;
    const status = axiosErr.response?.status;
    const data = axiosErr.response?.data as ApiErrorResponse | any;
    const requestUrl = axiosErr.config?.url || '';
    const isLoginEndpoint = requestUrl.includes('/auth/login');

    // 1. Check if backend returned structured validation message array (e.g. from NestJS class-validator)
    if (data?.message) {
      if (Array.isArray(data.message) && data.message.length > 0) {
        return data.message.map((m: string) => cleanValidationMessage(m)).join('. ');
      }
      if (typeof data.message === 'string' && data.message.trim().length > 0) {
        // If message is generic "Internal server error" or technical stack, replace with polite text
        if (!isTechnicalMessage(data.message)) {
          return cleanValidationMessage(data.message);
        }
      }
    }

    if (typeof data?.error === 'string' && !isTechnicalMessage(data.error)) {
      return cleanValidationMessage(data.error);
    }

    // 2. Specific HTTP Status Codes
    if (status === 401) {
      if (isLoginEndpoint) {
        return 'Invalid email or password. Please verify your credentials and try again.';
      }
      return 'Your session has expired. Please log in again to continue.';
    }

    if (status === 403) {
      return 'You do not have permission to perform this action. Please contact an administrator.';
    }

    if (status === 404) {
      return 'The requested record or resource was not found. It may have been deleted or moved.';
    }

    if (status === 409) {
      return 'A conflict occurred. A record with this information or email already exists.';
    }

    if (status === 422 || status === 400) {
      return 'Invalid request data. Please check the entered information and try again.';
    }

    if (status === 429) {
      return 'Too many requests received. Please wait a moment before trying again.';
    }

    if (status && status >= 500) {
      return 'A temporary server error occurred. Our team has been notified. Please try again shortly.';
    }

    // 3. Network & Connection Failures
    if (axiosErr.code === 'ERR_NETWORK' || axiosErr.message?.includes('Network Error')) {
      return 'Unable to connect to the backend server. Please verify your network connection.';
    }

    if (axiosErr.code === 'ECONNABORTED' || axiosErr.message?.includes('timeout')) {
      return 'The request timed out. Please check your network connection and try again.';
    }

    if (axiosErr.code === 'ERR_CANCELED') {
      return 'The operation was cancelled.';
    }

    // If message is technical, replace it
    if (axiosErr.message && !isTechnicalMessage(axiosErr.message)) {
      return cleanValidationMessage(axiosErr.message);
    }
  }

  // Standard Error instances
  if (error instanceof Error) {
    if (!isTechnicalMessage(error.message)) {
      return cleanValidationMessage(error.message);
    }
    if (/401/i.test(error.message)) {
      return 'Your session has expired. Please log in again to continue.';
    }
    if (/network/i.test(error.message)) {
      return 'Unable to connect to the server. Please check your internet connection.';
    }
  }

  return fallbackMessage || 'An unexpected error occurred. Please try again.';
}

export function extractFieldErrors(error: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  if (!error) return fieldErrors;

  if (error instanceof AxiosError || (typeof error === 'object' && error !== null && 'isAxiosError' in error)) {
    const axiosErr = error as AxiosError;
    const data = axiosErr.response?.data as any;

    // NestJS class-validator format: ["email must be an email", "password must be longer than 6"]
    if (data?.message && Array.isArray(data.message)) {
      for (const item of data.message) {
        if (typeof item === 'string') {
          const parts = item.trim().split(' ');
          const field = parts[0];
          const reason = parts.slice(1).join(' ');
          if (field && reason) {
            fieldErrors[field] = cleanValidationMessage(reason);
          }
        }
      }
    }

    // Direct object dictionary format: { errors: { email: "...", phone: "..." } }
    if (data?.errors && typeof data.errors === 'object') {
      for (const [key, val] of Object.entries(data.errors)) {
        if (typeof val === 'string') {
          fieldErrors[key] = cleanValidationMessage(val);
        } else if (Array.isArray(val) && typeof val[0] === 'string') {
          fieldErrors[key] = cleanValidationMessage(val[0]);
        }
      }
    }
  }

  return fieldErrors;
}

export function isAuthError(error: unknown): boolean {
  if (error instanceof AxiosError || (typeof error === 'object' && error !== null && 'isAxiosError' in error)) {
    const axiosErr = error as AxiosError;
    return (
      axiosErr.response?.status === 401 ||
      axiosErr.code === 'ERR_UNAUTHORIZED' ||
      Boolean(axiosErr.message?.includes('401')) ||
      Boolean(axiosErr.message?.includes('Authentication required'))
    );
  }
  return false;
}

export function isForbiddenError(error: unknown): boolean {
  if (error instanceof AxiosError || (typeof error === 'object' && error !== null && 'isAxiosError' in error)) {
    return (error as AxiosError).response?.status === 403;
  }
  return false;
}

export function isNotFoundError(error: unknown): boolean {
  if (error instanceof AxiosError || (typeof error === 'object' && error !== null && 'isAxiosError' in error)) {
    return (error as AxiosError).response?.status === 404;
  }
  return false;
}

export function isConflictError(error: unknown): boolean {
  if (error instanceof AxiosError || (typeof error === 'object' && error !== null && 'isAxiosError' in error)) {
    return (error as AxiosError).response?.status === 409;
  }
  return false;
}

export function isNetworkError(error: unknown): boolean {
  if (error instanceof AxiosError || (typeof error === 'object' && error !== null && 'isAxiosError' in error)) {
    const axiosErr = error as AxiosError;
    return (
      axiosErr.code === 'ERR_NETWORK' ||
      Boolean(axiosErr.message?.includes('Network Error')) ||
      Boolean(axiosErr.message?.includes('ECONNREFUSED'))
    );
  }
  return false;
}
