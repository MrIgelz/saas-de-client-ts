import { EmployeeMainDepartment, EmployeeMasterData } from "./employees.types";

/**
 * Employee master data and department assignments.
 */
export class EmployeesModule {

  /**
   * Initializes the module with the necessary request handler.
   * 
   * @param requestFn - The centralized HTTP request function injected by the main client.
   */
  constructor(private readonly requestFn: <T>(path: string, options: RequestInit) => Promise<T>) {}

  /**
   * Returns a list of single-entry objects mapping each employee's full name 
   * to the name of their main department.
   * 
   * @param apiKey - The company or employee API key.
   * @returns A Promise resolving to an array of employee-to-department mappings.
   * 
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async getEmployeesMainDepartments(apiKey: string ): Promise<EmployeeMainDepartment[]> {
    const endpoint: string = `/api/v2/employees/departments/${apiKey}`;

    return this.requestFn<EmployeeMainDepartment[]>(endpoint, {
      method: 'GET'
    });
  }

  /**
   * Returns master data for every employee of the company. 
   * Employees without a login account are omitted.
   *
   * @param apiKey - The company or employee API key.
   * @returns A Promise resolving to an array of employee master data objects.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ApiError (401)} The API key is missing or invalid.
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async listAllEmployees(apiKey: string): Promise<EmployeeMasterData[]> {
    // Note: Adjust the base path according to your exact API routing (e.g., /api/v2/employees/...)
    const endpoint: string = `/api/v2/employees/${apiKey}`;

    return this.requestFn<EmployeeMasterData[]>(endpoint, {
      method: 'GET'
    });
  }
}
