import { 
    CreateShiftData, 
    CreateShiftRequest, 
    CreateShiftResponse, 
    WorkspaceShiftsResponse 
} from "./shift-planning.types";

/**
 * Workspace shift schedules — read a week's shifts and create shifts (workspace API key).
 */
export class ShiftPlanningModule {

  /**
   * Initializes the module with the necessary request handler.
   * 
   * @param requestFn - The centralized HTTP request function injected by the main client.
   */
  constructor(private readonly requestFn: <T>(path: string, options: RequestInit) => Promise<T>) {}

  /**
   * Returns all shifts of a workspace (Arbeitsbereich) for the given ISO calendar week,
   * together with the employees assigned to each shift.
   * 
   * Note: This is authenticated with the workspace API key, NOT a company or employee key.
   *
   * @param workspaceApi - The specific API key for the workspace.
   * @param year - ISO week-year (the year the week belongs to, e.g., 2026).
   * @param week - ISO week number (1–53).
   * @returns A Promise resolving to the workspace details and its scheduled shifts.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getWorkspaceShifts(workspaceApi: string, year: number, week: number): Promise<WorkspaceShiftsResponse> {
    const endpoint: string = `/api/v2/workspaces/shifts/${workspaceApi}/${year}/${week}`;

    return this.requestFn<WorkspaceShiftsResponse>(endpoint, {
      method: 'GET'
    });
  }

  /**
   * Creates a single shift in a workspace (Arbeitsbereich) and optionally assigns employees to it.
   * Authenticated with the workspace API key.
   * Only employees of the workspace's own company are assigned; unknown or foreign employee UUIDs are ignored.
   * 
   * Note: Times are given as minutes after midnight. If endTime is not greater than startTime,
   * the shift is treated as an overnight shift and ends on the following day.
   *
   * @param workspaceApi - The workspace API key (authenticates the request).
   * @param shiftData - The details of the shift (times, date, employees, etc.).
   * @returns A Promise resolving to the creation status and the new shift's internal id.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async createShift(workspaceApi: string, shiftData: CreateShiftData): Promise<CreateShiftResponse> {
    const endpoint: string = `/api/shiftplan/shifts/create`;

    const requestBody: CreateShiftRequest = {
      ...shiftData,
      workspace: workspaceApi
    };

    return this.requestFn<CreateShiftResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });
  }
}