const authTokenStorageKey = "payroll_auth_token";

type UnauthorizedListener = (message?: string) => void;

const unauthorizedListeners = new Set<UnauthorizedListener>();
let memoryToken: string | undefined;

export const getAuthToken = (): string | undefined => {
  if (memoryToken) return memoryToken;
  try {
    const stored = window.localStorage.getItem(authTokenStorageKey) ?? undefined;
    memoryToken = stored;
    return stored;
  } catch {
    return memoryToken;
  }
};

export const setAuthToken = (token: string) => {
  memoryToken = token;
  try {
    window.localStorage.setItem(authTokenStorageKey, token);
  } catch {
    // ignore storage restriction
  }
};

export const clearAuthToken = () => {
  memoryToken = undefined;
  try {
    window.localStorage.removeItem(authTokenStorageKey);
  } catch {
    // ignore storage restriction
  }
};

export const onUnauthorized = (listener: UnauthorizedListener) => {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
};

export const notifyUnauthorized = (message?: string) => {
  clearAuthToken();
  for (const listener of unauthorizedListeners) {
    listener(message);
  }
};
