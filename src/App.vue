<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getHealth } from "@/api/health";

const status = ref<"loading" | "ok" | "offline">("loading");
const serviceName = ref("");

const check = async () => {
  status.value = "loading";
  try {
    const res = await getHealth();
    status.value = res.status === "ok" ? "ok" : "offline";
    serviceName.value = res.service;
  } catch {
    status.value = "offline";
  }
};

onMounted(() => {
  void check();
});
</script>

<template>
  <main class="page">
    <el-card shadow="never" class="box">
      <div class="logo">P</div>
      <h1>Payroll 工作台</h1>
      <p class="desc">Vue 3 + Go 最小骨架已就绪，待接入具体工资表业务流程。</p>

      <div class="status-row">
        <span>后端状态：</span>
        <el-tag v-if="status === 'loading'" type="info">检测中...</el-tag>
        <el-tag v-else-if="status === 'ok'" type="success">
          已连通 ({{ serviceName }})
        </el-tag>
        <el-tag v-else type="warning">未连通（检查 payroll-api 或 vercel.json）</el-tag>
        <el-button link type="primary" @click="check">刷新</el-button>
      </div>
    </el-card>
  </main>
</template>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.box {
  width: 100%;
  max-width: 460px;
  text-align: center;
  border-radius: 14px;
  padding: 16px 8px;
}

.logo {
  width: 48px;
  height: 48px;
  margin: 0 auto 14px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #fff;
  font-size: 22px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

h1 {
  margin: 0 0 8px;
  font-size: 22px;
}

.desc {
  margin: 0 0 20px;
  font-size: 14px;
  color: var(--text-secondary);
}

.status-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
}
</style>
