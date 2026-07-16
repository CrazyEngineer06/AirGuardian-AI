import type {
  Advisory,
  Attribution,
  DashboardSummary,
  EvidenceReport,
  ForecastPoint,
  Hotspot,
  Recommendation,
  SimulationResult
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {})
    },
    cache: "no-store"
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  getDashboardSummary: () => request<DashboardSummary>("/api/dashboard/summary"),
  getHotspots: () => request<Hotspot[]>("/api/hotspots"),
  getHotspotDetails: (id: string) => request<Hotspot & Record<string, number | string | boolean>>(`/api/hotspots/${id}`),
  getForecast: (id: string) => request<ForecastPoint[]>(`/api/forecast/${id}`),
  getAttribution: (id: string) => request<Attribution>(`/api/attribution/${id}`),
  getRecommendations: (id: string) => request<Recommendation[]>(`/api/recommendations/${id}`),
  simulateIntervention: (payload: { grid_id: string; action_id: string; duration_hours: number }) =>
    request<SimulationResult>("/api/simulate", { method: "POST", body: JSON.stringify(payload) }),
  generateAdvisory: (payload: { grid_id: string; language: string }) =>
    request<Advisory>("/api/advisory", { method: "POST", body: JSON.stringify(payload) }),
  getReport: (id: string) => request<EvidenceReport>(`/api/report/${id}`)
};
