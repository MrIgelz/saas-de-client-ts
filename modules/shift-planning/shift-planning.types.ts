// ==========================================
// getWorkspaceShifts
// ==========================================

export interface Shift {
  /** Internal id of the shift. */
  id: number;
  /** Shift start as a date-time string in the Java default Date format 
   * (JVM timezone), e.g., "Wed Jul 08 06:00:00 UTC 2026". */
  start: string;
  /** Shift end, in the same Java default Date format as the start time. */
  end: string;
  /** Optional shift comment or description. */
  kommentar: string | null;
  /** Target number of employees required for this shift. */
  soll_mitarbeiter: number;
  /** Array of the full names of the employees currently assigned to this shift. */
  employeeNames: string[];
  /** Array of the external ids (UUIDs) of the employees currently assigned. */
  employees: string[];
  /** The actual number of employees currently assigned to the shift. */
  employeeAmount: number;
}

export interface WorkspaceShiftsResponse {
  /** ISO week-year (echoed from the request). */
  jahr: number;
  /** ISO week number (echoed from the request). */
  kw: number;
  /** The name of the workspace (Arbeitsbereich). */
  arbeitsbereich: string;
  /** The workspace external id (UUID). */
  arbeitsbereich_id: string;
  /** The shifts of the week, ordered by start time. */
  schichten: Shift[];
}

// ==========================================
// createShift
// ==========================================

export interface CreateShiftData {
  /** Shift date formatted as YYYY-MM-DD. If omitted, the current date is used. */
  startDate?: string;
  /** Shift start as minutes after midnight (e.g. 360 = 06:00). */
  startTime: number;
  /** Shift end as minutes after midnight (e.g. 840 = 14:00). 
   *  If not greater than startTime, the shift ends on the next day (overnight shift). */
  endTime: number;
  /** Target number of employees for the shift. Defaults to 1. */
  employeeAmount?: number;
  /** Optional free-text comment or description for the shift. */
  comment?: string;
  /** Optional UUID of a project to link this shift to. */
  projectUuid?: string;
  /** Array of employee UUIDs to assign to this shift. 
   * Note: Only employees of the workspace's own company are assigned; unknown or foreign UUIDs are ignored. */
  employees?: string[];
}

export interface CreateShiftRequest extends CreateShiftData {
  /** The workspace API key used to authenticate the request. */
  workspace: string;
}

export interface CreateShiftResponse {
  /** Indicates whether the shift creation was successful. */
  success: boolean;
  /** The internal id of the newly created shift. */
  shift_id: number;
}