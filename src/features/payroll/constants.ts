import type { SalaryRow, SubtableSlotKey } from "@/api/payroll/model";

export type OptionalSlotKey = Exclude<SubtableSlotKey, "attendance">;

export interface SlotItem {
  key: OptionalSlotKey;
  title: string;
  desc: string;
  commentEnabled?: boolean;
}

export interface PreviewColumn {
  field: keyof SalaryRow;
  col: string;
  label: string;
  isDays?: boolean;
}

export const CORE_SLOTS: SlotItem[] = [
  { key: "performance", title: "绩效表", desc: "写入绩效工资，末列自动加批注", commentEnabled: true },
  { key: "commission", title: "提成表", desc: "同人多行自动累加并合并批注", commentEnabled: true },
  { key: "cash", title: "现金发放表", desc: "生日 / 节日 / 现金奖金与批注", commentEnabled: true },
  { key: "lunch", title: "餐补表", desc: "匹配当月餐补金额" },
  { key: "express", title: "快递费扣除表", desc: "自付快递费自动计入扣除" },
];

export const DEDUCTION_SLOTS: SlotItem[] = [
  { key: "social", title: "社保表", desc: "个人社保 / 补缴自动按负扣除" },
  { key: "housing", title: "公积金表", desc: "个人公积金自动按负扣除" },
  { key: "tax", title: "个税表", desc: "代扣个税自动按负扣除" },
  { key: "other", title: "其他奖补/扣款（可选）", desc: "其他奖金、加班补贴、其他扣款", commentEnabled: true },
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
