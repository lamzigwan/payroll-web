<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getHealth } from "@/api/health";
import PayrollWorkbench from "@/features/payroll/PayrollWorkbench.vue";

const apiStatus = ref<"loading" | "ok" | "offline">("loading");

const checkHealth = async () => {
  apiStatus.value = "loading";
  try {
    const res = await getHealth();
    apiStatus.value = res.status === "ok" ? "ok" : "offline";
  } catch {
    apiStatus.value = "offline";
  }
};

onMounted(() => {
  void checkHealth();
});
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <span class="sparkle" aria-hidden="true">✦</span>
          <span class="brand-name">Payroll</span>
        </div>

        <button class="status-pill" type="button" @click="checkHealth">
          <span class="dot" :class="apiStatus" />
          <span v-if="apiStatus === 'loading'">连接中</span>
          <span v-else-if="apiStatus === 'ok'">服务正常</span>
          <span v-else>未连接</span>
        </button>
      </div>
    </header>

    <main class="main-container">
      <PayrollWorkbench />
    </main>
  </div>
</template>

<style scoped lang="scss">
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
  background: linear-gradient(135deg, #1a73e8 0%, #6366f1 55%, #a855f7 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.brand-name {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px;
  border: none;
  border-radius: 999px;
  background: var(--surface-tonal);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background-color 0.16s ease;

  &:hover {
    background: var(--surface-hover);
  }
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;

  &.loading {
    background: #9aa0a6;
  }

  &.ok {
    background: #1e8e3e;
  }

  &.offline {
    background: #ea8600;
  }
}

.main-container {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 28px 64px;
}
</style>
