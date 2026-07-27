export type Provenance = {
  pollutants: string;
  pollutants_live: boolean;
  observed_at?: string | null;
  road_density: string;
  construction_score: string;
  industrial_score: string;
  fire_count: string;
  population_risk_score: string;
  spatial_resolution: string;
  notes: string;
};

export type DashboardSummary = {
  city: string;
  average_aqi: number;
  hotspots: number;
  highest_risk_ward: string;
  dominant_source: string;
  active_alerts: number;
  forecast_peak_time: string;
  data_source?: string;
  live_data?: boolean;
  generated_at?: string;
  provenance?: Provenance;
};

export type Hotspot = {
  id: string;
  ward_name: string;
  lat: number;
  lon: number;
  current_aqi: number;
  forecast_aqi: number;
  risk_level: string;
  primary_source: string;
  confidence: number;
  priority_score: number;
  recommended_action: string;
  data_source?: string;
  observed_at?: string | null;
  live_data?: boolean;
  provenance?: Provenance;
};

export type ForecastPoint = {
  timestamp: string;
  predicted_aqi: number;
  baseline_aqi: number;
  confidence_low: number;
  confidence_high: number;
};

export type Attribution = {
  primary_source: string;
  confidence: number;
  source_scores: Record<string, number>;
  evidence: string[];
  pollutant_signals: Record<string, string | number | boolean>;
};

export type Recommendation = {
  action_id: string;
  action_title: string;
  description: string;
  priority_score: number;
  expected_reduction: number;
  feasibility: string;
  confidence: number;
  evidence: string[];
  best_time_window: string;
};

export type SimulationResult = {
  current_aqi: number;
  forecast_aqi: number;
  after_action_aqi: number;
  expected_reduction: number;
  confidence: number;
  reason: string;
  affected_population_category: string;
};

export type Advisory = {
  ward_name: string;
  risk_level: string;
  advisory: string;
  short_alert: string;
};

export type EvidenceReport = {
  ward: string;
  issue: string;
  current_aqi: number;
  forecast_aqi: number;
  risk_level: string;
  likely_source: string;
  confidence: number;
  evidence_bullets: string[];
  recommended_action: string;
  expected_impact: number;
  best_time_window: string;
  citizen_advisory: string;
};
