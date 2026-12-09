const toNum = (val: string | number | undefined): number => {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const cleaned = String(val).replace(/[,￥¥元\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
};

export const fmtDisplayMoney = (val: string | number): string => {
  const n = toNum(val);
  if (Math.abs(n) < 0.0001) return "-";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
