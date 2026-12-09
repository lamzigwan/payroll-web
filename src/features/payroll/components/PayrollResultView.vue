<script setup lang="ts">
import { computed, ref } from "vue";
import { Download, Search, WarningFilled } from "@element-plus/icons-vue";
import type { CalculateResponse, SalaryRow } from "@/api/payroll/model";
import { fmtDisplayMoney } from "@/utils/salaryCalc";
import { PREVIEW_COLUMNS } from "../constants";

const props = defineProps<{
  result: CalculateResponse;
  exporting: boolean;
}>();

const emit = defineEmits<{
  export: [];
}>();

const searchKeyword = ref("");
const onlyWithComments = ref(false);

const filteredRows = computed(() => {
  const kw = searchKeyword.value.trim().toLowerCase();
  return props.result.rows.filter((r) => {
    if (onlyWithComments.value) {
      const has = r.comments && Object.values(r.comments).some((v) => v && v.trim().length > 0);
      if (!has) return false;
    }
    if (!kw) return true;
    return (
      r.name.toLowerCase().includes(kw) ||
      r.deptLevel1.toLowerCase().includes(kw) ||
      r.deptLevel2.toLowerCase().includes(kw)
    );
  });
});

const cellComment = (row: SalaryRow, col: string) => row.comments?.[col]?.trim() ?? "";

const formatCellValue = (row: SalaryRow, field: keyof SalaryRow, isDays?: boolean) => {
  const raw = row[field] as string;
  if (isDays) return raw === "0" ? "-" : raw;
  return fmtDisplayMoney(raw);
};
</script>

<template>
  <section class="result-section">
    <div class="summary-strip">
      <div class="metric">
        <span class="metric-label">核算人数</span>
        <strong class="metric-val">{{ result.totals.headcount }} 人</strong>
      </div>
      <div class="metric">
        <span class="metric-label">应付工资（税前）</span>
        <strong class="metric-val">¥ {{ fmtDisplayMoney(result.totals.grossPay) }}</strong>
      </div>
      <div class="metric">
        <span class="metric-label">实发当月（税后）</span>
        <strong class="metric-val">¥ {{ fmtDisplayMoney(result.totals.netPay) }}</strong>
      </div>
      <div class="metric">
        <span class="metric-label">现金已支付</span>
        <strong class="metric-val">¥ {{ fmtDisplayMoney(result.totals.cashPaid) }}</strong>
      </div>
      <div class="metric primary-metric">
        <span class="metric-label">{{ result.payDateHeader }}</span>
        <strong class="metric-val">¥ {{ fmtDisplayMoney(result.totals.actualTransfer) }}</strong>
      </div>
      <div class="metric">
        <span class="metric-label">自动批注</span>
        <strong class="metric-val">{{ result.totals.commentCount }} 条</strong>
      </div>
    </div>

    <el-collapse v-if="result.warnings.length > 0" class="warning-drawer">
      <el-collapse-item name="warn">
        <template #title>
          <span class="warn-head">
            <el-icon><WarningFilled /></el-icon>
            发现 {{ result.warnings.length }} 条匹配提醒（点击展开）
          </span>
        </template>
        <div class="warn-list">
          <div v-for="(w, i) in result.warnings" :key="i" class="warn-row">
            <el-tag round size="small" :type="w.level === 'error' ? 'danger' : 'warning'">
              {{ w.fileName }}
            </el-tag>
            <span v-if="w.row" class="warn-line">第 {{ w.row }} 行</span>
            <span>{{ w.message }}</span>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <div class="result-toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索姓名或部门"
          clearable
          :prefix-icon="Search"
          style="width: 240px"
        />
        <el-switch v-model="onlyWithComments" active-text="仅看有批注" />
      </div>

      <el-button
        round
        size="large"
        type="primary"
        class="export-cta"
        :loading="exporting"
        @click="emit('export')"
      >
        <el-icon><Download /></el-icon>
        <span>导出 {{ result.sheetName }}.xlsx</span>
      </el-button>
    </div>

    <div class="table-shell">
      <el-table :data="filteredRows" height="520" size="small">
        <el-table-column prop="seq" label="序号" width="56" fixed align="center" />
        <el-table-column prop="name" label="姓名" width="90" fixed align="center" />
        <el-table-column prop="deptLevel2" label="部门" width="110" fixed show-overflow-tooltip />

        <el-table-column
          v-for="col in PREVIEW_COLUMNS"
          :key="col.col"
          :label="col.label"
          width="104"
          align="right"
        >
          <template #default="{ row }">
            <el-tooltip
              v-if="cellComment(row, col.col)"
              :content="cellComment(row, col.col)"
              placement="top"
            >
              <span class="cell-num has-comment">
                {{ formatCellValue(row, col.field, col.isDays) }}
              </span>
            </el-tooltip>
            <span v-else class="cell-num">
              {{ formatCellValue(row, col.field, col.isDays) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="应付工资" width="112" align="right" fixed="right">
          <template #default="{ row }">
            <span class="cell-strong">{{ fmtDisplayMoney(row.grossPay) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="实发当月" width="112" align="right" fixed="right">
          <template #default="{ row }">
            <span class="cell-strong">{{ fmtDisplayMoney(row.netPay) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="result.payDateHeader" width="122" align="right" fixed="right">
          <template #default="{ row }">
            <span class="cell-primary">{{ fmtDisplayMoney(row.actualTransfer) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </section>
</template>

<style scoped lang="scss">
.result-section {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.summary-strip {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 1080px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 600px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.metric {
  padding: 16px 18px;
  border-radius: 20px;
  background: var(--surface-tonal);
  display: flex;
  flex-direction: column;
  gap: 4px;

  &.primary-metric {
    background: var(--surface-active);

    .metric-val {
      color: var(--accent-blue);
    }
  }
}

.metric-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.metric-val {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.warning-drawer {
  border: none;
  border-radius: 20px;
  overflow: hidden;
  background: #fef7e0;

  :deep(.el-collapse-item__header),
  :deep(.el-collapse-item__wrap) {
    background: transparent;
    border: none;
    padding: 0 18px;
  }
}

.warn-head {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #b06000;
}

.warn-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 14px;
  max-height: 180px;
  overflow-y: auto;
}

.warn-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #5f4300;
}

.warn-line {
  font-weight: 600;
}

.result-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.export-cta {
  border: none;
  padding: 12px 26px;
  font-weight: 600;
  background: linear-gradient(135deg, #1a73e8 0%, #4f46e5 100%);
  box-shadow: 0 6px 18px rgba(26, 115, 232, 0.22);

  &:hover:not(:disabled) {
    opacity: 0.94;
  }
}

.table-shell {
  border-radius: 22px;
  border: 1px solid #eef2f6;
  overflow: hidden;
  background: #ffffff;
}

.cell-num {
  position: relative;
  display: inline-block;
  padding-right: 4px;
  font-variant-numeric: tabular-nums;

  &.has-comment::after {
    content: "";
    position: absolute;
    top: -2px;
    right: -6px;
    width: 0;
    height: 0;
    border-style: solid;
    border-width: 0 7px 7px 0;
    border-color: transparent #ea4335 transparent transparent;
  }
}

.cell-strong {
  font-weight: 600;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.cell-primary {
  font-weight: 600;
  color: var(--accent-blue);
  font-variant-numeric: tabular-nums;
}
</style>
