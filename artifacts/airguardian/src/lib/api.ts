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

// In Replit, /api is proxied to the api-server. No base URL needed.
const API_URL = import.meta.env.VITE_API_URL || "";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {})
    }
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed: ${response.status}`);
  }

  /* A 200 that isn't JSON means the request never reached the API: the SPA
     fallback answered with index.html. Parsing that yields "Unexpected token
     '<'", which says nothing useful, so name the actual problem instead. */
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("json")) {
    throw new Error(
      `${path} returned ${contentType || "an unknown content type"} instead of JSON — ` +
        "the API server is not reachable at this origin."
    );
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
  getReport: (id: string) => request<EvidenceReport>(`/api/report/${id}`),
  /** The PDF is rendered server-side, so this returns the raw file. */
  getReportPdf: async (id: string): Promise<Blob> => {
    const response = await fetch(`${API_URL}/api/report/${id}/pdf`, {
      headers: { Accept: "application/pdf" }
    });
    if (!response.ok) {
      throw new Error((await response.text()) || `Request failed: ${response.status}`);
    }
    return response.blob();
  }
};
