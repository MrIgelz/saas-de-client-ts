/**
 * Internal status codes returned by the API for specific errors.
 */
export enum ErrorCode {
  OK = 0,
  EMPLOYEE_NOT_FOUND = 1,
  COMPANY_INACTIVE = 2,
  AUTH_FAILED = 3,
  BAD_VALUE = 4,
  EMAIL_IN_USE = 7,
  MISSING_MODULE = 8,
  UNKNOWN = -1
}

/**
 * Maps the internal API error codes to their human-readable descriptions.
 */
export const ErrorMessage: Record<number, string> = {
  [ErrorCode.OK]: 'OK',
  [ErrorCode.EMPLOYEE_NOT_FOUND]: 'Employee not found',
  [ErrorCode.COMPANY_INACTIVE]: 'Company inactive',
  [ErrorCode.AUTH_FAILED]: 'Authentication failed (invalid key)',
  [ErrorCode.BAD_VALUE]: 'Bad date / value could not be resolved',
  [ErrorCode.EMAIL_IN_USE]: 'E-mail already in use',
  [ErrorCode.MISSING_MODULE]: 'Missing module / license',
  [ErrorCode.UNKNOWN]: 'An unknown error occurred'
};

/**
 * Type guard to verify if a given value is a recognized ErrorCode.
 */
export function isErrorCode(value: number | undefined | null): value is ErrorCode {
  if (value == null || Number.isNaN(value)) {
    return false;
  }
  
  return value in ErrorCode;
}