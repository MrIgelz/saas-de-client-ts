// ==========================================
// getEmployeesMainDepartments
// ==========================================

/**
 * Represents a single-entry object mapping an employee's full name 
 * to the name of their main department (e.g., { "John Doe": "Engineering" }).
 */
export type EmployeeMainDepartment = Record<string, string>;

// ==========================================
// listAllEmployees
// ==========================================

export interface EmployeeMasterData {
  /** The employee's personnel number. */
  personnelNumber: string;
  /** The name of the employee's main department. */
  mainDepartment: string;
  /** The employee's login e-mail address. */
  email: string;
  /** The employee's given (first) name. */
  givenName: string;
  /** The employee's last name. */
  lastName: string;
  /** The employee's birthday formatted as YYYY-MM-DD, or null if not set. */
  birthday: string | null;
  /** The date the employee joined the company (YYYY-MM-DD), or null if not set. */
  joinDate: string | null;
  /** The employee's date of separation/termination (YYYY-MM-DD), or null if actively employed. */
  dateOfSeparation: string | null;
  /** The RFID badge or token identifier assigned to the employee. */
  RFID: string;
  /** The external identifier (UUID) of the employee. */
  uuid: string;
  /** The employee's personal API key. */
  apiKey: string;
}