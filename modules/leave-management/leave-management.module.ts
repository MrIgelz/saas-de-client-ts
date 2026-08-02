import { 
    AdjustExtraLeaveRequest, 
    BookAbsenceRequest, 
    LeaveRecord, 
    LeaveTypesRequest, 
    LeaveTypesResponse, 
    YearlyLeaveOverviewResponse 
} from "./leave-management.types";

/**
 * Absences, holidays and leave overviews.
 */
export class LeaveManagementModule {

  /**
   * Initializes the module with the necessary request handler.
   * 
   * @param requestFn - The centralized HTTP request function injected by the main client.
   */
  constructor(private readonly requestFn: <T>(path: string, options: RequestInit) => Promise<T>) {}

  /**
   * Adjusts an employee's extra-leave balance and records the change in the leave history.
   * A positive value pays leave in, a negative value pays it out.
   *
   * @param apiKey - The company or employee API key.
   * @param request - The payload containing the account, action, value, year, and comment.
   * @returns A Promise resolving to `true` on success, or `false` otherwise 
   *          (e.g., an invalid company key, an unknown account, an employee of another company,
   *           a missing leave-management module, or an unknown action. action must be present in the body.)
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async adjustExtraLeave(apiKey: string, request: AdjustExtraLeaveRequest): Promise<boolean> {
    const endpoint: string = `/api/v2/leave/${apiKey}`;

    return this.requestFn<boolean>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Books an absence (outside the regular leave workflow) for an employee.
   * Depending on the absence type, a substitute (replacementUuid) may be mandatory.
   *
   * @param apiKey - The company or employee API key.
   * @param request - The payload containing the absence details.
   * @returns A Promise resolving to a string.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError (401)} A substitute is required for this absence type but none was provided.
   * @throws {ApiError (404)} Missing or blank "absenceReasonUuid", an "employeeUuid" that does not resolve to an employee, or an unknown absence type.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async bookAbsence(apiKey: string, request: BookAbsenceRequest): Promise<string> {
    const endpoint: string = `/api/v2/leave/bookingLeave/${apiKey}`;

    return this.requestFn<string>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Returns the leave records of all leave-managed employees that overlap the given month.
   * Note: The array will contain all leaves intersecting this month, even if they start before or end after it.
   *
   * @param apiKey - The company or employee API key.
   * @param year - The year to fetch the records for (e.g., 2026).
   * @param month - The 0-based month (0 = January … 11 = December).
   * @returns A Promise resolving to an array of leave records for the specified month.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError (400)} "month" is outside the range 0..11.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   * 
   */
  async getLeaveRecordsForMonth(apiKey: string, year: number, month: number): Promise<LeaveRecord[]> {
    const endpoint: string = `/api/v2/leave/${apiKey}/${year}/${month}`;

    return this.requestFn<LeaveRecord[]>(endpoint, {
      method: 'GET'
    });
  }

  /**
   * Returns a yearly leave overview for all leave-managed employees, 
   * plus a legend that resolves each leave-type id to its localized names.
   *
   * @param apiKey - The company or employee API key.
   * @param year - The year to fetch the leave overview for (e.g., 2026).
   * @returns A Promise resolving to the yearly leave overview data and localized legend.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getYearlyLeaveOverview(apiKey: string, year: number): Promise<YearlyLeaveOverviewResponse> {
    const endpoint: string = `/api/v2/leave/${apiKey}/${year}`;

    return this.requestFn<YearlyLeaveOverviewResponse>(endpoint, {
      method: 'GET'
    });
  }

  /**
   * Returns every leave type configured for the company (vacation, sick leave, …). 
   * Requires the Leave management module.
   *
   * @param request - The payload containing the the e-mail of an employee of the company and the the company api key.
   * @returns A Promise resolving to the list of leave types alongside server status data.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getLeaveTypes(request: LeaveTypesRequest): Promise<LeaveTypesResponse> {
    const endpoint: string = `/api/leave/types`;

    return this.requestFn<LeaveTypesResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }
}