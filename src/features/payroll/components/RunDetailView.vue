<script setup lang="ts">
import { computed, ref } from "vue";
import { ArrowLeft, Download, Search } from "@element-plus/icons-vue";
import type { RunDetail } from "@/api/payroll/model";

const TRACE_PAGE_LIMIT = 30;

const props = defineProps<{
  detail: RunDetail;
  exporting: boolean;
}>();

const emit = defineEmits<{
  back: [];
  export: [];
}>();

const activeTab = ref<"inputs" | "warnings" | "traces">("inputs");
const traceSearch = ref("");

const fileSummaries = computed(() => props.detail.fileSummaries ?? []);
const warnings = computed(() => props.detail.warnings ?? []);

const allTraceEntries = computed(() => {
  const traces = props.detail.traces ?? {};
  const kw = traceSearch.value.trim().toLowerCase();
  return Object.entries(traces)
    .filter(([name]) => !kw || name.toLowerCase().includes(kw))
    .map(([name, items]) => ({ name, items }));
});

const visibleTraceEntries = computed(() => allTraceEntries.value.slice(0, TRACE_PAGE_LIMIT));

const formatTime = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};
</script>

<template>
  <div class="detail-wrap">
    <div class="drawer-head">
      <div class="detail-back">
        <el-button round text @click="emit('back')">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回列表</span>
        </el-button>
        <h2>{{ detail.monthLabel }} · v{{ detail.version }}</h2>
      </div>

      <el-button
        v-if="detail.status === 'success'"
        round
        type="primary"
        size="small"
        :loading="exporting"
        @click="emit('export')"
      >
        <el-icon><Download /></el-icon>
        <span>重新导出 .xlsx</span>
      </el-button>
    </div>

    <div class="detail-meta">
      <span>操作人：{{ detail.operatorName }}</span>
      <span>时间：{{ formatTime(detail.createdAt) }}</span>
      <span>耗时：{{ detail.durationMs }} ms</span>
      <span v-if="detail.clientIp">IP：{{ detail.clientIp }}</span>
    </div>

    <el-alert
      v-if="detail.status === 'failed'"
      type="error"
      :closable="false"
      show-icon
      :title="detail.errorMessage"
    />

    <el-tabs v-model="activeTab" class="audit-tabs">
      <el-tab-pane :label="`文件与列映射 (${fileSummaries.length})`" name="inputs">
        <div class="scroll-list">
          <div
            v-for="fs in fileSummaries"
            :key="fs.slot + fs.fileName"
            class="item-card"
          >
            <div class="item-top">
              <strong>{{ fs.label }}</strong>
              <span class="file-tag">{{ fs.fileName }}</span>
              <span v-if="fs.sha256" class="hash-tag">SHA {{ fs.sha256 }}</span>
            </div>
            <div class="item-meta">
              <span>Sheet：{{ fs.sheetName || "-" }}</span>
              <span v-if="fs.headerRow">表头第 {{ fs.headerRow }} 行</span>
              <span>匹配 {{ fs.matchedCount }} 行</span>
              <span v-if="fs.skippedCount">跳过 {{ fs.skippedCount }} 行</span>
            </div>
            <div v-if="fs.columnMapping && Object.keys(fs.columnMapping).length" class="col-chips">
              <el-tag
                v-for="(colDesc, fieldName) in fs.columnMapping"
                :key="fieldName"
                round
                size="small"
                type="info"
                effect="plain"
              >
                {{ fieldName }} → {{ colDesc }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane :label="`异常与跳过 (${warnings.length})`" name="warnings">
        <el-empty v-if="warnings.length === 0" description="本次核算无异常或跳过行" />
        <div v-else class="scroll-list">
          <div v-for="(w, idx) in warnings" :key="idx" class="item-card">
            <div class="item-top">
              <el-tag round size="small" :type="w.level === 'error' ? 'danger' : 'warning'">
                {{ w.fileName }}
              </el-tag>
              <span v-if="w.row" class="warn-pos">第 {{ w.row }} 行</span>
              <span v-if="w.employee" class="warn-pos">{{ w.employee }}</span>
            </div>
            <div class="warn-msg">{{ w.message }}</div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane v-if="detail.status === 'success'" label="按人溯源" name="traces">
        <el-input
          v-model="traceSearch"
          placeholder="输入员工姓名查每笔金额来源"
          clearable
          :prefix-icon="Search"
          class="trace-search"
        />
        <el-empty v-if="visibleTraceEntries.length === 0" description="暂无匹配的溯源明细" />
        <div v-else class="scroll-list">
          <div v-for="entry in visibleTraceEntries" :key="entry.name" class="item-card">
            <div class="person-name">{{ entry.name }}</div>
            <div v-for="(t, i) in entry.items" :key="i" class="trace-item">
              <el-tag round size="small" type="primary" effect="light">
                {{ t.label }}({{ t.col }})
              </el-tag>
              <span class="trace-amt">{{ t.op === "add" ? "+" : "" }}{{ t.amount }}</span>
              <span class="trace-src">
                ← {{ t.sourceFile }} [{{ t.sheetName }}] 第 {{ t.row }} 行（原值 "{{ t.rawValue }}"）
              </span>
              <span v-if="t.comment" class="trace-comment">批注：{{ t.comment }}</span>
            </div>
          </div>
          <p v-if="allTraceEntries.length > TRACE_PAGE_LIMIT" class="more-hint">
            仅展示前 {{ TRACE_PAGE_LIMIT }} 人（共 {{ allTraceEntries.length }} 人），请输入姓名精准查找
          </p>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped lang="scss">
.detail-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
  }
}

.detail-back {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  padding: 10px 14px;
  border-radius: 14px;
  background: var(--surface-tonal);
  font-size: 12px;
  color: var(--text-secondary);
}

.scroll-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: calc(100vh - 250px);
  overflow-y: auto;
}

.item-card {
  padding: 12px 14px;
  border-radius: 16px;
  background: var(--surface-tonal);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
}

.file-tag {
  color: var(--text-secondary);
}

.hash-tag {
  font-family: monospace;
  font-size: 11px;
  color: var(--text-muted);
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--text-secondary);
}

.col-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.warn-pos {
  font-size: 12px;
  font-weight: 600;
  color: #b06000;
}

.warn-msg {
  font-size: 12px;
  color: var(--text-primary);
}

.trace-search {
  margin-bottom: 12px;
}

.person-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.trace-item {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  padding-top: 4px;
  border-top: 1px solid rgba(15, 23, 42, 0.05);
}

.trace-amt {
  font-weight: 600;
  color: var(--accent-blue);
  font-variant-numeric: tabular-nums;
}

.trace-src {
  color: var(--text-secondary);
}

.trace-comment {
  color: #1e8e3e;
}

.more-hint {
  margin: 4px 0 0;
  text-align: center;
  font-size: 12px;
  color: var(--text-muted);
}
</style>
