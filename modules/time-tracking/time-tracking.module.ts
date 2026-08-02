import { 
  PresenceAbsenceOverviewResponse, 
  PresenceAbsenceOverviewByDateResponse, 
  PresenceAbsenceOverviewByDateRequest, 
  TargetAndActualMinutesByDateRangeRequest, 
  TargetAndActualMinutesByDateRangeResponse, 
  RecordTimeBookingRequest, 
  EmployeeMonthlyTimeAccountRequest, 
  EmployeeMonthlyTimeAccountResponse, 
  PresenceAbsenceOverviewRequest,
  BookingAction, 
  EmployeeTimeAccountResponse,
  DepartmentTimeSummary,
  DepartmentTimeAccountsResponse
} from "./time-tracking.types.js";

/**
 * Working-time accounts, presence and clock bookings.
 */
export class TimeTrackingModule {

  /**
   * Initializes the module with the necessary request handler.
   * 
   * @param requestFn - The centralized HTTP request function injected by the main client.
   */
  constructor(private readonly requestFn: <T>(path: string, options: RequestInit) => Promise<T>) {}

  /**
   * Returns the working-time account (target/actual/balance) of a single employee for a month, 
   * including that month's individual bookings. 
   * 
   * Note: For the current month, the totals are recalculated dynamically on each call.
   * 
   * @param apiKey - The company or employee API key.
   * @param request - The payload specifying the target employee, and optionally the year and month (defaults to current).
   * @param includeProjects - Set to `true` to include project-level breakdowns in the response.
   * @returns A Promise resolving to the employee's monthly time account data. 
   *          Note: Requesting a month in the future will be rejected by the API (403 status).
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getEmployeeMonthlyTimeAccount(
    apiKey: string,
    request: EmployeeMonthlyTimeAccountRequest, 
    includeProjects: boolean = false
  ): Promise<EmployeeMonthlyTimeAccountResponse> {
  
    const endpoint: string = `/api/time/account/${apiKey}?project=${includeProjects}`;

    return this.requestFn<EmployeeMonthlyTimeAccountResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Returns the target (soll) and actual (ist) minutes per day for a date range.
   * 
   * Notes:
   * - If an email is provided in the request, only that employee is returned.
   * - Otherwise, all time-tracked employees of the company (identified by the company key) are returned.
   *
   * @param apiKey - The company or employee API key.
   * @param request - The payload specifying the optional date range (`start`, `end`) and optional employee `email`.
   * @returns A Promise resolving to a list of employees with their daily target and actual minutes. 
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getTargetAndActualMinutesByDateRange(
    apiKey: string,
    request: TargetAndActualMinutesByDateRangeRequest = {}
  ): Promise<TargetAndActualMinutesByDateRangeResponse> {

    const endpoint: string = `/api/time/days/${apiKey}`;

    return this.requestFn<TargetAndActualMinutesByDateRangeResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Returns a per-employee presence and absence overview for the current day.
   * 
   * Notes:
   * - If an email is provided, only that employee is returned. 
   * - Otherwise, the returned set of employees depends on the modules and supervisor scope of the key owner.
   * - Detail fields (current booking, platform, device) are only populated for the key owner or their supervisors.
   * 
   * @param apiKey - The company or employee API key.
   * @param request - Optional payload to restrict the overview by email. Defaults to an empty object.
   * @returns A Promise resolving to a list of employees and their current-day presence/absence status.
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getPresenceAbsenceOverview(
    apiKey: string,
    request: PresenceAbsenceOverviewRequest = {}
  ): Promise<PresenceAbsenceOverviewResponse> {

    const endpoint: string = `/api/time/overview/${apiKey}`;

    return this.requestFn<PresenceAbsenceOverviewResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request) 
    });
  }

  /**
   * Returns, per employee, whether they are present on the given day and any absences (leave or public holidays).
   * 
   * Notes:
   * - If an email is provided, only that employee is returned.
   * - Otherwise, all time-tracked employees of the company are returned.
   * 
   * @param apiKey - The company or employee API key.
   * @param request - Optional payload specifying the target employee and the exact day to check (defaults to today).
   * @returns A Promise resolving to a list of employees with their presence status and absences for the specified day.
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getPresenceAbsenceOverviewByDate(
    apiKey: string,
    request: PresenceAbsenceOverviewByDateRequest = {}
  ): Promise<PresenceAbsenceOverviewByDateResponse> {

    const endpoint: string = `/api/time/presence/${apiKey}`;

    return this.requestFn<PresenceAbsenceOverviewByDateResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Records a time booking for a single employee.
   * 
   * Actions:
   * - `come` — Clock in (optionally on a project/service).
   * - `go`   — Clock out.
   * - `stop` — Clock out and immediately clock back in (break / context switch).
   *
   * @param apiKey - The company or employee API key.
   * @param action - The booking action to perform.
   * @param employee - The employee's API key or e-mail address.
   * @param request - Optional payload for device label, comment, or project/service ID.
   * @returns A Promise resolving to `true` on success, or `false` otherwise — e.g. an invalid company key, an unresolvable employee,
   *          a come on a project without the project-management module, a plain come without the time-tracking module, 
   *          or a go/stop that is not currently possible (such as clocking out when not clocked in).
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async recordTimeBooking(
    apiKey: string,
    action: BookingAction, employee: string, 
    request: RecordTimeBookingRequest = {}
  ): Promise<boolean> {
    const endpoint: string = `/api/v2/time/${action}/${apiKey}/${employee}`;

    return this.requestFn<boolean>(endpoint, {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Returns the working-time account of a single employee for a specific month.
   *
   * @param apiKey - The company or employee API key.
   * @param employee - The employee's API key or e-mail address.
   * @param year - The year to fetch the account for (e.g., 2026).
   * @param month - The 0-based month (0 = January … 11 = December).
   * @returns A Promise resolving to the employee's time account data for the requested month.
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getEmployeeTimeAccount(
    apiKey: string, 
    employee: string, 
    year: number, month: number
  ): Promise<EmployeeTimeAccountResponse> {
    const endpoint: string = `/api/v2/time/account/${apiKey}/${employee}/${year}/${month}`;

    return this.requestFn<EmployeeTimeAccountResponse>(endpoint, {
      method: 'GET'
    });
  }

  /**
   * Returns the current time account of every employee in a department, 
   * keyed by the employee's login account (e-mail). 
   * Note: Employees without a login account are omitted.
   *
   * @param apiKey - The company or employee API key.
   * @param department - The department's API key or external id.
   * @returns A Promise resolving to a dictionary of time accounts, keyed by employee e-mail.
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getDepartmentTimeAccounts(apiKey: string, department: string): Promise<DepartmentTimeAccountsResponse> {
    const endpoint: string = `/api/v2/time/account/${apiKey}/${department}`;

    return this.requestFn<DepartmentTimeAccountsResponse>(endpoint, {
      method: 'GET'
    });
  }

  /**
   * Returns one monthly time summary per active employee in the department for the requested month.
   * The array is empty when the month is in the future or no employee qualifies.
   *
   * @param apiKey - The company or employee API key.
   * @param department - The department's external id (UUID).
   * @param year - The year to fetch the summary for (e.g., 2026).
   * @param month - The 0-based month (0 = January … 11 = December).
   * @returns A Promise resolving to an array of monthly time summaries for the department's employees.
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getDepartmentTimeSummary(
    apiKey: string, 
    department: string, 
    year: number, 
    month: number
  ): Promise<DepartmentTimeSummary[]> {
    const endpoint: string = `/api/v2/time/month/content/${apiKey}/${department}/${year}/${month}`;

    return this.requestFn<DepartmentTimeSummary[]>(endpoint, {
      method: 'GET'
    });
  }
}