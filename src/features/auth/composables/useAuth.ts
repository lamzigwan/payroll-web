import { onMounted, onUnmounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { getMe, login as loginApi, logout as logoutApi } from "@/api/auth";
import type { AuthUser } from "@/api/auth/model";
import {
  clearAuthToken,
  getAuthToken,
  onUnauthorized,
  setAuthToken,
} from "@/utils/http/auth";

export function useAuth() {
  const user = ref<AuthUser | null>(null);
  const checking = ref(true);
  const loggingIn = ref(false);

  const restoreSession = async () => {
    if (!getAuthToken()) {
      user.value = null;
      checking.value = false;
      return;
    }
    checking.value = true;
    try {
      user.value = await getMe();
    } catch {
      clearAuthToken();
      user.value = null;
    } finally {
      checking.value = false;
    }
  };

  const login = async (username: string, password: string) => {
    loggingIn.value = true;
    try {
      const session = await loginApi(username, password);
      setAuthToken(session.token);
      user.value = session.user;
      ElMessage.success(`欢迎回来，${session.user.displayName}`);
      return true;
    } catch (err) {
      ElMessage.error(err instanceof Error ? err.message : "登录失败");
      return false;
    } finally {
      loggingIn.value = false;
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch {
      // ignore error on logout
    } finally {
      clearAuthToken();
      user.value = null;
    }
  };

  let stopListening: (() => void) | undefined;

  onMounted(() => {
    stopListening = onUnauthorized((msg) => {
      user.value = null;
      if (msg) {
        ElMessage.warning(msg);
      }
    });
    void restoreSession();
  });

  onUnmounted(() => {
    stopListening?.();
  });

  return {
    user,
    checking,
    loggingIn,
    login,
    logout,
  };
}
