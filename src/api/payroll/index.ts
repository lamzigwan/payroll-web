import { http } from "@/utils/http";
import type { CalculateResponse, ExportRequest } from "./model";

export const calculatePayroll = (formData: FormData) =>
  http.postForm<CalculateResponse>("/api/payroll/calculate", formData);

export const exportPayroll = async (payload: ExportRequest) => {
  const { blob, fileName } = await http.postBlob("/api/payroll/export", payload);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getTemplateUrl = (kind: string) => `/api/payroll/templates/${encodeURIComponent(kind)}`;
