export interface SalaryRow {
  seq: number;
  name: string;
  idCard: string;
  phone: string;
  contractCompany: string;
  deptLevel1: string;
  deptLevel2: string;
  costDept: string;
  position: string;
  baseSalary: string;
  postSalary: string;
  standardTotal: string;
  performancePay: string;
  commissionPay: string;
  expectedDays: string;
  absenceDays: string;
  attendanceDeduct: string;
  birthdayCash: string;
  festivalCash: string;
  cashBonus: string;
  otherBonus: string;
  fixedAllowance: string;
  highTempAllowance: string;
  mealAllowance: string;
  overtimeAllowance: string;
  otherAllowance: string;
  expressDeduct: string;
  otherDeduct: string;
  grossPay: string;
  socialPersonal: string;
  socialBackpay: string;
  housingPersonal: string;
  taxPersonal: string;
  netPay: string;
  cashPaid: string;
  actualTransfer: string;
  email: string;
  comments?: Record<string, string>;
}

export interface TotalsSummary {
  headcount: number;
  commentCount: number;
  standardTotal: string;
  performancePay: string;
  commissionPay: string;
  attendanceDeduct: string;
  cashTotal: string;
  mealAllowance: string;
  expressDeduct: string;
  grossPay: string;
  socialPersonal: string;
  socialBackpay: string;
  housingPersonal: string;
  taxPersonal: string;
  netPay: string;
  cashPaid: string;
  actualTransfer: string;
}

export interface FileSummary {
  slot: string;
  label: string;
  fileName: string;
  fileSize?: number;
  sha256?: string;
  sheetName: string;
  headerRow?: number;
  columnMapping?: Record<string, string>;
  matchedCount: number;
  commentCount: number;
  skippedCount: number;
}

export interface ParseWarning {
  slot: string;
  fileName: string;
  row?: number;
  employee?: string;
  rawValue?: string;
  level: "warning" | "error" | "info";
  message: string;
}

export interface CellTrace {
  col: string;
  label: string;
  sourceFile: string;
  sheetName: string;
  row: number;
  rawValue: string;
  amount: string;
  comment?: string;
  op: "set" | "add";
}

export interface CalculateResponse {
  runId?: number;
  version?: number;
  monthLabel: string;
  sheetName: string;
  payDateHeader: string;
  rows: SalaryRow[];
  totals: TotalsSummary;
  fileSummaries: FileSummary[];
  warnings: ParseWarning[];
}

export interface RunListItem {
  id: number;
  monthLabel: string;
  sheetName: string;
  version: number;
  status: "success" | "failed";
  errorMessage?: string;
  operatorName: string;
  clientIp?: string;
  durationMs: number;
  headcount: number;
  commentCount: number;
  warningCount: number;
  fileCount: number;
  grossPay: string;
  netPay: string;
  actualTransfer: string;
  createdAt: string;
}

export interface RunDetail extends RunListItem {
  payDateHeader: string;
  totals: TotalsSummary;
  fileSummaries: FileSummary[];
  warnings: ParseWarning[];
  traces: Record<string, CellTrace[]>;
}

export interface ExportRequest {
  sheetName: string;
  payDateHeader: string;
  commentAuthor?: string;
  rows: SalaryRow[];
}

export type SubtableSlotKey =
  | "performance"
  | "commission"
  | "attendance"
  | "cash"
  | "lunch"
  | "express"
  | "social"
  | "housing"
  | "tax"
  | "other";
