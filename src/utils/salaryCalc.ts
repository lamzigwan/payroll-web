import type { SalaryRow, TotalsSummary } from "@/api/payroll/model";

const toNum = (val: string | number | undefined): number => {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const cleaned = String(val).replace(/[,￥¥元\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export const fmtMoney = (n: number): string => round2(n).toFixed(2);

export const fmtDisplayMoney = (val: string | number): string => {
  const n = toNum(val);
  if (Math.abs(n) < 0.0001) return "-";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const recalcRow = (r: SalaryRow): SalaryRow => {
  const j = toNum(r.baseSalary);
  const k = toNum(r.postSalary);
  const l = round2(j + k);

  const m = toNum(r.performancePay);
  const n = toNum(r.commissionPay);
  const o = toNum(r.expectedDays);
  const p = toNum(r.absenceDays);
  const q = o !== 0 && p !== 0 ? round2((l / o) * p) : 0;

  const colR = toNum(r.birthdayCash);
  const colS = toNum(r.festivalCash);
  const colT = toNum(r.cashBonus);
  const colU = toNum(r.otherBonus);
  const colV = toNum(r.fixedAllowance);
  const colW = toNum(r.highTempAllowance);
  const colX = toNum(r.mealAllowance);
  const colY = toNum(r.overtimeAllowance);
  const colZ = toNum(r.otherAllowance);
  const colAA = toNum(r.expressDeduct);
  const colAB = toNum(r.otherDeduct);

  const ac = round2(
    l + m + n - q + colR + colS + colT + colU + colV + colW + colX + colY + colZ - colAA - colAB,
  );

  const ad = toNum(r.socialPersonal);
  const ae = toNum(r.socialBackpay);
  const af = toNum(r.housingPersonal);
  const ag = toNum(r.taxPersonal);

  const ah = round2(ac + ad + ae + af + ag);
  const ai = round2(-(colR + colS + colT));
  const aj = round2(ah + ai);

  r.standardTotal = fmtMoney(l);
  r.attendanceDeduct = fmtMoney(q);
  r.grossPay = fmtMoney(ac);
  r.netPay = fmtMoney(ah);
  r.cashPaid = fmtMoney(ai);
  r.actualTransfer = fmtMoney(aj);
  return r;
};

export const recalcTotals = (rows: SalaryRow[]): TotalsSummary => {
  let standardTotal = 0;
  let performancePay = 0;
  let commissionPay = 0;
  let attendanceDeduct = 0;
  let cashTotal = 0;
  let mealAllowance = 0;
  let expressDeduct = 0;
  let grossPay = 0;
  let socialPersonal = 0;
  let socialBackpay = 0;
  let housingPersonal = 0;
  let taxPersonal = 0;
  let netPay = 0;
  let cashPaid = 0;
  let actualTransfer = 0;
  let commentCount = 0;

  for (const r of rows) {
    standardTotal += toNum(r.standardTotal);
    performancePay += toNum(r.performancePay);
    commissionPay += toNum(r.commissionPay);
    attendanceDeduct += toNum(r.attendanceDeduct);
    cashTotal += toNum(r.birthdayCash) + toNum(r.festivalCash) + toNum(r.cashBonus);
    mealAllowance += toNum(r.mealAllowance);
    expressDeduct += toNum(r.expressDeduct);
    grossPay += toNum(r.grossPay);
    socialPersonal += toNum(r.socialPersonal);
    socialBackpay += toNum(r.socialBackpay);
    housingPersonal += toNum(r.housingPersonal);
    taxPersonal += toNum(r.taxPersonal);
    netPay += toNum(r.netPay);
    cashPaid += toNum(r.cashPaid);
    actualTransfer += toNum(r.actualTransfer);
    if (r.comments) {
      for (const v of Object.values(r.comments)) {
        if (v && v.trim()) commentCount++;
      }
    }
  }

  return {
    headcount: rows.length,
    commentCount,
    standardTotal: fmtMoney(standardTotal),
    performancePay: fmtMoney(performancePay),
    commissionPay: fmtMoney(commissionPay),
    attendanceDeduct: fmtMoney(attendanceDeduct),
    cashTotal: fmtMoney(cashTotal),
    mealAllowance: fmtMoney(mealAllowance),
    expressDeduct: fmtMoney(expressDeduct),
    grossPay: fmtMoney(grossPay),
    socialPersonal: fmtMoney(socialPersonal),
    socialBackpay: fmtMoney(socialBackpay),
    housingPersonal: fmtMoney(housingPersonal),
    taxPersonal: fmtMoney(taxPersonal),
    netPay: fmtMoney(netPay),
    cashPaid: fmtMoney(cashPaid),
    actualTransfer: fmtMoney(actualTransfer),
  };
};
