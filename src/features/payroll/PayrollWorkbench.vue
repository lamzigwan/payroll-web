<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import {
  Download,
  Upload,
  Document,
  Delete,
  Warning,
  EditPen,
  Search,
  RefreshRight,
  ChatDotSquare,
} from "@element-plus/icons-vue";
import { calculatePayroll, exportPayroll, getTemplateUrl } from "@/api/payroll";
import type {
  CalculateResponse,
  SalaryRow,
  SubtableSlotKey,
  SubtableSlotMeta,
} from "@/api/payroll/model";
import { fmtDisplayMoney, recalcRow, recalcTotals } from "@/utils/salaryCalc";

const coreSlots: SubtableSlotMeta[] = [
  {
    key: "performance",
    title: "绩效表",
    targetCols: "M 绩效工资",
    group: "core",
    supportsComment: true,
    hint: "列：姓名 | 绩效工资 | 批注（最后一列有值自动加批注）",
  },
  {
    key: "commission",
    title: "提成表",
    targetCols: "N 提成工资",
    group: "core",
    supportsComment: true,
    hint: "列：姓名 | 提成工资 | 批注（同人多行自动累加并合并批注）",
  },
  {
    key: "attendance",
    title: "考勤表",
    targetCols: "O/P 缺勤天数",
    group: "core",
    supportsComment: true,
    hint: "列：姓名 | 应出勤天数 | 请假/缺勤天数 | 加班补贴 | 批注",
  },
  {
    key: "cash",
    title: "现金发放表",
    targetCols: "R/S/T 现金福利奖金",
    group: "core",
    supportsComment: true,
    hint: "列：姓名 | 发放类型(生日/节日/现金奖金) | 金额 | 批注",
  },
  {
    key: "lunch",
    title: "餐补表",
    targetCols: "X 餐补",
    group: "core",
    supportsComment: false,
    hint: "列：姓名 | 餐补（也兼容直接上传午餐核算表）",
  },
  {
    key: "express",
    title: "快递费扣除表",
    targetCols: "AA 自付快递费",
    group: "core",
    supportsComment: false,
    hint: "列：姓名 | 自付快递费（按正数填写，应付工资自动扣除）",
  },
];

const deductionSlots: SubtableSlotMeta[] = [
  {
    key: "social",
    title: "社保表",
    targetCols: "AD/AE 个人社保",
    group: "deduction",
    supportsComment: false,
    hint: "列：姓名 | 个人社保 | 个人补缴社保（正数自动转负扣除）",
  },
  {
    key: "housing",
    title: "公积金表",
    targetCols: "AF 个人公积金",
    group: "deduction",
    supportsComment: false,
    hint: "列：姓名 | 个人公积金（正数自动转负扣除）",
  },
  {
    key: "tax",
    title: "个税表",
    targetCols: "AG 代扣个税",
    group: "deduction",
    supportsComment: false,
    hint: "列：姓名 | 个税（正数自动转负扣除）",
  },
  {
    key: "other",
    title: "其他奖补/扣款表（可选）",
    targetCols: "U/W/Y/Z/AB",
    group: "deduction",
    supportsComment: true,
    hint: "列：姓名 | 项目类型(其他奖金/加班补贴/其他补贴/其他扣款) | 金额 | 批注",
  },
];

// Form state
const baseFile = ref<File | null>(null);
const basePassword = ref("");
const baseMode = ref<"new_month" | "keep_existing">("new_month");
const monthLabel = ref("");
const payDateHeader = ref("");
const commentAuthor = ref("payroll");

const slotFiles = reactive<Record<SubtableSlotKey, File | null>>({
  performance: null,
  commission: null,
  attendance: null,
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
const uploadExpanded = ref(true);
const result = ref<CalculateResponse | null>(null);

// Preview filters
const searchKeyword = ref("");
const onlyWithComments = ref(false);
const showAllCols = ref(false);

// Cell editor dialog
interface EditableFieldSpec {
  field: keyof SalaryRow;
  col: string;
  label: string;
  isDays?: boolean;
  negativeHint?: boolean;
}

const editDialogVisible = ref(false);
const editTarget = ref<{
  row: SalaryRow;
  spec: EditableFieldSpec;
} | null>(null);
const editValue = ref("");
const editComment = ref("");

const uploadedSubCount = computed(
  () => Object.values(slotFiles).filter((f) => f !== null).length,
);

const totals = computed(() => {
  if (!result.value) return null;
  return recalcTotals(result.value.rows);
});

const filteredRows = computed(() => {
  if (!result.value) return [];
  const kw = searchKeyword.value.trim().toLowerCase();
  return result.value.rows.filter((r) => {
    if (onlyWithComments.value) {
      const hasComment =
        r.comments && Object.values(r.comments).some((v) => v && v.trim().length > 0);
      if (!hasComment) return false;
    }
    if (!kw) return true;
    return (
      r.name.toLowerCase().includes(kw) ||
      r.deptLevel1.toLowerCase().includes(kw) ||
      r.deptLevel2.toLowerCase().includes(kw) ||
      r.position.toLowerCase().includes(kw)
    );
  });
});

const handleBaseFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  if (file) {
    baseFile.value = file;
  }
  input.value = "";
};

const handleSlotFileChange = (key: SubtableSlotKey, event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  if (file) {
    slotFiles[key] = file;
  }
  input.value = "";
};

const clearAllFiles = () => {
  baseFile.value = null;
  for (const key of Object.keys(slotFiles) as SubtableSlotKey[]) {
    slotFiles[key] = null;
  }
  result.value = null;
  uploadExpanded.value = true;
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const runCalculate = async () => {
  if (!baseFile.value) {
    ElMessage.warning("请先上传员工底表（或上月工资总表）");
    return;
  }
  calculating.value = true;
  try {
    const fd = new FormData();
    fd.append("base", baseFile.value);
    if (basePassword.value.trim()) fd.append("password", basePassword.value.trim());
    fd.append("baseMode", baseMode.value);
    if (monthLabel.value.trim()) fd.append("monthLabel", monthLabel.value.trim());
    if (payDateHeader.value.trim()) fd.append("payDateHeader", payDateHeader.value.trim());

    for (const [slot, file] of Object.entries(slotFiles)) {
      if (file) {
        fd.append(slot, file);
      }
    }

    const res = await calculatePayroll(fd);
    result.value = res;
    uploadExpanded.value = false;
    ElMessage.success(
      `核算完成：共 ${res.rows.length} 人，含 ${res.totals.commentCount} 条批注`,
    );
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
      commentAuthor: commentAuthor.value.trim() || "payroll",
      rows: result.value.rows,
    });
    ElMessage.success("工资表导出成功（含公式与 Excel 批注）");
  } catch (err) {
    ElMessage.error(err instanceof Error ? err.message : "导出失败");
  } finally {
    exporting.value = false;
  }
};

const openCellEditor = (row: SalaryRow, spec: EditableFieldSpec) => {
  editTarget.value = { row, spec };
  editValue.value = String(row[spec.field] ?? "");
  editComment.value = row.comments?.[spec.col] ?? "";
  editDialogVisible.value = true;
};

const saveCellEdit = () => {
  if (!editTarget.value) return;
  const { row, spec } = editTarget.value;
  const trimmedVal = editValue.value.trim();
  const num = Number(trimmedVal.replace(/[,￥¥元\s]/g, ""));
  if (trimmedVal !== "" && !Number.isFinite(num)) {
    ElMessage.warning("请输入有效数字");
    return;
  }

  let finalStr = "0.00";
  if (spec.isDays) {
    finalStr = trimmedVal === "" ? "0" : String(Math.round(num * 100) / 100);
  } else {
    let v = trimmedVal === "" ? 0 : num;
    if (spec.negativeHint && v > 0) {
      v = -v;
    }
    finalStr = (Math.round(v * 100) / 100).toFixed(2);
  }

  (row as unknown as Record<string, unknown>)[spec.field] = finalStr;

  if (!row.comments) row.comments = {};
  const trimmedComment = editComment.value.trim();
  if (trimmedComment) {
    row.comments[spec.col] = trimmedComment;
  } else {
    delete row.comments[spec.col];
  }

  recalcRow(row);
  editDialogVisible.value = false;
  ElMessage.success(`已更新 ${row.name} 的「${spec.label}」`);
};

const cellComment = (row: SalaryRow, col: string) => row.comments?.[col]?.trim() ?? "";

const downloadTemplate = (kind: string) => {
  window.open(getTemplateUrl(kind), "_blank");
};

const editableColumns: EditableFieldSpec[] = [
  { field: "performancePay", col: "M", label: "绩效工资" },
  { field: "commissionPay", col: "N", label: "提成工资" },
  { field: "absenceDays", col: "P", label: "请假/缺勤天数", isDays: true },
  { field: "birthdayCash", col: "R", label: "生日现金福利" },
  { field: "festivalCash", col: "S", label: "节日现金福利" },
  { field: "cashBonus", col: "T", label: "现金奖金" },
  { field: "otherBonus", col: "U", label: "其他奖金" },
  { field: "fixedAllowance", col: "V", label: "固定补贴" },
  { field: "highTempAllowance", col: "W", label: "高温补贴" },
  { field: "mealAllowance", col: "X", label: "餐补" },
  { field: "overtimeAllowance", col: "Y", label: "加班补贴" },
  { field: "otherAllowance", col: "Z", label: "其他补贴/福利" },
  { field: "expressDeduct", col: "AA", label: "自付快递费" },
  { field: "otherDeduct", col: "AB", label: "其他扣款" },
  { field: "socialPersonal", col: "AD", label: "代扣个人社保", negativeHint: true },
  { field: "socialBackpay", col: "AE", label: "代扣补缴社保", negativeHint: true },
  { field: "housingPersonal", col: "AF", label: "代扣个人公积金", negativeHint: true },
  { field: "taxPersonal", col: "AG", label: "代扣个税", negativeHint: true },
];

const primaryEditableCols = editableColumns.filter((c) =>
  ["M", "N", "P", "R", "S", "T", "X", "AA", "AD", "AF", "AG"].includes(c.col),
);

const visibleEditableCols = computed(() =>
  showAllCols.value ? editableColumns : primaryEditableCols,
);
</script>

<template>
  <div class="workbench">
    <!-- Upload & Config Section -->
    <el-card shadow="never" class="section-card">
      <template #header>
        <div class="card-header">
          <div class="card-title-group">
            <span class="step-badge">1</span>
            <div>
              <h2>上传工资底表与分表</h2>
              <p class="sub">
                上传底表 + 需要参与核算的分表（全部选填）；分表最后一列（或表头为「批注/备注」）有内容会自动写入 Excel 单元格批注
              </p>
            </div>
          </div>
          <div class="header-actions">
            <el-button
              v-if="result"
              text
              type="primary"
              @click="uploadExpanded = !uploadExpanded"
            >
              {{ uploadExpanded ? "收起上传区" : "展开上传区重新核算" }}
            </el-button>
          </div>
        </div>
      </template>

      <div v-show="uploadExpanded" class="upload-body">
        <!-- Base Roster Upload -->
        <div class="base-panel">
          <div class="base-left">
            <div class="slot-top">
              <div class="slot-title">
                <el-tag type="danger" size="small" effect="dark">必填</el-tag>
                <strong>员工底表 / 上月工资总表</strong>
              </div>
              <el-button link type="primary" size="small" @click="downloadTemplate('base')">
                <el-icon><Download /></el-icon>
                <span>下载标准底表模板</span>
              </el-button>
            </div>
            <p class="slot-hint">
              可直接上传你的加密总表（自动读取「X月工资表」的员工花名册、基本/岗位工资、应出勤天数与固定补贴），也可使用标准员工底表模板。
            </p>
            <label class="file-drop" :class="{ filled: !!baseFile }">
              <input
                type="file"
                accept=".xlsx"
                class="hidden-input"
                @change="handleBaseFileChange"
              />
              <template v-if="baseFile">
                <el-icon class="file-icon"><Document /></el-icon>
                <div class="file-meta">
                  <span class="file-name">{{ baseFile.name }}</span>
                  <span class="file-size">{{ formatFileSize(baseFile.size) }}</span>
                </div>
                <el-button
                  link
                  type="danger"
                  @click.prevent="baseFile = null"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
              <template v-else>
                <el-icon class="upload-icon"><Upload /></el-icon>
                <span>点击选择 .xlsx 底表 / 上月工资总表</span>
              </template>
            </label>
          </div>

          <div class="base-right">
            <div class="config-grid">
              <div class="config-item">
                <label>底表打开密码（无密码留空）</label>
                <el-input
                  v-model="basePassword"
                  type="password"
                  show-password
                  placeholder="如加密总表输入打开密码"
                  clearable
                />
              </div>
              <div class="config-item">
                <label>底表读取模式</label>
                <el-radio-group v-model="baseMode" size="small">
                  <el-radio-button value="new_month">新月份核算</el-radio-button>
                  <el-radio-button value="keep_existing">保留底表数值增量更新</el-radio-button>
                </el-radio-group>
                <span class="field-tip">
                  {{
                    baseMode === "new_month"
                      ? "仅继承员工档案与固定工资补贴，其余月度变动项清零由下方分表写入"
                      : "保留底表原有数值与批注，仅覆盖本次上传的分表对应列（适合补传个税等二次核算）"
                  }}
                </span>
              </div>
              <div class="config-item">
                <label>核算月份（可选）</label>
                <el-input v-model="monthLabel" placeholder="例如：2026年11月（留空自动识别）" clearable />
              </div>
              <div class="config-item">
                <label>实际发放列表头（可选）</label>
                <el-input
                  v-model="payDateHeader"
                  placeholder="例如：12月10日实际发放"
                  clearable
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 6 Core Sub-tables -->
        <div class="group-header">
          <h3>6 张核心业务分表</h3>
          <span class="group-sub">全部选填，传了哪几张就合并哪几张；带「支持批注」的表格最后一列有内容会自动生成 Excel 批注</span>
        </div>
        <div class="slots-grid">
          <div
            v-for="slot in coreSlots"
            :key="slot.key"
            class="slot-card"
            :class="{ 'slot-active': !!slotFiles[slot.key] }"
          >
            <div class="slot-top">
              <div class="slot-title">
                <strong>{{ slot.title }}</strong>
                <el-tag size="small" type="info" effect="plain">{{ slot.targetCols }}</el-tag>
                <el-tag v-if="slot.supportsComment" size="small" type="warning" effect="light">
                  支持批注
                </el-tag>
              </div>
              <el-button link type="primary" size="small" @click="downloadTemplate(slot.key)">
                模板
              </el-button>
            </div>
            <p class="slot-hint">{{ slot.hint }}</p>
            <label class="file-picker">
              <input
                type="file"
                accept=".xlsx"
                class="hidden-input"
                @change="(e) => handleSlotFileChange(slot.key, e)"
              />
              <template v-if="slotFiles[slot.key]">
                <el-icon class="file-icon"><Document /></el-icon>
                <span class="picker-name" :title="slotFiles[slot.key]!.name">
                  {{ slotFiles[slot.key]!.name }}
                </span>
                <el-button
                  link
                  type="danger"
                  size="small"
                  @click.prevent="slotFiles[slot.key] = null"
                >
                  移除
                </el-button>
              </template>
              <template v-else>
                <el-icon><Upload /></el-icon>
                <span>选择 .xlsx 文件</span>
              </template>
            </label>
          </div>
        </div>

        <!-- 3 Ready-made Deduction Tables + Optional Other -->
        <div class="group-header">
          <h3>代扣三表（现成数据）与其他补充项</h3>
          <span class="group-sub">社保、公积金、个税无论分表填正数还是负数，系统都会自动按负数扣除</span>
        </div>
        <div class="slots-grid slots-grid-4">
          <div
            v-for="slot in deductionSlots"
            :key="slot.key"
            class="slot-card"
            :class="{ 'slot-active': !!slotFiles[slot.key] }"
          >
            <div class="slot-top">
              <div class="slot-title">
                <strong>{{ slot.title }}</strong>
                <el-tag size="small" type="info" effect="plain">{{ slot.targetCols }}</el-tag>
              </div>
              <el-button link type="primary" size="small" @click="downloadTemplate(slot.key)">
                模板
              </el-button>
            </div>
            <p class="slot-hint">{{ slot.hint }}</p>
            <label class="file-picker">
              <input
                type="file"
                accept=".xlsx"
                class="hidden-input"
                @change="(e) => handleSlotFileChange(slot.key, e)"
              />
              <template v-if="slotFiles[slot.key]">
                <el-icon class="file-icon"><Document /></el-icon>
                <span class="picker-name" :title="slotFiles[slot.key]!.name">
                  {{ slotFiles[slot.key]!.name }}
                </span>
                <el-button
                  link
                  type="danger"
                  size="small"
                  @click.prevent="slotFiles[slot.key] = null"
                >
                  移除
                </el-button>
              </template>
              <template v-else>
                <el-icon><Upload /></el-icon>
                <span>选择 .xlsx 文件</span>
              </template>
            </label>
          </div>
        </div>

        <!-- Submit bar -->
        <div class="action-bar">
          <div class="action-meta">
            <span>已选底表：<strong>{{ baseFile ? baseFile.name : "未选择" }}</strong></span>
            <span class="divider">·</span>
            <span>已选分表：<strong>{{ uploadedSubCount }}</strong> 张</span>
          </div>
          <div class="action-buttons">
            <el-button :disabled="calculating" @click="clearAllFiles">
              <el-icon><RefreshRight /></el-icon>
              <span>清空重选</span>
            </el-button>
            <el-button
              type="primary"
              size="large"
              :loading="calculating"
              :disabled="!baseFile"
              @click="runCalculate"
            >
              生成工资表并预览
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- Calculation Result & Interactive Preview -->
    <template v-if="result && totals">
      <!-- KPI Summary Cards -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">核算人数</span>
          <strong class="kpi-value">{{ totals.headcount }} <small>人</small></strong>
          <span class="kpi-sub">Sheet：{{ result.sheetName }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">应付工资合计（税前）</span>
          <strong class="kpi-value">¥ {{ fmtDisplayMoney(totals.grossPay) }}</strong>
          <span class="kpi-sub">标准工资 ¥{{ fmtDisplayMoney(totals.standardTotal) }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">实发当月工资（税后）</span>
          <strong class="kpi-value">¥ {{ fmtDisplayMoney(totals.netPay) }}</strong>
          <span class="kpi-sub">已扣社保 / 公积金 / 个税</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">现金及其他方式已支付</span>
          <strong class="kpi-value warn">¥ {{ fmtDisplayMoney(totals.cashPaid) }}</strong>
          <span class="kpi-sub">即 -(生日 + 节日 + 现金奖金)</span>
        </div>
        <div class="kpi-card highlight">
          <span class="kpi-label">{{ result.payDateHeader }}（打工资卡）</span>
          <strong class="kpi-value primary">¥ {{ fmtDisplayMoney(totals.actualTransfer) }}</strong>
          <span class="kpi-sub">实发当月工资 + 现金已支付</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">待写入 Excel 批注</span>
          <strong class="kpi-value">{{ totals.commentCount }} <small>条</small></strong>
          <span class="kpi-sub">导出时自动写入原生批注</span>
        </div>
      </div>

      <!-- File Summaries & Warnings -->
      <div class="info-strip">
        <div class="summary-chips">
          <el-tag
            v-for="fs in result.fileSummaries"
            :key="fs.slot + fs.fileName"
            type="success"
            effect="light"
            size="small"
          >
            {{ fs.label }}：匹配 {{ fs.matchedCount }} 条{{
              fs.commentCount > 0 ? ` · 批注 ${fs.commentCount} 条` : ""
            }}
          </el-tag>
        </div>

        <el-collapse v-if="result.warnings.length > 0" class="warnings-collapse">
          <el-collapse-item name="warnings">
            <template #title>
              <span class="warning-title">
                <el-icon><Warning /></el-icon>
                发现 {{ result.warnings.length }} 条匹配/解析提示（点击展开核对）
              </span>
            </template>
            <div class="warning-list">
              <div v-for="(w, idx) in result.warnings" :key="idx" class="warning-item">
                <el-tag
                  size="small"
                  :type="w.level === 'error' ? 'danger' : 'warning'"
                  effect="light"
                >
                  {{ w.fileName }}
                </el-tag>
                <span v-if="w.row" class="warning-row">第 {{ w.row }} 行</span>
                <span>{{ w.message }}</span>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>

      <!-- Preview Table Card -->
      <el-card shadow="never" class="section-card">
        <template #header>
          <div class="table-toolbar">
            <div class="toolbar-left">
              <span class="step-badge">2</span>
              <h2>{{ result.sheetName }} 核对与批注微调</h2>
              <el-input
                v-model="searchKeyword"
                placeholder="搜索姓名 / 部门 / 职务"
                clearable
                style="width: 210px"
                :prefix-icon="Search"
              />
              <el-checkbox v-model="onlyWithComments">仅看有批注</el-checkbox>
              <el-checkbox v-model="showAllCols">展开全部 37 列</el-checkbox>
            </div>
            <div class="toolbar-right">
              <span class="edit-tip">
                <el-icon><EditPen /></el-icon>
                点击单元格可改数或写批注（红角标=有批注）
              </span>
              <el-button
                type="primary"
                :loading="exporting"
                @click="handleExport"
              >
                <el-icon><Download /></el-icon>
                <span>导出 {{ result.sheetName }}.xlsx</span>
              </el-button>
            </div>
          </div>
        </template>

        <el-table
          :data="filteredRows"
          border
          stripe
          height="560"
          size="small"
          class="salary-table"
        >
          <el-table-column prop="seq" label="序号" width="56" fixed align="center" />
          <el-table-column prop="name" label="姓名" width="90" fixed align="center" />
          <el-table-column prop="deptLevel2" label="二级部门" width="110" fixed show-overflow-tooltip />
          <el-table-column v-if="showAllCols" prop="position" label="职务" width="120" show-overflow-tooltip />
          <el-table-column label="标准工资(L)" width="104" align="right">
            <template #default="{ row }">{{ fmtDisplayMoney(row.standardTotal) }}</template>
          </el-table-column>

          <!-- Editable value + comment columns -->
          <el-table-column
            v-for="colSpec in visibleEditableCols"
            :key="colSpec.col"
            :label="`${colSpec.label}(${colSpec.col})`"
            :width="colSpec.isDays ? 115 : 112"
            align="right"
          >
            <template #default="{ row }">
              <el-tooltip
                v-if="cellComment(row, colSpec.col)"
                :content="cellComment(row, colSpec.col)"
                placement="top"
                effect="dark"
              >
                <div
                  class="editable-cell has-comment"
                  @click="openCellEditor(row, colSpec)"
                >
                  {{
                    colSpec.isDays
                      ? row[colSpec.field] === "0"
                        ? "-"
                        : row[colSpec.field]
                      : fmtDisplayMoney(row[colSpec.field] as string)
                  }}
                </div>
              </el-tooltip>
              <div
                v-else
                class="editable-cell"
                @click="openCellEditor(row, colSpec)"
              >
                {{
                  colSpec.isDays
                    ? row[colSpec.field] === "0"
                      ? "-"
                      : row[colSpec.field]
                    : fmtDisplayMoney(row[colSpec.field] as string)
                }}
              </div>
            </template>
          </el-table-column>

          <el-table-column label="考勤应扣(Q)" width="102" align="right">
            <template #default="{ row }">{{ fmtDisplayMoney(row.attendanceDeduct) }}</template>
          </el-table-column>
          <el-table-column label="应付工资(AC)" width="118" align="right" fixed="right">
            <template #default="{ row }">
              <span class="num-bold">{{ fmtDisplayMoney(row.grossPay) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="实发当月(AH)" width="118" align="right" fixed="right">
            <template #default="{ row }">
              <span class="num-bold">{{ fmtDisplayMoney(row.netPay) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="现金已付(AI)" width="108" align="right" fixed="right">
            <template #default="{ row }">
              <span class="num-warn">{{ fmtDisplayMoney(row.cashPaid) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="`${result.payDateHeader}(AJ)`" width="128" align="right" fixed="right">
            <template #default="{ row }">
              <span class="num-primary">{{ fmtDisplayMoney(row.actualTransfer) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>

    <!-- Cell Edit & Comment Modal -->
    <el-dialog
      v-model="editDialogVisible"
      :title="
        editTarget
          ? `编辑：${editTarget.row.name} · ${editTarget.spec.label} (${editTarget.spec.col}列)`
          : '编辑单元格'
      "
      width="440px"
      destroy-on-close
    >
      <el-form label-position="top">
        <el-form-item :label="editTarget?.spec.isDays ? '天数' : '金额（元）'">
          <el-input v-model="editValue" placeholder="输入数值" />
          <div v-if="editTarget?.spec.negativeHint" class="field-tip">
            该列为代扣项，输入正数保存时会自动转为负数扣除
          </div>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="comment-label">
              <el-icon><ChatDotSquare /></el-icon>
              Excel 单元格批注（留空则无批注）
            </span>
          </template>
          <el-input
            v-model="editComment"
            type="textarea"
            :rows="3"
            placeholder="例如：10.29下午请事假4.5小时 / 三季度黄金算盘奖"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCellEdit">保存并重算</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.workbench {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-card {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.card-title-group {
  display: flex;
  align-items: center;
  gap: 12px;

  h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: #111827;
  }

  .sub {
    margin: 2px 0 0;
    font-size: 12px;
    color: #6b7280;
  }
}

.step-badge {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.upload-body {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.base-panel {
  display: grid;
  grid-template-columns: 1.15fr 1.35fr;
  gap: 18px;
  padding: 16px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}

.config-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 5px;

  label {
    font-size: 12px;
    font-weight: 600;
    color: #374151;
  }
}

.field-tip {
  font-size: 11px;
  color: #6b7280;
  line-height: 1.4;
}

.file-drop {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px 14px;
  border-radius: 8px;
  border: 1.5px dashed #93c5fd;
  background: #ffffff;
  color: #2563eb;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: #2563eb;
    background: #eff6ff;
  }

  &.filled {
    justify-content: space-between;
    border-style: solid;
    border-color: #60a5fa;
    background: #eff6ff;
    color: #1e3a8a;
  }
}

.file-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-name {
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  font-size: 11px;
  color: #64748b;
}

.group-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;

  h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: #1f2937;
  }

  .group-sub {
    font-size: 12px;
    color: #6b7280;
  }
}

.slots-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.slots-grid-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));

  @media (max-width: 1180px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.slot-card {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    border-color: #cbd5e1;
  }

  &.slot-active {
    border-color: #3b82f6;
    background: #f8fbff;
  }
}

.slot-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.slot-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
  color: #111827;
}

.slot-hint {
  margin: 0;
  font-size: 11.5px;
  color: #6b7280;
  line-height: 1.45;
  flex: 1;
}

.file-picker {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 7px;
  border: 1px dashed #cbd5e1;
  background: #f9fafb;
  font-size: 12px;
  color: #374151;
  cursor: pointer;

  &:hover {
    border-color: #2563eb;
    color: #2563eb;
    background: #eff6ff;
  }
}

.picker-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  color: #1d4ed8;
}

.hidden-input {
  display: none;
}

.action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
}

.action-meta {
  font-size: 13px;
  color: #4b5563;

  .divider {
    margin: 0 8px;
    color: #cbd5e1;
  }
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.kpi-card {
  padding: 14px 16px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 4px;

  &.highlight {
    border-color: #93c5fd;
    background: linear-gradient(180deg, #eff6ff 0%, #ffffff 100%);
  }
}

.kpi-label {
  font-size: 12px;
  color: #6b7280;
}

.kpi-value {
  font-size: 19px;
  font-weight: 700;
  color: #111827;
  font-variant-numeric: tabular-nums;

  small {
    font-size: 12px;
    font-weight: 500;
    color: #6b7280;
  }

  &.primary {
    color: #1d4ed8;
  }

  &.warn {
    color: #b45309;
  }
}

.kpi-sub {
  font-size: 11px;
  color: #9ca3af;
}

.info-strip {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.summary-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.warnings-collapse {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #fde68a;
  background: #fffbeb;
}

.warning-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #b45309;
  font-weight: 600;
  font-size: 13px;
  padding-left: 12px;
}

.warning-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 12px;
  max-height: 200px;
  overflow-y: auto;
}

.warning-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #78350f;
}

.warning-row {
  color: #92400e;
  font-weight: 600;
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;

  h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
  }
}

.edit-tip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #6b7280;
}

.editable-cell {
  position: relative;
  width: 100%;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  transition: background-color 0.12s ease;

  &:hover {
    background-color: #eff6ff;
    color: #1d4ed8;
  }

  &.has-comment::after {
    content: "";
    position: absolute;
    top: -3px;
    right: -4px;
    width: 0;
    height: 0;
    border-style: solid;
    border-width: 0 8px 8px 0;
    border-color: transparent #ef4444 transparent transparent;
  }
}

.num-bold {
  font-weight: 600;
  color: #111827;
  font-variant-numeric: tabular-nums;
}

.num-warn {
  font-weight: 600;
  color: #b45309;
  font-variant-numeric: tabular-nums;
}

.num-primary {
  font-weight: 700;
  color: #1d4ed8;
  font-variant-numeric: tabular-nums;
}

.comment-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
</style>
