<script setup lang="ts">
import { ref, shallowRef, watch } from "vue";
import { ElMessage } from "element-plus";
import { RefreshRight } from "@element-plus/icons-vue";
import { exportRunById, getRunDetail, listRuns } from "@/api/payroll";
import type { RunDetail, RunListItem } from "@/api/payroll/model";
import { fmtTotalMoney } from "@/utils/format";
import { UnauthorizedError } from "@/utils/http";
import RunDetailView from "./RunDetailView.vue";

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
}>();

const loadingList = ref(false);
const loadingDetail = ref(false);
const exporting = ref(false);
const runs = shallowRef<RunListItem[]>([]);
const detail = shallowRef<RunDetail | null>(null);
let detailReqSeq = 0;

const showError = (err: unknown, fallback: string) => {
  if (err instanceof UnauthorizedError) return;
  ElMessage.error(err instanceof Error ? err.message : fallback);
};

const loadList = async () => {
  loadingList.value = true;
  try {
    runs.value = (await listRuns()) ?? [];
  } catch (err) {
    showError(err, "加载记录失败");
  } finally {
    loadingList.value = false;
  }
};

const openDetail = async (item: RunListItem) => {
  const seq = ++detailReqSeq;
  loadingDetail.value = true;
  try {
    const res = await getRunDetail(item.id);
    if (seq === detailReqSeq) {
      detail.value = res;
    }
  } catch (err) {
    if (seq === detailReqSeq) {
      showError(err, "读取记录详情失败");
    }
  } finally {
    if (seq === detailReqSeq) {
      loadingDetail.value = false;
    }
  }
};

const handleExport = async () => {
  if (!detail.value) return;
  exporting.value = true;
  try {
    await exportRunById(detail.value.id);
    ElMessage.success("历史版本工资表已开始下载");
  } catch (err) {
    showError(err, "导出失败");
  } finally {
    exporting.value = false;
  }
};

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

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      detailReqSeq++;
      detail.value = null;
      loadingDetail.value = false;
      void loadList();
    }
  },
  { immediate: true },
);
</script>

<template>
  <el-drawer
    :model-value="modelValue"
    size="680px"
    :with-header="false"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div v-loading="loadingDetail" class="drawer-body">
      <template v-if="!detail">
        <div class="drawer-head">
          <div>
            <h2>生成记录</h2>
            <p class="sub">每次核算自动留存列映射、跳过行与按人溯源</p>
          </div>
          <el-button round text :loading="loadingList" @click="loadList">
            <el-icon><RefreshRight /></el-icon>
            <span>刷新</span>
          </el-button>
        </div>

        <div v-loading="loadingList" class="run-list">
          <el-empty v-if="!loadingList && runs.length === 0" description="暂无生成记录" />

          <div
            v-for="item in runs"
            :key="item.id"
            class="run-card"
            @click="openDetail(item)"
          >
            <div class="run-top">
              <div class="run-title">
                <strong>{{ item.monthLabel }} · v{{ item.version }}</strong>
                <el-tag
                  round
                  size="small"
                  :type="item.status === 'success' ? 'success' : 'danger'"
                  effect="light"
                >
                  {{ item.status === "success" ? "成功" : "失败" }}
                </el-tag>
                <el-tag
                  v-if="item.warningCount > 0"
                  round
                  size="small"
                  type="warning"
                  effect="light"
                >
                  {{ item.warningCount }} 条提醒
                </el-tag>
              </div>
              <span class="run-time">{{ formatTime(item.createdAt) }}</span>
            </div>

            <div v-if="item.status === 'success'" class="run-metrics">
              <span>{{ item.headcount }} 人</span>
              <span>·</span>
              <span>{{ item.fileCount }} 张表</span>
              <span>·</span>
              <span>实发 ¥{{ fmtTotalMoney(item.actualTransfer) }}</span>
              <span>·</span>
              <span>{{ item.operatorName }}</span>
            </div>
            <div v-else class="run-err">
              {{ item.errorMessage }}
            </div>
          </div>
        </div>
      </template>

      <RunDetailView
        v-else
        :detail="detail"
        :exporting="exporting"
        @back="detail = null"
        @export="handleExport"
      />
    </div>
  </el-drawer>
</template>

<style scoped lang="scss">
.drawer-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

  .sub {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--text-secondary);
  }
}

.run-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
}

.run-card {
  padding: 14px 16px;
  border-radius: 18px;
  background: var(--surface-tonal);
  cursor: pointer;
  transition: background-color 0.16s ease;

  &:hover {
    background: var(--surface-hover);
  }
}

.run-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.run-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 14px;
}

.run-time {
  font-size: 12px;
  color: var(--text-muted);
}

.run-metrics {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
}

.run-err {
  margin-top: 8px;
  font-size: 12px;
  color: #d93025;
}
</style>
