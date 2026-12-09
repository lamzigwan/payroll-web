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
          <div class="logo">P</div>
          <div>
            <h1>Payroll 工资表工作台</h1>
            <span class="subtitle">月度工资表自动核算 · 公式与 Excel 批注一键生成</span>
          </div>
        </div>

        <div class="topbar-right">
          <div class="module-tabs">
            <span class="tab active">月度工资表</span>
            <span class="tab disabled" title="后续按需求接入">汇总与制单（待接入）</span>
          </div>

          <div class="health-pill" @click="checkHealth" title="点击重新检测后端连通状态">
            <span class="dot" :class="apiStatus" />
            <span v-if="apiStatus === 'loading'">检测服务中</span>
            <span v-else-if="apiStatus === 'ok'">服务在线</span>
            <span v-else>后端离线</span>
          </div>
        </div>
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
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e5e7eb;
}

.topbar-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;

  h1 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: #111827;
  }

  .subtitle {
    display: block;
    font-size: 12px;
    color: #6b7280;
  }
}

.logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #fff;
  font-size: 18px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.module-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px;
  border-radius: 9px;
  background: #f1f5f9;

  .tab {
    padding: 5px 12px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 600;
    color: #475569;

    &.active {
      background: #ffffff;
      color: #1d4ed8;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    }

    &.disabled {
      color: #94a3b8;
      cursor: not-allowed;
    }
  }
}

.health-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 12px;
  color: #374151;
  cursor: pointer;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;

  &.loading {
    background: #9ca3af;
  }

  &.ok {
    background: #10b981;
  }

  &.offline {
    background: #f59e0b;
  }
}

.main-container {
  flex: 1;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 20px 24px 40px;
}
</style>
