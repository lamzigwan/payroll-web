import { http } from "@/utils/http";
import type { CalculateResponse, ExportRequest, RunDetail, RunListItem } from "./model";

const triggerDownload = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const calculatePayroll = (formData: FormData) =>
  http.postForm<CalculateResponse>("/api/payroll/calculate", formData);

export const exportPayroll = async (payload: ExportRequest) => {
  const { blob, fileName } = await http.postBlob("/api/payroll/export", payload, "工资表.xlsx");
  triggerDownload(blob, fileName);
};

export const downloadTemplateFile = async (kind: string) => {
  const { blob, fileName } = await http.getBlob(
    `/api/payroll/templates/${encodeURIComponent(kind)}`,
    `模板_${kind}.xlsx`,
  );
  triggerDownload(blob, fileName);
};

export const listRuns = (month?: string) => {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  return http.get<RunListItem[]>(`/api/payroll/runs${query}`);
};

export const getRunDetail = (id: number) => http.get<RunDetail>(`/api/payroll/runs/${id}`);

export const exportRunById = async (id: number) => {
  const { blob, fileName } = await http.getBlob(
    `/api/payroll/runs/${id}/export`,
    `工资表_${id}.xlsx`,
  );
  triggerDownload(blob, fileName);
};
