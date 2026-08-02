import { ErrorCode, ErrorMessage } from "./error-code";

/**
 * Base class for all API-related HTTP errors.
 */
export class ApiError extends Error {

  constructor(
    public readonly status: number, 
    public readonly statusText: string, 
    message: string | null
  ) {    
    super(message ?? "");
  
    this.name = 'ApiError';

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }
}

/**
 * Thrown when the API rejects the request (HTTP 403).
 * Contains the internal API error code and its corresponding meaning.
 */
export class ForbiddenError extends ApiError {
  public readonly errorMessage: string;

  constructor(
    public readonly errorCode: ErrorCode, 
    message: string | null
  ) {
    super(403, "Forbidden", message);
    
    this.name = 'ForbiddenError';
    this.errorMessage = ErrorMessage[errorCode];
  }
}

/**
 * Thrown when the API rate limit is exceeded (HTTP 429).
 * Indicates how long the client should wait before trying again.
 */
export class TooManyRequestsError extends ApiError {

  constructor(
    public readonly retrySeconds: number, 
    message: string | null
  ) {
    super(429, "Too Many Requests", message);
    
    this.name = 'TooManyRequestsError';
  }
}