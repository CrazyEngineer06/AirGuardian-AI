import { useCallback, useEffect, useState } from "react";
import { AQIMap } from "@/components/dashboard/AQIMap";
import { CitySummaryCards } from "@/components/dashboard/CitySummaryCards";
import { DataProvenance } from "@/components/dashboard/DataProvenance";
import { FreshnessBar } from "@/components/dashboard/FreshnessBar";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { ForecastChart } from "@/components/dashboard/ForecastChart";
import { HotspotTable } from "@/components/dashboard/HotspotTable";
import { RecommendationPanel } from "@/components/dashboard/RecommendationPanel";
import { SourceAttributionCard } from "@/components/dashboard/SourceAttributionCard";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/state";
import { api } from "@/lib/api";
import type { Attribution, DashboardSummary, ForecastPoint, Hotspot, Recommendation } from "@/types";

type CityData = { summary: DashboardSummary; hotspots: Hotspot[] };
type WardData = { forecast: ForecastPoint[]; attribution: Attribution; recommendations: Recommendation[] };

export default function DashboardPage() {
  const [selectedId, setSelectedId] = useState("");

  const loadCity = useCallback(async (): Promise<CityData> => {
    const [summary, hotspots] = await Promise.all([api.getDashboardSummary(), api.getHotspots()]);
    return { summary, hotspots };
  }, []);

  const city = useAutoRefresh<CityData>(loadCity);
  const summary = city.data?.summary ?? null;
  const hotspots = city.data?.hotspots ?? [];

  // Keep the initial selection in sync with the first payload, but never
  // override a ward the operator has since clicked.
  useEffect(() => {
    if (!selectedId && hotspots.length > 0) setSelectedId(hotspots[0].id);
  }, [hotspots, selectedId]);

  const loadWard = useCallback(async (): Promise<WardData> => {
    const [forecast, attribution, recommendations] = await Promise.all([
      api.getForecast(selectedId),
      api.getAttribution(selectedId),
      api.getRecommendations(selectedId)
    ]);
    return { forecast, attribution, recommendations };
  }, [selectedId]);

  const ward = useAutoRefresh<WardData>(loadWard, [selectedId], undefined, Boolean(selectedId));
  const forecast = ward.data?.forecast ?? [];
  const attribution = ward.data?.attribution ?? null;
  const recommendations = ward.data?.recommendations ?? [];

  const error = city.error || ward.error;
  const selected = hotspots.find((spot) => spot.id === selectedId) || hotspots[0];

  return (
    <Shell title="Delhi AQI Command Center" subtitle="Monitor hotspots, explain sources, forecast risk, and choose the first intervention.">
      {error ? <ErrorState message={`API unavailable: ${error}`} /> : null}
      {!summary || hotspots.length === 0 ? (
        <LoadingState />
      ) : (
        <div className="space-y-5">
          <div className="reveal reveal-1">
          <FreshnessBar
            lastUpdated={city.lastUpdated}
            refreshing={city.refreshing}
            live={Boolean(summary.live_data)}
            observedAt={selected?.observed_at}
            onRefresh={() => {
              city.refresh();
              ward.refresh();
            }}
          />
          </div>
          <div className="reveal reveal-2">
            <CitySummaryCards summary={summary} />
          </div>
          <div className="reveal reveal-3 grid gap-5 xl:grid-cols-[1.35fr_0.9fr]">
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>Hotspot map</CardTitle>
                <CardDescription>Click any marker to update the details, forecast, and action plan.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <AQIMap hotspots={hotspots} selectedId={selectedId} onSelect={setSelectedId} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Selected ward</CardTitle>
                <CardDescription>{selected?.ward_name}</CardDescription>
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
          <div className="reveal reveal-4 grid gap-5 xl:grid-cols-[1fr_0.9fr]">
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>24-hour AQI forecast</CardTitle>
                <CardDescription>{selected?.ward_name} — heuristic projection with a confidence range.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                {forecast.length ? <ForecastChart forecast={forecast} /> : <LoadingState label="Loading forecast..." />}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Top enforcement actions</CardTitle>
                <CardDescription>Ranked by severity, confidence, exposure, impact, and feasibility.</CardDescription>
              </CardHeader>
              <CardContent>{recommendations.length ? <RecommendationPanel recommendations={recommendations} /> : <LoadingState label="Loading recommendations..." />}</CardContent>
            </Card>
          </div>
          <Card className="reveal reveal-5">
            <CardHeader>
              <CardTitle>Hotspot priority table</CardTitle>
              <CardDescription>All 12 monitored wards, highest priority first.</CardDescription>
            </CardHeader>
            <CardContent>
              <HotspotTable hotspots={hotspots} selectedId={selectedId} onSelect={setSelectedId} />
            </CardContent>
          </Card>
          {summary.provenance ? (
            <div className="reveal reveal-5">
              <DataProvenance provenance={summary.provenance} />
            </div>
          ) : null}
        </div>
      )}
    </Shell>
  );
}

function Info({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-white/6 bg-white/4 p-3">
      <p className="eyebrow">{label}</p>
      <p className="mt-1.5 font-semibold leading-tight text-ink">{value}</p>
    </div>
  );
}
