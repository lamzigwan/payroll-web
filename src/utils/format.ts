const moneyFormatter = new Intl.NumberFormat("zh-CN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const toNum = (val: string | number | undefined): number => {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
};

export const fmtCellMoney = (val: string | number | undefined): string => {
  const n = toNum(val);
  if (Math.abs(n) < 0.0001) return "-";
  return moneyFormatter.format(n);
};

export const fmtTotalMoney = (val: string | number | undefined): string => {
  return moneyFormatter.format(toNum(val));
};
