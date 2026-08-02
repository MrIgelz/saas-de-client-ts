// ==========================================
// listAllProjects
// ==========================================

export interface ProjectsRequest {
  /** E-mail of an employee of the company. */
  email: string;
  /** The company API key. Note the specific hyphenated key name required by the API. */
  'api-key': string;
}

export interface Project {
  /** The project's unique external identifier (UUID). */
  uuid: string;
  /** The name of the project. */
  name: string;
  /** An optional label, project number, or short identifier. */
  label: string | null;
  /** Target working time allocated for the project in minutes. */
  workingTime: number;
  /** UUID of the parent project, or null if this is a top-level project. */
  parentUuid: string | null;
  /** The project's start date as epoch milliseconds, or null if not set. */
  startDate: number | null;
  /** The project's completion date as epoch milliseconds, or null if not set. */
  completionDate: number | null;
  /** An optional description of the project. */
  description: string | null;
  /** The project's current status (enum name, e.g., IN_PROCESS, COMPLETED, CUSTOMER, LEAD). */
  status: string;
  /** The type of the project (enum name, e.g., PROJECT, MILESTONE, TASK, CUSTOMER). */
  type: string;
}

export interface ProjectsResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds. */
  time: number;
  /** The array of non-removed projects. */
  projects: Project[];
}

// ==========================================
// createProject
// ==========================================

export interface CreateProjectData {
  /** The name of the new project. */
  name: string;
  /** An optional label, project number, or short identifier. An already-used label is silently ignored. */
  label?: string;
  /** Target working time allocated for the project in minutes. Defaults to 0. */
  workingTime?: number;
  /** The parent project's UUID (same company, not removed). Omit or pass "0" to create a top-level project. 
   * A value that does not resolve is rejected with 403 body 4. */
  parentId?: string;
  /** Start date YYYY-MM-DD (optional). A malformed date is rejected with 403 body 4 */
  startDate?: string;
  /** Completion date YYYY-MM-DD (optional). */
  completionDate?: string;
  /** An optional description of the project. */
  description?: string;
}

export interface CreateProjectRequest {
  /** E-mail of an employee of the company. */
  email: string;
  /** The company API key. Note the specific hyphenated key name required by the API. */
  'api-key': string;
  /** The data required to create a new project. */
  project: CreateProjectData
}

export interface CreateProjectResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds. */
  time: number;
  /** UUID of the newly created project. */
  uuid: string;
}

// ==========================================
// deleteProject
// ==========================================

export interface DeleteProjectRequest {
  /** E-mail of an employee of the company. */
  email: string;
  /** The company API key. Note the specific hyphenated key name required by the API. */
  'api-key': string;
}

export interface DeleteProjectResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds. */
  time: number;
}

// ==========================================
// findProjectUuidsByName
// ==========================================

export interface FindProjectsByNameRequest {
  /** E-mail of an employee of the company. */
  email: string;
  /** The company API key. Note the specific hyphenated key name required by the API. */
  'api-key': string;
  /** The exact project name to search for. */
  name: string;
}

export interface FindProjectsByNameResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds. */
  time: number;
  /** Array of UUIDs corresponding to the projects that match the exact name. Empty if no matches are found. */
  projects: string[];
}

// ==========================================
// listProjectTimeBookings
// ==========================================

export interface ProjectTimeBookingsRequest {
  /** E-mail of an employee of the company. */
  email: string;
  /** The company API key. Note the specific hyphenated key name required by the API. */
  'api-key': string;
  /** Start date formatted as YYYY-MM-DD. */
  startDate: string;
  /** End date formatted as YYYY-MM-DD. Must be at most 31 days after startDate. */
  endDate: string;
}

export interface ProjectTimeEntry {
  /** UUID of the project the range was requested for. */
  project: string;
  /** UUID of the time booking. Note the specific hyphenated key name required by the API. */
  'timerecording-uuid': string;
  /** Start of the time booking as epoch milliseconds. */
  start: number;
  /** End of the time booking as epoch milliseconds. */
  end: number;
  /** Optional booking comment or description. */
  comment: string | null;
}

export interface ProjectTimeBookingsResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds. */
  time: number;
  /** The array of project time entries. */
  entries: ProjectTimeEntry[];
}