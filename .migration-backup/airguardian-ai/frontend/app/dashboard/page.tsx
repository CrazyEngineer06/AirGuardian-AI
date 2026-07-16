"use client";

import { useEffect, useState } from "react";

import { AQIMap } from "@/components/dashboard/AQIMap";
import { CitySummaryCards } from "@/components/dashboard/CitySummaryCards";
import { ForecastChart } from "@/components/dashboard/ForecastChart";
import { HotspotTable } from "@/components/dashboard/HotspotTable";
import { RecommendationPanel } from "@/components/dashboard/RecommendationPanel";
import { SourceAttributionCard } from "@/components/dashboard/SourceAttributionCard";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/state";
import { api } from "@/lib/api";
import type { Attribution, DashboardSummary, ForecastPoint, Hotspot, Recommendation } from "@/types";

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [selectedId, setSelectedId] = useState("anand_vihar");
  const [forecast, setForecast] = useState<ForecastPoint[]>([]);
  const [attribution, setAttribution] = useState<Attribution | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getDashboardSummary(), api.getHotspots()])
      .then(([summaryData, hotspotData]) => {
        setSummary(summaryData);
        setHotspots(hotspotData);
        setSelectedId(hotspotData[0]?.id || "anand_vihar");
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    Promise.all([api.getForecast(selectedId), api.getAttribution(selectedId), api.getRecommendations(selectedId)])
      .then(([forecastData, attributionData, recommendationData]) => {
        setForecast(forecastData);
        setAttribution(attributionData);
        setRecommendations(recommendationData);
      })
      .catch((err: Error) => setError(err.message));
  }, [selectedId]);

  const selected = hotspots.find((spot) => spot.id === selectedId) || hotspots[0];

  return (
    <Shell title="Delhi AQI Command Center" subtitle="Monitor hotspots, explain sources, forecast risk, and choose the first intervention.">
      {error ? <ErrorState message={`API unavailable: ${error}. Start the backend on http://localhost:8000.`} /> : null}
      {!summary || hotspots.length === 0 ? (
        <LoadingState />
      ) : (
        <div className="space-y-5">
          <CitySummaryCards summary={summary} />
          <div className="grid gap-5 xl:grid-cols-[1.35fr_0.9fr]">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">Map-based hotspot visualization</h2>
                <p className="text-sm text-slate-400">Click any marker to update the details, forecast, and action plan.</p>
              </CardHeader>
              <CardContent>
                <AQIMap hotspots={hotspots} selectedId={selectedId} onSelect={setSelectedId} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">Selected ward</h2>
                <p className="text-sm text-slate-400">{selected?.ward_name}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {selected ? (
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <Info label="Current AQI" value={selected.current_aqi} />
                    <Info label="Forecast AQI" value={selected.forecast_aqi} />
                    <Info label="Risk" value={selected.risk_level} />
                    <Info label="Priority" value={selected.priority_score} />
                    <Info label="Source" value={selected.primary_source} />
                    <Info label="Confidence" value={`${Math.round(selected.confidence * 100)}%`} />
                    <Info label="AQI feed" value={selected.live_data ? "Realtime" : "Fallback"} />
                    <Info label="Provider" value={selected.data_source || "Unknown"} />
                  </div>
                ) : null}
                {attribution ? <SourceAttributionCard attribution={attribution} /> : <LoadingState label="Loading attribution..." />}
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">24-hour AQI forecast</h2>
              </CardHeader>
              <CardContent>{forecast.length ? <ForecastChart forecast={forecast} /> : <LoadingState label="Loading forecast..." />}</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">Top enforcement actions</h2>
              </CardHeader>
              <CardContent>{recommendations.length ? <RecommendationPanel recommendations={recommendations} /> : <LoadingState label="Loading recommendations..." />}</CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <h2 className="text-lg font-bold text-white">Hotspot priority table</h2>
            </CardHeader>
            <CardContent>
              <HotspotTable hotspots={hotspots} selectedId={selectedId} onSelect={setSelectedId} />
            </CardContent>
          </Card>
        </div>
      )}
    </Shell>
  );
}

function Info({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md bg-white/5 p-3">
      <p className="text-xs uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-bold text-white">{value}</p>
    </div>
  );
}
