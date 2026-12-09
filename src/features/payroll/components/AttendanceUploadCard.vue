<script setup lang="ts">
import type { UploadFile } from "element-plus";
import { Check, Close, Download, Upload } from "@element-plus/icons-vue";

defineProps<{
  file: File | null;
}>();

const emit = defineEmits<{
  "update:file": [file: File | null];
  "download-template": [];
}>();

const handleChange = (uploadFile: UploadFile) => {
  if (uploadFile.raw) {
    emit("update:file", uploadFile.raw);
  }
};
</script>

<template>
  <div class="anchor-block" :class="{ filled: !!file }">
    <div class="block-head">
      <div class="block-title-wrap">
        <span class="block-title">考勤表</span>
        <el-tag round size="small" type="primary" effect="light">必填</el-tag>
        <el-tag round size="small" type="info" effect="plain">批注</el-tag>
      </div>
      <el-button text round size="small" @click="emit('download-template')">
        <el-icon><Download /></el-icon>
        <span>下载模板</span>
      </el-button>
    </div>

    <div class="anchor-upload">
      <el-upload
        :auto-upload="false"
        :show-file-list="false"
        accept=".xlsx"
        :on-change="handleChange"
      >
        <el-button v-if="!file" round type="primary" plain>
          <el-icon><Upload /></el-icon>
          <span>选择考勤表 .xlsx</span>
        </el-button>
        <div v-else class="selected-pill">
          <el-icon class="ok-icon"><Check /></el-icon>
          <span class="pill-filename" :title="file.name">{{ file.name }}</span>
          <el-icon class="remove-icon" @click.stop="emit('update:file', null)">
            <Close />
          </el-icon>
        </div>
      </el-upload>
    </div>
  </div>
</template>

<style scoped lang="scss">
.anchor-block {
  padding: 24px 26px;
  border-radius: 26px;
  background: var(--surface-tonal);
  transition: background-color 0.2s ease;

  &.filled {
    background: var(--surface-active);
  }
}

.block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.block-title-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.block-title {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

.anchor-upload {
  margin-top: 16px;
}
</style>
