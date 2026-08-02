// ==========================================
// getEmployeeMonthlyTimeAccount
// ==========================================

export interface EmployeeMonthlyTimeAccountRequest {
  /** E-mail of the employee whose account is requested. */
  email: string;
  /** Year. Accepts a number or a numeric string. Defaults to the current year. */
  year?: number | string;
  /** Month, 1-based (1 = January). Accepts a number or a numeric string. Defaults to the current month. A month in the future is rejected with 403 body 4. */
  month?: number | string;
}

export interface TimeEntry {
  /** Length of the time booking in minutes */
  length: number;
  /** Start time of the booking as epoch milliseconds. */
  start: number;
  /** End time of the booking as epoch milliseconds. */
  end: number;
  /** Project name. Only present when the project query flag is set. */
  project?: string;
}

export interface EmployeeMonthlyTimeAccountResponse {
  /** In-band status code (0 = OK) */
  code: number;
  /** Server time as epoch milliseconds */
  time: number;
  /** Target minutes for today incl. break (only present for current month) */
  today_soll?: number;
  /** Actual minutes booked today (only present for current month) */
  today_ist?: number;
  
  /** The individual time bookings of the month */
  list: TimeEntry[];
  
  /** Carry-over balance from the previous month (minutes). */
  account_balance: number;
  /** Target minutes for the month. */
  account_soll: number;
  /** Actual minutes for the month. */
  account_ist: number;
  /** Surcharge minutes. */
  account_surcharge: number;
  /** Balance for the month (minutes). */
  account_saldo: number;
  /** Reserved (always 0); kept for backwards compatibility. */
  flexTime: number;
  /** Transfer payoff → time account (hours). */
  PAYOFF_TIMEACCOUNT: number;
  /** Transfer time account → payoff (hours). */
  TIMEACCOUNT_PAYOFF: number;
  /** Transfer overtime account → time account (hours). */
  OVERTIMEACCOUNT_TIMEACCOUNT: number;
  /** Transfer time account → overtime account (hours). */
  TIMEACCOUNT_OVERTIMEACCOUNT: number;
}

// ==========================================
// getTargetAndActualMinutesByDateRange
// ==========================================

export interface TargetAndActualMinutesByDateRangeRequest {
  /** Restrict the result to this employee. Omit to get the whole company (company key). */
  email?: string;
  /** Start date YYYY-MM-DD. Defaults to today. A malformed date is rejected with 403 body 4. */
  start?: string;
  /** End date YYYY-MM-DD. Capped at today; start is not validated against end. Defaults to today. */
  end?: string;
}

export interface DailyStats {
  /** Actual minutes worked. */
  ist: number;
  /** Target minutes for the day */
  soll: number;
  /** Number of bookings that day. */
  count: number;
}

export interface EmployeeDailyTargetAndActualMinutes {
  /** The full name of the employee */
  employee: string;
  /** The employee's member code */
  membercode: string;
  /** 
   * A dictionary mapping date strings (YYYY-MM-DD) to the day's stats.
   * Example: { "2026-06-01": { ist: 480, soll: 480, count: 2 } }
   */
  days: Record<string, DailyStats>;
}

export interface TargetAndActualMinutesByDateRangeResponse {
  /** In-band status code (0 = OK) */
  code: number;
  /** Server time as epoch milliseconds */
  time: number;
  /** Array of daily target/totals grouped by employee */
  info: EmployeeDailyTargetAndActualMinutes[];
}

// ==========================================
// getPresenceAbsenceOverview
// ==========================================

export interface PresenceAbsenceOverviewRequest {
  /** 
   * Restrict the overview to this specific employee. 
   * Omit to get the set of employees determined by the key owner's supervisor scope.
   */
  email?: string;
}

/** An absence or public-holiday entry within an EmployeeOverview.list. */
export interface OverviewAbsence {
  /** Indicates whether the absence is due to a public holiday */
  publicholiday: boolean;
  /** The name or description of the absence type (e.g., "Vacation") */
  description: string;
  /** An optional comment provided for the absence, or null if no comment exists */
  comment: string | null;
  /** Duration in days (e.g. 0.5, 1.0) */
  length: number;
  /** Approval status (visible absences only), e.g. APPROVED. */
  status?: string;
  /** Deputy account, or "none" (visible absences only). */
  deputy?: string;
  /** Deputy full name (visible absences only). */
  deputyName?: string;
  /** Indicates whether the absence covers only half of the working day (visible absences only) */
  halfDay?: boolean;
  /** Absence start (YYYY-MM-DD, visible absences only). */
  firstDay?: string;
  /** Absence start, localized. */
  firstDayPrint: string;
  /** Absence end (YYYY-MM-DD, visible absences only). */
  lastDay?: string;
  /** Absence end, localized */
  lastDayPrint: string;
}

export interface EmployeeOverview {
  /** Employee full name */
  employee: string;
  /** Employee external id */
  uuid: string;
  /** Personnel / member code */
  membercode: string;
  /** Main department name */
  department: string;
  /** Presence color: green (present), blue (absence/leave), yellow (public holiday / non-working day), orange/teal/indigo (official-absence types), red (not present). */
  status: string; 
  /** Start of the current booking (localized), or null. */
  currentStart: string | null;
  /** The project the employee is currently working on, or null. */
  currentProject: string | null;
  /** The specific service or task the employee is currently booking time against, or null. */
  currentService: string | null;
  /** Current-day absences, keyed by a running index ("1", "2", …); empty object when present. */
  list: Record<string, OverviewAbsence>;
  /** Catch-all for any additional dynamic properties returned by the API that are not explicitly defined in this schema. */
  [key: string]: any;
}

export interface PresenceAbsenceOverviewResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds */
  time: number;
  /** 
   * A list of presence/absence overviews for the requested employees.
   * If an email was provided in the request, this array will contain only that employee.
   * Otherwise, it contains the set of employees determined by the key owner's supervisor scope.
   */
  info: EmployeeOverview[];
}

// ==========================================
// getPresenceAbsenceOverviewByDate
// ==========================================

export interface PresenceAbsenceOverviewByDateRequest {
  /** Restrict the results to this specific employee. Omit to get all time-tracked employees of the company (company key). */
  email?: string;
  /** Day YYYY-MM-DD. Defaults to today. A malformed date is rejected with 403 body 4. */
  day?: string;
}

export interface SingleDayAbsence {
  /** Indicates whether the absence is due to a public holiday */
  publicholiday: boolean;
  /** The name or description of the absence type */
  description: string;
  /** An optional text comment provided for the absence, or null if no comment exists */
  comment: string | null;
  /** Duration in days (e.g. 0.5, 1.0) */
  length: number;
}

export interface EmployeeSingleDayOverview {
  /** Employee full name */
  employee: string;
  /** Personnel / member code */
  membercode: string;
  /** True if the employee is present on this day, false otherwise */
  present: boolean;
  /** Absences for the day, keyed by a running index ("1", "2", …). Will be an empty object {} when the employee is present. */
  list: Record<string, SingleDayAbsence>; 
}

export interface PresenceAbsenceOverviewByDateResponse {
  /** In-band status code (0 = OK). */
  code: number;
  /** Server time as epoch milliseconds */
  time: number;
  /** A list of presence/absence overviews for the requested employees. */
  info: EmployeeSingleDayOverview[];
}

// ==========================================
// recordTimeBooking
// ==========================================

export type BookingAction = "come" | "go" | "stop";

export interface RecordTimeBookingRequest {
  /** Free-text device label stored with the booking. Defaults to API. */
  device?: string;
  /** An optional comment stored with the time booking. */
  comment?: string;
  /** External project id (for a project-based come). */
  project?: string;
  /** External service id (for a project-based come). */
  service?: string;
}

// ==========================================
// getEmployeeTimeAccount
// ==========================================

export interface TimeAccountEntry {
  /** Day date (YYYY-MM-DD). Represents the logical day this entry belongs to. */
  date: string;
  /** Start date of the booking or day row (YYYY-MM-DD). */
  startDate: string;
  /** HH:mm:ss. Synthetic day rows use 23:59:59. */
  startTime: string;
  /** End date of the booking (YYYY-MM-DD), or null if the booking is currently running or a synthetic row. */
  endDate: string | null;
  /** End time of the booking (HH:mm:ss), or null if the booking is currently running or a synthetic row. */
  endTime: string | null;
  /** Worked minutes for the row */
  ist: number;
  /** Pause minutes */
  pause: number;
  /** Day target minutes */
  soll: number;
  /** Working-time type, e.g. WEEKLY/MONTHLY/HOURLY */
  sollType: string;
  /** Extra or bonus minutes applied to this booking (e.g., night shifts or weekend multipliers). */ 
  surchargeMinutes: number;
  /** Holiday/absence label for the day */
  holidayType: string | null;
  /** Optional text note or explanation attached to the entry. */
  comment: string | null;
  /** The external identifier (UUID) of the employee this entry belongs to. */
  employeeUUID: string;
  /** The display name of the employee this entry belongs to. */
  employeeName: string;
  /** 1 = running booking, 0 otherwise */
  isDummy: number;
  /** Entry status (real bookings), e.g. ACCEPTED/REQUESTED */
  status?: string;
  /** Entry external id (real bookings only) */
  uuid?: string;
  /** Catch-all for any additional dynamic properties returned by the API that are not explicitly defined in this schema. */
  [key: string]: any;
}

export interface TrafficLightStatus {
  /** Indicates whether the traffic-light status feature is enabled and active for this account. */
  active: boolean;
  /** The traffic-light color representing the general time balance status. Appears only when active is true */
  color?: string;
  /** The traffic-light color specifically representing the overtime balance status. Appears only when active is true */
  colorOvertime?: string;
}

export interface EmployeeTimeAccountToday {
  /** The actual worked minutes recorded for today so far. */
  ist: number;
  /** The target (expected) working minutes for today. */
  soll: number;
}

export interface EmployeeTimeAccountResponse {
  /** Employee external id (UUID) */
  employee: string;
  /** The year this time account summary belongs to. */
  year: number;
  /** The month this summary belongs to, 0-based (0 = January … 11 = December). */
  month: number;
  /** Employee has the time-tracking module */
  hasTime: boolean;
  /** Employee has the project-management module */
  hasProject: boolean;
  /** Start of the currently running booking, or null if not clocked in */
  current: string | null;
  
  /** Carry-over balance from the previous month */
  lastMonth: number;
  /** Target minutes for the month */
  soll: number;
  /** Actual minutes for the month */
  ist: number;
  /** Surcharge minutes */
  surcharge: number;
  /** Net balance for the month */
  saldo: number;
  /** Raw balance before unpaid/auto-overtime adjustments */
  saldo2: number;
  /** Days on work in the month */
  onWork: number;
  /** Days out of work in the month (may be fractional) */
  outOfWork: number;
  /** Worked minutes that fell on weekends */
  istOnWeekend: number;
  
  /** Whether the summary is read-only (historical/locked) */
  isReadOnly: boolean;

  /** Transfer payoff → time account */
  PAYOFF_TIMEACCOUNT: number;
  /** Transfer time account → payoff */
  TIMEACCOUNT_PAYOFF: number;
  /** Transfer overtime account → time account */
  OVERTIMEACCOUNT_TIMEACCOUNT: number;
  /** Transfer time account → overtime account */
  TIMEACCOUNT_OVERTIMEACCOUNT: number;
  /** Transfer overtime account → payoff */
  OVERTIMEACCOUNT_PAYOFF: number;
  /** Transfer payoff → overtime account */
  PAYOFF_OVERTIMEACCOUNT: number;
  
  /** Unpaid overtime minutes deducted from the balance */
  unpaidOvertime: number;
  /** Overtime automatically moved to the overtime account */
  autoOvertime: number;
  /** Remaining overtime-account minutes for this month */
  overtimeAccountMonth: number;
  /** Total remaining overtime-account minutes */
  overtimeAccount: number;
  
  /** Today's target/actual minutes for the current month; null otherwise */
  today: EmployeeTimeAccountToday | null;
  /** Traffic-light status. color/colorOvertime appear only when active is true. */
  traffic: TrafficLightStatus;
  
  /** True when no stored monthly summary exists (figures are then 0) */
  inactive: boolean;
  /** Date the employee's time tracking starts (YYYY-MM-DD) */
  start: string | null;
  /** Employee's date of separation (YYYY-MM-DD), or null */
  end: string | null;
  
  /** The month's day/booking rows. Heterogeneous — real bookings, the running booking, synthetic pause rows and zero/holiday day rows have overlapping but not identical keys.*/
  list: TimeAccountEntry[];

  /** Catch-all for any additional dynamic properties returned by the API that are not explicitly defined in this schema. */
  [key: string]: any;
}

// ==========================================
// getDepartmentTimeAccounts
// ==========================================

export type DepartmentTimeAccountsResponse = Record<string, EmployeeTimeAccountResponse>;

// ==========================================
// getDepartmentTimeSummary
// ==========================================


export interface DepartmentTimeSummary {
  /** The employee's external identifier (UUID). */
  employee: string;
  /** The year this time account summary belongs to. */
  year: number;
  /** The month this summary belongs to, 0-based (0 = January … 11 = December). */
  month: number;
  /** Indicates whether the employee has the time-tracking module. */
  hasTime: boolean;
  /** Indicates whether the employee has the project-management module. */
  hasProject: boolean;
  /** The start time of the currently running booking, or null if the employee is not currently clocked in. */
  current: string | null;

  /** Carry-over minute balance from the previous month. */
  lastMonth: number;
  /** Target (expected) working minutes for the month. */
  soll: number;
  /** Actual worked minutes for the month. */
  ist: number;
  /** Surcharge (bonus/extra) minutes accrued during the month. */
  surcharge: number;
  /** Net time balance for the month. */
  saldo: number;
  /** Raw time balance before unpaid and auto-overtime adjustments are applied. */
  saldo2: number;
  /** Number of days the employee was actively on work during the month. */
  onWork: number;
  /** Number of days out of work (e.g., absences, holidays) in the month. May be fractional. */
  outOfWork: number;
  /** Number of worked minutes that fell on weekends. */
  istOnWeekend: number;

  /** Whether the monthly summary is read-only (historical or locked). */
  isReadOnly: boolean;

  /** Minutes transferred from payoff to the time account. */
  PAYOFF_TIMEACCOUNT: number;
  /** Minutes transferred from the time account to payoff. */
  TIMEACCOUNT_PAYOFF: number;
  /** Minutes transferred from the overtime account to the time account. */
  OVERTIMEACCOUNT_TIMEACCOUNT: number;
  /** Minutes transferred from the time account to the overtime account. */
  TIMEACCOUNT_OVERTIMEACCOUNT: number;
  /** Minutes transferred from the overtime account to payoff. */
  OVERTIMEACCOUNT_PAYOFF: number;
  /** Minutes transferred from payoff to the overtime account. */
  PAYOFF_OVERTIMEACCOUNT: number;
  
  /** Unpaid overtime minutes that were deducted from the balance. */
  unpaidOvertime: number;
  /** Overtime minutes automatically moved to the overtime account. */
  autoOvertime: number;
  /** Remaining overtime-account minutes for this specific month. */
  overtimeAccountMonth: number;
  /** Total remaining overtime-account minutes. */
  overtimeAccount: number;

  /** Today's target/actual minutes for the current month; null otherwise. */
  today: EmployeeTimeAccountToday | null;
  /** Traffic-light status. color/colorOvertime appear only when active is true. */
  trafficLight: TrafficLightStatus;

  /** The employee's full name. */
  name: string;
  /** Employee external id (same value as `employee`). */
  uuid: string;
  /** Minutes booked as official-absence type 1. Present only when the feature is enabled. */
  officialAbsence?: number;
  /** Minutes booked as official-absence type 2. Present only when the feature is enabled. */
  officialAbsence2?: number;
  /** Minutes booked as official-absence type 3. Present only when the feature is enabled. */
  officialAbsence3?: number;

  /** Catch-all for any additional dynamic properties returned by the API that are not explicitly defined in this schema. */
  [key: string]: any;
}