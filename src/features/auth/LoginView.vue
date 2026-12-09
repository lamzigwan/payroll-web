<script setup lang="ts">
import { ref } from "vue";
import { Lock, User } from "@element-plus/icons-vue";

defineProps<{
  loading: boolean;
}>();

const emit = defineEmits<{
  submit: [username: string, password: string];
}>();

const username = ref("");
const password = ref("");

const handleSubmit = () => {
  if (!username.value.trim() || !password.value) return;
  emit("submit", username.value.trim(), password.value);
};
</script>

<template>
  <main class="login-page">
    <div class="login-card">
      <div class="brand">
        <span class="sparkle sparkle-mark">✦</span>
        <span class="name">Payroll</span>
      </div>
      <h1>登录工作台</h1>
      <p class="hint">仅限内部授权账号访问</p>

      <form class="form" @submit.prevent="handleSubmit">
        <el-input
          v-model="username"
          size="large"
          placeholder="账号"
          :prefix-icon="User"
          autocomplete="username"
        />
        <el-input
          v-model="password"
          size="large"
          type="password"
          show-password
          placeholder="密码"
          :prefix-icon="Lock"
          autocomplete="current-password"
        />
        <el-button
          round
          size="large"
          type="primary"
          native-type="submit"
          class="submit-btn gemini-cta"
          :loading="loading"
          :disabled="!username.trim() || !password"
        >
          登录
        </el-button>
      </form>
    </div>
  </main>
</template>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--bg-canvas);
}

.login-card {
  width: 100%;
  max-width: 380px;
  padding: 36px 32px;
  border-radius: 28px;
  background: var(--surface-tonal);
  text-align: center;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.sparkle {
  font-size: 22px;
}

.name {
  font-size: 19px;
  font-weight: 600;
  color: var(--text-primary);
}

h1 {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
}

.hint {
  margin: 0 0 26px;
  font-size: 13px;
  color: var(--text-secondary);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;

  :deep(.el-input__wrapper) {
    background-color: #ffffff !important;
  }
}

.submit-btn {
  margin-top: 6px;
}
</style>
