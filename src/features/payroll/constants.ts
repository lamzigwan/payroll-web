import type { SalaryRow, SubtableSlotKey } from "@/api/payroll/model";

export type OptionalSlotKey = Exclude<SubtableSlotKey, "attendance">;

export interface SlotItem {
  key: OptionalSlotKey;
  title: string;
  commentEnabled?: boolean;
}

export interface PreviewColumn {
  field: keyof SalaryRow;
  col: string;
  label: string;
  isDays?: boolean;
}

export const CORE_SLOTS: SlotItem[] = [
  { key: "performance", title: "绩效表", commentEnabled: true },
  { key: "commission", title: "提成表", commentEnabled: true },
  { key: "cash", title: "现金发放表", commentEnabled: true },
  { key: "lunch", title: "餐补表" },
  { key: "express", title: "快递费扣除表" },
];

export const DEDUCTION_SLOTS: SlotItem[] = [
  { key: "social", title: "社保表" },
  { key: "housing", title: "公积金表" },
  { key: "tax", title: "个税表" },
  { key: "other", title: "其他奖补/扣款表", commentEnabled: true },
];

export const PREVIEW_COLUMNS: PreviewColumn[] = [
  { field: "standardTotal", col: "L", label: "标准工资" },
  { field: "performancePay", col: "M", label: "绩效工资" },
  { field: "commissionPay", col: "N", label: "提成工资" },
  { field: "absenceDays", col: "P", label: "缺勤天数", isDays: true },
  { field: "attendanceDeduct", col: "Q", label: "考勤应扣" },
  { field: "birthdayCash", col: "R", label: "生日现金" },
  { field: "festivalCash", col: "S", label: "节日现金" },
  { field: "cashBonus", col: "T", label: "现金奖金" },
  { field: "mealAllowance", col: "X", label: "餐补" },
  { field: "expressDeduct", col: "AA", label: "快递扣除" },
  { field: "socialPersonal", col: "AD", label: "个人社保" },
  { field: "housingPersonal", col: "AF", label: "个人公积金" },
  { field: "taxPersonal", col: "AG", label: "代扣个税" },
];
