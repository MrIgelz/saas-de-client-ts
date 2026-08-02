// ==========================================
// adjustExtraLeave
// ==========================================

export interface AdjustExtraLeaveRequest {
  /** E-mail of the employee. */
  account: string;
  /** The action to perform. Currently, only "extraleave" is supported. */
  action: 'extraleave';
  /** Days to add (positive = pay in) or remove (negative = pay out). */
  value: number;
  /** Leave year. Defaults to the current year if omitted. */
  year?: number;
  /** Optional comment or reason for the adjustment, recorded in the leave history. */
  comment?: string;
}

// ==========================================
// bookAbsence
// ==========================================

export interface BookAbsenceRequest {
  /** External id of the absence type / reason. */
  abscenceReasonUuid: string;
  /** External id of the employee to book the absence for. */
  employeeUuid: string;
  /** External id of the substitute. This may be required depending on the absence type. */
  replacementUuid?: string;
  /** 0 = half day, 1 = full day. Defaults to 1. */
  duration?: number;
  /** Start date formatted as YYYY-MM-DD. Defaults to today if omitted. */
  startDay?: string;
  /** End date formatted as YYYY-MM-DD. Defaults to today if omitted. */
  endDay?: string;
  /** Indicates if the absence was planned in advance. Defaults to false. */
  planned?: boolean;
  /** Optional comment or note regarding the absence. */
  comment?: string;
}

// ==========================================
// getLeaveRecordsForMonth
// ==========================================

export interface LeaveRecord {
  /**  Start date of the leave, formatted as YYYY-MM-DD. */
  start: string;
  /** End date of the leave, formatted as YYYY-MM-DD. */
  end: string;
  /** Length of the absence in days. */
  length: number;
  /** The name of the absence type (e.g., Vacation, Sick Leave). */
  type: string;
  /** The approval status of the leave request. */
  status: string;
  /** The employee. */
  employee: string;
  /** The external identifier (UUID) of the employee. */
  uuid: string;
  /** The employee's API key. */
  apiKey: string;
}

// ==========================================
// getYearlyLeaveOverview
// ==========================================

export interface LeaveOverviewEntry {
  /** The employee's full name. */
  name: string;
  /** Remaining leave carried over from the previous year. */
  lastyear: number;
  /** Carry-over leave that expired. */
  expired: number;
  /** Leave paid out or manual entitlement changes (typically a negative value). */
  paidoff: number;
  /** Annual leave entitlement for the year. */
  leaveentitlement: number;
  /** Extra or bonus leave granted for the year. */
  extraleave: number;
  /** Days of approved (accepted) leave. */
  approved: number;
  /** Days of requested leave. */
  requested: number;
  /** Days of planned leave. */
  planned: number;
  /** Computed remaining leave balance for the year. */
  remainingleave: number;
  /** Catch-all for any additional dynamic properties returned by the API that are not explicitly defined in this schema. */
  [key: string]: any;
}

export interface LeaveOverviewLegend {
  /** The outer key is the leave-type external ID, and the inner key is the language code (e.g., 'en', 'de'). */
  [leaveTypeId: string]: {
    [languageCode: string]: string;
  };
}

export interface YearlyLeaveOverviewResponse {
  /** Array of leave overviews per employee. */
  list: LeaveOverviewEntry[];
  /** Legend resolving leave-type external IDs to their localized names. */
  legende: LeaveOverviewLegend;
}

// ==========================================
// getLeaveTypes
// ==========================================


export interface LeaveTypesRequest {
  /** E-mail of an employee of the company. */
  email: string;
  /** The company API key. Note the specific hyphenated key name required by the API. */
  'api-key': string;
}

export interface LeaveType {
  /** External id (UUID) of the leave type. */
  uuid: string;
  /** Same as uuid (legacy alias). */
  value: string;
  /** Localized name in the company language. */
  name: string;
  /** Same as name (legacy alias). */
  label: string;
  /** Indicates if the leave type is active. */
  active: boolean;
  /** True if a leave-lock is active for this type. */
  blockade: boolean;
  /** Display color (e.g., hex code). */
  color: string;
  /** DATEV export key. */
  datevKey: string;
  /** Maximum allowed calendar days for this leave type. */
  maxCalendarDays: number;
  /** Defines who may request it (enum name). */
  allowed: string;
  /** Approval mode (enum name). */
  approve: string;
  /** Indicates if this leave type has been used. */
  used: boolean;
  /** Sort position for UI display. */
  pos: number;
  /** Lock status or mode. */
  lock: number;
  /** Substitute/deputy rule (enum name). */
  substituteType: string;
  /** True when substituteType is OBLIGATION (legacy flag for apps < 20.01.01). */
  obligationDeputy: boolean;
  /** A comment is mandatory when requesting this leave type. */
  dutyComment: boolean;
  /** True if planned requests are allowed. */
  allowPlanned: boolean;
  /** True if requests default to 'planned' status. */
  defaultPlanned: boolean;
  /** True if full-day requests are allowed. */
  completely: boolean;
  /** True if half-day requests are allowed. */
  halfDay: boolean;
  /** True if hourly-basis requests are allowed. */
  hourlyBasis: boolean;
}

export interface LeaveTypesResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds. */
  time: number;
  /** The array of configured leave types. */
  list: LeaveType[];
}