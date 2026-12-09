import { http } from "@/utils/http";

export interface HealthResponse {
  status: string;
  service: string;
}

export const getHealth = () => http.get<HealthResponse>("/api/health");
