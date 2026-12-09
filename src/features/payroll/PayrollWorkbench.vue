<script setup lang="ts">
import { RefreshRight } from "@element-plus/icons-vue";
import AttendanceUploadCard from "./components/AttendanceUploadCard.vue";
import PayrollResultView from "./components/PayrollResultView.vue";
import SubtableSlotGrid from "./components/SubtableSlotGrid.vue";
import { usePayroll } from "./composables/usePayroll";
import { CORE_SLOTS, DEDUCTION_SLOTS } from "./constants";

const {
  attendanceFile,
  monthLabel,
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
} = usePayroll();
</script>

<template>
  <div class="workbench">
    <section class="hero">
      <h1 class="hero-title">生成月度工资表</h1>
      <p class="hero-sub">
        上传考勤表与分表即可自动核算工资并写入批注，分表最后一列有内容即自动生成 Excel 批注
      </p>
      <div class="month-picker-wrap">
        <el-date-picker
          v-model="monthLabel"
          type="month"
          format="YYYY年M月"
          value-format="YYYY年M月"
          placeholder="选择核算月份"
          :editable="false"
          clearable
        />
      </div>
    </section>

    <section v-show="showUploadPanel" class="upload-flow">
      <AttendanceUploadCard
        v-model:file="attendanceFile"
        @download-template="downloadTemplate('attendance')"
      />

      <SubtableSlotGrid
        label="分表"
        :slots="CORE_SLOTS"
        :files="slotFiles"
        :columns="3"
        @update-file="setSlotFile"
        @download-template="downloadTemplate"
      />

      <SubtableSlotGrid
        label="代扣三表"
        :slots="DEDUCTION_SLOTS"
        :files="slotFiles"
        :columns="4"
        @update-file="setSlotFile"
        @download-template="downloadTemplate"
      />

      <div class="cta-bar">
        <span class="cta-hint">
          已选考勤表 {{ attendanceFile ? "1" : "0" }}/1 · 已选分表 {{ uploadedOptionalCount }} 张
        </span>
        <div class="cta-actions">
          <el-button round text :disabled="calculating" @click="clearAll">
            <el-icon><RefreshRight /></el-icon>
            <span>重置</span>
          </el-button>
          <el-button
            round
            size="large"
            type="primary"
            class="gemini-cta"
            :loading="calculating"
            :disabled="!attendanceFile"
            @click="runCalculate"
          >
            生成工资表
          </el-button>
        </div>
      </div>
    </section>

    <div v-if="result && !showUploadPanel" class="reopen-bar">
      <div class="reopen-meta">
        <el-tag
          v-for="fs in result.fileSummaries"
          :key="fs.slot + fs.fileName"
          round
          size="small"
          effect="light"
          type="info"
        >
          {{ fs.label }} · {{ fs.matchedCount }}人
        </el-tag>
      </div>
      <el-button round text type="primary" @click="showUploadPanel = true">
        修改上传文件
      </el-button>
    </div>

    <PayrollResultView
      v-if="result"
      :result="result"
      :exporting="exporting"
      @export="handleExport"
    />
  </div>
</template>

<style scoped lang="scss">
.workbench {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.hero {
  text-align: center;
  padding: 12px 0 4px;
}

.hero-title {
  margin: 0 0 10px;
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.02em;
  background: linear-gradient(90deg, #1a73e8 0%, #5b5fe8 55%, #8b5cf6 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-sub {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.month-picker-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}

.upload-flow {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.cta-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding: 6px 4px 0;
}

.cta-hint {
  font-size: 13px;
  color: var(--text-secondary);
}

.cta-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.gemini-cta {
  border: none;
  padding: 12px 28px;
  font-weight: 600;
  background: linear-gradient(135deg, #1a73e8 0%, #4f46e5 100%);
  box-shadow: 0 6px 18px rgba(26, 115, 232, 0.22);

  &:hover:not(:disabled) {
    opacity: 0.94;
  }

  &.is-disabled {
    background: #dadce0;
    box-shadow: none;
  }
}

.reopen-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 18px;
  border-radius: 999px;
  background: var(--surface-tonal);
}

.reopen-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
