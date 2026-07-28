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
import { AQI_CHIP_INK, aqiColor } from "@/lib/aqi";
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
        <div className="reveal space-y-5">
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
          <CitySummaryCards summary={summary} />
          <div className="grid gap-5 xl:grid-cols-[1.35fr_0.9fr]">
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
                  <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line text-sm">
                    <Info label="Current AQI" value={selected.current_aqi} aqi={selected.current_aqi} />
                    <Info label="Forecast AQI" value={selected.forecast_aqi} aqi={selected.forecast_aqi} />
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
          <Card>
            <CardHeader>
              <CardTitle>Hotspot priority table</CardTitle>
              <CardDescription>All 12 monitored wards, highest priority first.</CardDescription>
            </CardHeader>
            <CardContent>
              <HotspotTable hotspots={hotspots} selectedId={selectedId} onSelect={setSelectedId} />
            </CardContent>
          </Card>
          {summary.provenance ? <DataProvenance provenance={summary.provenance} /> : null}
        </div>
      )}
    </Shell>
  );
}

/** One cell of the selected-ward fact grid. `aqi` renders the value as a band chip. */
function Info({ label, value, aqi }: { label: string; value: string | number; aqi?: number }) {
  return (
    <div className="bg-surface p-3">
      <p className="eyebrow">{label}</p>
      {aqi === undefined ? (
        <p className="mt-1.5 font-semibold leading-tight text-ink">{value}</p>
      ) : (
        <p
          className="numeric mt-1.5 inline-block rounded-md px-2 py-0.5 text-[0.9375rem] font-bold leading-tight"
          style={{ backgroundColor: aqiColor(aqi), color: AQI_CHIP_INK }}
        >
          {value}
        </p>
      )}
    </div>
  );
}
