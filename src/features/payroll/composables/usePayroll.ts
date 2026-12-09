import { computed, reactive, ref, shallowRef } from "vue";
import { ElMessage } from "element-plus";
import {
  calculatePayroll,
  downloadTemplateFile,
  exportPayroll,
  exportRunById,
} from "@/api/payroll";
import type { CalculateResponse } from "@/api/payroll/model";
import { UnauthorizedError } from "@/utils/http";
import type { OptionalSlotKey } from "../constants";

const MAX_SINGLE_FILE_BYTES = 3 * 1024 * 1024;
const MAX_TOTAL_BYTES = 4.2 * 1024 * 1024;

const showError = (err: unknown, fallback: string) => {
  if (err instanceof UnauthorizedError) return;
  ElMessage.error(err instanceof Error ? err.message : fallback);
};

export function usePayroll() {
  const attendanceFile = ref<File | null>(null);
  const monthLabel = ref("");

  const slotFiles = reactive<Record<OptionalSlotKey, File | null>>({
    performance: null,
    commission: null,
    cash: null,
    lunch: null,
    express: null,
    social: null,
    housing: null,
    tax: null,
    other: null,
  });

  const calculating = ref(false);
  const exporting = ref(false);
  const result = shallowRef<CalculateResponse | null>(null);
  const showUploadPanel = ref(true);

  const uploadedOptionalCount = computed(
    () => Object.values(slotFiles).filter((file) => file !== null).length,
  );

  const setSlotFile = (key: OptionalSlotKey, file: File | null) => {
    if (file && file.size > MAX_SINGLE_FILE_BYTES) {
      ElMessage.warning(`文件「${file.name}」超过 3MB 上限，请精简后再上传`);
      return;
    }
    slotFiles[key] = file;
  };

  const setAttendanceFile = (file: File | null) => {
    if (file && file.size > MAX_SINGLE_FILE_BYTES) {
      ElMessage.warning(`文件「${file.name}」超过 3MB 上限，请精简后再上传`);
      return;
    }
    attendanceFile.value = file;
  };

  const clearAll = () => {
    attendanceFile.value = null;
    for (const key of Object.keys(slotFiles) as OptionalSlotKey[]) {
      slotFiles[key] = null;
    }
    result.value = null;
    showUploadPanel.value = true;
  };

  const downloadTemplate = async (kind: string) => {
    try {
      await downloadTemplateFile(kind);
    } catch (err) {
      showError(err, "下载模板失败");
    }
  };

  const runCalculate = async () => {
    if (!attendanceFile.value) {
      ElMessage.warning("请先上传考勤表");
      return;
    }

    let totalSize = attendanceFile.value.size;
    for (const file of Object.values(slotFiles)) {
      if (file) totalSize += file.size;
    }
    if (totalSize > MAX_TOTAL_BYTES) {
      ElMessage.warning("本次上传文件总大小超过 4.2MB，请删除表格内嵌截图后再试");
      return;
    }

    calculating.value = true;
    try {
      const formData = new FormData();
      formData.append("attendance", attendanceFile.value);
      if (monthLabel.value.trim()) formData.append("monthLabel", monthLabel.value.trim());

      for (const [slot, file] of Object.entries(slotFiles)) {
        if (file) {
          formData.append(slot, file);
        }
      }

      const res = await calculatePayroll(formData);
      result.value = res;
      showUploadPanel.value = false;
      ElMessage.success(`已生成 ${res.sheetName}，共 ${res.rows.length} 人`);
    } catch (err) {
      showError(err, "核算失败");
    } finally {
      calculating.value = false;
    }
  };

  const handleExport = async () => {
    if (!result.value || result.value.rows.length === 0) return;

    exporting.value = true;
    try {
      if (result.value.runId) {
        await exportRunById(result.value.runId);
      } else {
        await exportPayroll({
          sheetName: result.value.sheetName,
          payDateHeader: result.value.payDateHeader,
          rows: result.value.rows,
        });
      }
      ElMessage.success("工资表已开始下载");
    } catch (err) {
      showError(err, "导出失败");
    } finally {
      exporting.value = false;
    }
  };

  return {
    attendanceFile,
    monthLabel,
    slotFiles,
    calculating,
    exporting,
    result,
    showUploadPanel,
    uploadedOptionalCount,
    setAttendanceFile,
    setSlotFile,
    clearAll,
    downloadTemplate,
    runCalculate,
    handleExport,
  };
}
