import { computed, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { calculatePayroll, exportPayroll, getTemplateUrl } from "@/api/payroll";
import type { CalculateResponse } from "@/api/payroll/model";
import type { OptionalSlotKey } from "../constants";

export function usePayroll() {
  const attendanceFile = ref<File | null>(null);
  const monthLabel = ref("");
  const payDateHeader = ref("");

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
  const result = ref<CalculateResponse | null>(null);
  const showUploadPanel = ref(true);

  const uploadedOptionalCount = computed(
    () => Object.values(slotFiles).filter((file) => file !== null).length,
  );

  const setSlotFile = (key: OptionalSlotKey, file: File | null) => {
    slotFiles[key] = file;
  };

  const clearAll = () => {
    attendanceFile.value = null;
    for (const key of Object.keys(slotFiles) as OptionalSlotKey[]) {
      slotFiles[key] = null;
    }
    result.value = null;
    showUploadPanel.value = true;
  };

  const downloadTemplate = (kind: string) => {
    window.open(getTemplateUrl(kind), "_blank");
  };

  const runCalculate = async () => {
    if (!attendanceFile.value) {
      ElMessage.warning("请先上传考勤表（含员工花名册与底薪）");
      return;
    }

    calculating.value = true;
    try {
      const formData = new FormData();
      formData.append("attendance", attendanceFile.value);
      if (monthLabel.value.trim()) formData.append("monthLabel", monthLabel.value.trim());
      if (payDateHeader.value.trim()) formData.append("payDateHeader", payDateHeader.value.trim());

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
      ElMessage.error(err instanceof Error ? err.message : "核算失败");
    } finally {
      calculating.value = false;
    }
  };

  const handleExport = async () => {
    if (!result.value || result.value.rows.length === 0) return;

    exporting.value = true;
    try {
      await exportPayroll({
        monthLabel: result.value.monthLabel,
        sheetName: result.value.sheetName,
        payDateHeader: result.value.payDateHeader,
        rows: result.value.rows,
      });
      ElMessage.success("工资表已开始下载");
    } catch (err) {
      ElMessage.error(err instanceof Error ? err.message : "导出失败");
    } finally {
      exporting.value = false;
    }
  };

  return {
    attendanceFile,
    monthLabel,
    payDateHeader,
    slotFiles,
    calculating,
    exporting,
    result,
    showUploadPanel,
    uploadedOptionalCount,
    setSlotFile,
    clearAll,
    downloadTemplate,
    runCalculate,
    handleExport,
  };
}
