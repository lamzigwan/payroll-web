<script setup lang="ts">
import type { UploadFile } from "element-plus";
import { Check, Close, Upload } from "@element-plus/icons-vue";
import type { OptionalSlotKey, SlotItem } from "../constants";

defineProps<{
  label: string;
  slots: SlotItem[];
  files: Record<OptionalSlotKey, File | null>;
  columns?: 3 | 4;
}>();

const emit = defineEmits<{
  "update-file": [key: OptionalSlotKey, file: File | null];
  "download-template": [key: OptionalSlotKey];
}>();

const handleChange = (key: OptionalSlotKey, uploadFile: UploadFile) => {
  if (uploadFile.raw) {
    emit("update-file", key, uploadFile.raw);
  }
};
</script>

<template>
  <div class="group-section">
    <div class="group-label">{{ label }}</div>
    <div class="cards-grid" :class="{ 'cards-grid-4': columns === 4 }">
      <div
        v-for="item in slots"
        :key="item.key"
        class="slot-tile"
        :class="{ filled: !!files[item.key] }"
      >
        <div class="tile-top">
          <div class="tile-name-row">
            <span class="tile-name">{{ item.title }}</span>
            <span v-if="item.commentEnabled" class="comment-dot" title="支持自动写入批注">
              批注
            </span>
          </div>
          <el-button
            text
            round
            size="small"
            class="tpl-btn"
            @click="emit('download-template', item.key)"
          >
            模板
          </el-button>
        </div>

        <el-upload
          class="tile-upload"
          :auto-upload="false"
          :show-file-list="false"
          accept=".xlsx"
          :on-change="(f: UploadFile) => handleChange(item.key, f)"
        >
          <el-button v-if="!files[item.key]" round size="small" class="pick-btn">
            <el-icon><Upload /></el-icon>
            <span>上传 .xlsx</span>
          </el-button>
          <div v-else class="selected-pill">
            <el-icon class="ok-icon"><Check /></el-icon>
            <span class="pill-filename" :title="files[item.key]!.name">
              {{ files[item.key]!.name }}
            </span>
            <el-icon
              class="remove-icon"
              @click.stop="emit('update-file', item.key, null)"
            >
              <Close />
            </el-icon>
          </div>
        </el-upload>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.group-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.group-label {
  padding-left: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 960px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

.cards-grid-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

.slot-tile {
  padding: 18px 20px;
  border-radius: 22px;
  background: var(--surface-tonal);
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: background-color 0.18s ease;

  &:hover {
    background: var(--surface-hover);
  }

  &.filled {
    background: var(--surface-active);
  }
}

.tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tile-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.tile-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.comment-dot {
  padding: 2px 8px;
  border-radius: 999px;
  background: #ffffff;
  color: var(--accent-blue);
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}

.tpl-btn {
  color: var(--text-secondary);
  padding: 4px 8px;
  white-space: nowrap;
  flex-shrink: 0;
}

.tile-upload {
  margin-top: 12px;
}

.pick-btn {
  background: #ffffff;
  border: none;
  color: var(--text-primary);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);

  &:hover {
    background: #ffffff;
    color: var(--accent-blue);
  }
}

.selected-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 6px 12px;
  border-radius: 999px;
  background: #ffffff;
  color: #174ea6;
  font-size: 12px;
  font-weight: 500;
  box-shadow: 0 1px 3px rgba(26, 115, 232, 0.12);
}

.ok-icon {
  color: #1e8e3e;
  flex-shrink: 0;
}

.pill-filename {
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove-icon {
  color: var(--text-muted);
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    color: #d93025;
  }
}
</style>
