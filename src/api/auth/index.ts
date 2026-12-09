import { http } from "@/utils/http";
import type { AuthSession, AuthUser } from "./model";

export const login = (username: string, password: string) =>
  http.post<AuthSession>("/api/auth/login", { username, password }, { skipAuth: true });

export const getMe = () => http.get<AuthUser>("/api/auth/me", { silentUnauthorized: true });

export const logout = () =>
  http.post<{ ok: boolean }>("/api/auth/logout", undefined, { silentUnauthorized: true });
