
import { ApiError, ForbiddenError, TooManyRequestsError } from "./api-error.js";
import { isErrorCode } from "./error-code.js";
import { EmployeesModule } from "./modules/employees/employees.module.js";
import { LeaveManagementModule } from "./modules/leave-management/leave-management.module.js";
import { ProjectsModule } from "./modules/projects/projects.module.js";
import { ShiftPlanningModule } from "./modules/shift-planning/shift-planning.module.js";
import { TimeTrackingModule } from "./modules/time-tracking/time-tracking.module.js";

/**
 * Client for interacting with the SaaS.de REST API services.
 */
export class SaasDeClient {

  /** The root URL for the API endpoints. */
  private baseUrl: string;

  /** Provides REST API endpoints for employee master data and department assignments. */
  public readonly employees: EmployeesModule;

  /** Provides REST API endpoints for managing absences, holidays and leave overviews. */
  public readonly leaveManagement: LeaveManagementModule;

  /** Provides REST API endpoints for project master data, sub-projects and project time bookings. */
  public readonly projects: ProjectsModule;

  /** Provides REST API endpoints for workspace shift schedules */
  public readonly shiftPlanning: ShiftPlanningModule;

  /** Provides REST API endpoints for working-time accounts, presence and clock bookings */
  public readonly timeTracking: TimeTrackingModule;

  /**
   * Initializes a new instance of the API client.
   * 
   * @param baseUrl - The root URL for the API endpoints. Defaults to 'https://desktop.saas.de/rest'.
   */
  constructor(
    baseUrl: string = 'https://desktop.saas.de/rest'
  ) {
    if (!baseUrl.startsWith('https://')) {
      console.warn('HTTPS is strongly recommended because some API keys are transmitted in the URL path.');
    }

    this.baseUrl = baseUrl;

    const boundRequest = this.request.bind(this);

    this.employees = new EmployeesModule(boundRequest);
    this.leaveManagement = new LeaveManagementModule(boundRequest);
    this.projects = new ProjectsModule(boundRequest);
    this.shiftPlanning = new ShiftPlanningModule(boundRequest);
    this.timeTracking = new TimeTrackingModule(boundRequest);
  }

  /**
   * Retrieves the currently configured base URL.
   * 
   * @returns The base URL string.
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Executes an internal HTTP request to the specified API endpoint.
   * 
   * @param endpoint - The URL path for the API endpoint (appended to the base URL).
   * @param options - Fetch request options including method, headers, and body.
   * @returns A Promise resolving to the parsed JSON response of type T.
   * 
   * @throws {ForbiddenError} If the API returns a 403 status (e.g., invalid key, inactive company).
   * @throws {TooManyRequestsError} If the API rate limit is exceeded (HTTP 429).
   * @throws {ApiError} For all other unsuccessful HTTP status codes.
   */
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url: string = `${this.baseUrl}${endpoint}`;
    
    const headers: Headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    headers.set('Accept', 'application/json');

    const response: Response = await fetch(url, { ...options, headers });

    if (!response.ok) {
      const message: string = await response.text();
      switch (response.status) {
        case 403:
          let code: number = parseInt(message.trim(), 10)
          if (!isErrorCode(code)) code = -1;
          throw new ForbiddenError(code, message);
        case 429:
          const retryHeader: string | null = response.headers.get('Retry-After');
          const defaultRetrySeconds: number = 60;
          let retrySeconds: number | null = retryHeader ? parseInt(retryHeader, 10) : defaultRetrySeconds;
          if (isNaN(retrySeconds)) retrySeconds = defaultRetrySeconds;
          throw new TooManyRequestsError(retrySeconds, message);
        default:
          throw new ApiError(response.status, response.statusText, message);
      }
    }

    const body: string = await response.text();
    return JSON.parse(body);
  }
}