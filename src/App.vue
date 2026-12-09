<script setup lang="ts">
import { defineAsyncComponent, ref } from "vue";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import { Clock, SwitchButton } from "@element-plus/icons-vue";
import LoginView from "@/features/auth/LoginView.vue";
import { useAuth } from "@/features/auth/composables/useAuth";
import PayrollWorkbench from "@/features/payroll/PayrollWorkbench.vue";

const RunHistoryDrawer = defineAsyncComponent(
  () => import("@/features/payroll/components/RunHistoryDrawer.vue"),
);

const { user, checking, loggingIn, login, logout } = useAuth();
const historyOpen = ref(false);
</script>

<template>
  <el-config-provider :locale="zhCn">
    <div v-if="checking" class="boot-screen" v-loading="true" />

    <LoginView v-else-if="!user" :loading="loggingIn" @submit="login" />

    <div v-else class="app-shell">
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand">
            <span class="sparkle sparkle-mark" aria-hidden="true">✦</span>
            <span class="brand-name">Payroll</span>
          </div>

          <div class="topbar-right">
            <button class="nav-pill" type="button" @click="historyOpen = true">
              <el-icon><Clock /></el-icon>
              <span>生成记录</span>
            </button>

            <span class="nav-pill user-pill">
              <span class="dot" />
              <span>{{ user.displayName }}</span>
            </span>

            <button class="nav-pill icon-only" type="button" title="退出登录" @click="logout">
              <el-icon><SwitchButton /></el-icon>
            </button>
          </div>
        </div>
      </header>

      <main class="main-container">
        <PayrollWorkbench />
      </main>

      <RunHistoryDrawer v-if="historyOpen" v-model="historyOpen" />
    </div>
  </el-config-provider>
</template>

<style scoped lang="scss">
.boot-screen {
  min-height: 100vh;
}

.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-canvas);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(16px);
}

.topbar-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.sparkle {
  font-size: 20px;
}

.brand-name {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: none;
  border-radius: 999px;
  background: var(--surface-tonal);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;

  &:hover {
    background: var(--surface-hover);
    color: var(--text-primary);
  }

  &.user-pill {
    cursor: default;

    &:hover {
      background: var(--surface-tonal);
      color: var(--text-secondary);
    }
  }

  &.icon-only {
    padding: 7px 10px;
  }
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #1e8e3e;
}

.main-container {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 28px 64px;
}
</style>
