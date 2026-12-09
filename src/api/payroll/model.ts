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
  sheetName: string;
  matchedCount: number;
  commentCount: number;
  skippedCount: number;
}

export interface ParseWarning {
  slot: string;
  fileName: string;
  row?: number;
  employee?: string;
  level: "warning" | "error" | "info";
  message: string;
}

export interface CalculateResponse {
  monthLabel: string;
  sheetName: string;
  payDateHeader: string;
  baseMode: "new_month" | "keep_existing";
  rows: SalaryRow[];
  totals: TotalsSummary;
  fileSummaries: FileSummary[];
  warnings: ParseWarning[];
}

export interface ExportRequest {
  monthLabel: string;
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

export interface SubtableSlotMeta {
  key: SubtableSlotKey;
  title: string;
  targetCols: string;
  group: "core" | "deduction";
  supportsComment: boolean;
  hint: string;
}
