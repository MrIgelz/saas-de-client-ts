import { 
    CreateProjectData, 
    CreateProjectRequest, 
    CreateProjectResponse, 
    DeleteProjectRequest, 
    DeleteProjectResponse, 
    FindProjectsByNameRequest, 
    FindProjectsByNameResponse, 
    ProjectsRequest, 
    ProjectsResponse, 
    ProjectTimeBookingsRequest, 
    ProjectTimeBookingsResponse
} from "./projects.types";

/**
 * Project master data, sub-projects and project time bookings (project-management managers only).
 */
export class ProjectsModule {

  /**
   * Initializes the module with the necessary request handler.
   * 
   * @param requestFn - The centralized HTTP request function injected by the main client.
   */
  constructor(private readonly requestFn: <T>(path: string, options: RequestInit) => Promise<T>) {}

    /**
   * Returns all non-removed projects of the company.
   * Requires the Project management module and the manager role.
   *
   * @param apiKey - The company API key.
   * @param email - The e-mail of an employee (manager) of the company.
   * @returns A Promise resolving to the list of projects alongside server status data.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async listAllProjects(apiKey: string, email: string): Promise<ProjectsResponse> {
    const endpoint: string = `/api/v2/projectlist`;

    const requestBody: ProjectsRequest = {
      email,
      'api-key': apiKey
    };

    return this.requestFn<ProjectsResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });
  }

  /**
   * Creates a new project for the company.
   * Requires the Project management module and the manager role.
   * Optionally nest it under an existing parent via parentId (the parent's UUID; omit or "0" for a top-level project).
   *
   * @param apiKey - The company API key.
   * @param email - The e-mail of an employee of the company.
   * @param project - The details of the project to create (name, parentId, etc.).
   * @returns A Promise resolving to the creation response, which includes the new project's UUID.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async createProject(apiKey: string, email: string, project: CreateProjectData): Promise<CreateProjectResponse> {
    const endpoint: string = `/api/projects`;

    const requestBody: CreateProjectRequest = {
      project,
      email,
      'api-key': apiKey
    };

    return this.requestFn<CreateProjectResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });
  }

  /**
   * Deletes the project identified by its UUID. 
   * Requires the Project management module and the manager role.
   * Note: The project must belong to the caller's company.
   *       An unknown or foreign UUID is rejected with a 403 status and a body code of 3.
   *
   * @param apiKey - The company API key.
   * @param uuid - The project's external id (UUID).
   * @param email - The e-mail of an employee of the company.
   * @returns A Promise resolving to the deletion response (status code and server time).
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async deleteProject(apiKey: string, uuid: string, email: string): Promise<DeleteProjectResponse> {
    const endpoint: string = `/api/projects/${uuid}`;

    const requestBody: DeleteProjectRequest = {
      email,
      'api-key': apiKey
    };

    return this.requestFn<DeleteProjectResponse>(endpoint, {
      method: 'DELETE',
      body: JSON.stringify(requestBody)
    });
  }

  /**
   * Returns the UUIDs of all non-removed projects of the company whose name matches exactly. 
   * Several equally named projects will yield several UUIDs.
   * Requires the Project management module and the manager role.
   *
   * @param apiKey - The company API key.
   * @param name - The exact project name to search for.
   * @param email - The e-mail of an employee of the company.
   * @returns A Promise resolving to a response containing an array of matched project UUIDs.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async findProjectUuidsByName(apiKey: string, name: string, email: string): Promise<FindProjectsByNameResponse> {
    const endpoint: string = `/api/projects/search`;

    const requestBody: FindProjectsByNameRequest = {
      email,
      'api-key': apiKey,
      name
    };

    return this.requestFn<FindProjectsByNameResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });
  }

  /**
   * Returns the time bookings of the given project (and its sub-projects) within a date range.
   * The range may span at most one month (31 days) and startDate must not be after endDate — 
   * otherwise the request is rejected with a 403 status and a body code of 4.
   * Requires the Project management module and the manager role.
   *
   * @param apiKey - The company API key.
   * @param uuid - The project's external id (UUID).
   * @param email - The e-mail of an employee of the company.
   * @param startDate - Start date YYYY-MM-DD.
   * @param endDate - End date YYYY-MM-DD (at most 31 days after startDate).
   * @returns A Promise resolving to the list of project time entries.
   * 
   * @throws {TooManyRequestsError} If the rate limit of 60 requests per minute is exceeded.
   * @throws {ForbiddenError} If authentication or authorization fails (e.g., invalid API key, inactive company, or missing module/license).
   * @throws {ApiError} For all other unexpected HTTP errors.
   */
  async listProjectTimeBookings(
    apiKey: string,
    uuid: string, 
    email: string, 
    startDate: string, 
    endDate: string
  ): Promise<ProjectTimeBookingsResponse> {
    const endpoint: string = `/api/projects/${uuid}/time-registrations`;

    const requestBody: ProjectTimeBookingsRequest = {
      email,
      'api-key': apiKey,
      startDate,
      endDate
    };

    return this.requestFn<ProjectTimeBookingsResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });
  }
}