import { useCallback, useEffect, useState } from "react";
import { CitizenAdvisory } from "@/components/dashboard/CitizenAdvisory";
import { FreshnessBar } from "@/components/dashboard/FreshnessBar";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { InterventionSimulator } from "@/components/dashboard/InterventionSimulator";
import { RecommendationPanel } from "@/components/dashboard/RecommendationPanel";
import { SourceAttributionCard } from "@/components/dashboard/SourceAttributionCard";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/state";
import { api } from "@/lib/api";
import type { Attribution, Hotspot, Recommendation } from "@/types";

type WardData = { attribution: Attribution; recommendations: Recommendation[] };

export default function CopilotPage() {
  const [selectedId, setSelectedId] = useState("");

  const wards = useAutoRefresh<Hotspot[]>(useCallback(() => api.getHotspots(), []));
  const hotspots = wards.data ?? [];

  useEffect(() => {
    if (!selectedId && hotspots.length > 0) setSelectedId(hotspots[0].id);
  }, [hotspots, selectedId]);

  const loadWard = useCallback(async (): Promise<WardData> => {
    const [attribution, recommendations] = await Promise.all([
      api.getAttribution(selectedId),
      api.getRecommendations(selectedId)
    ]);
    return { attribution, recommendations };
  }, [selectedId]);

  const ward = useAutoRefresh<WardData>(loadWard, [selectedId], undefined, Boolean(selectedId));
  const attribution = ward.data?.attribution ?? null;
  const recommendations = ward.data?.recommendations ?? [];

  const error = wards.error || ward.error;
  const selected = hotspots.find((item) => item.id === selectedId) || hotspots[0];

  return (
    <Shell title="Intervention Copilot" subtitle="Select a ward, compare actions, simulate AQI impact, and issue a citizen advisory.">
      {error ? <ErrorState message={`API unavailable: ${error}`} /> : null}
      {!selected ? (
        <LoadingState />
      ) : (
        <div className="space-y-5">
          <div className="reveal reveal-1">
          <FreshnessBar
            lastUpdated={wards.lastUpdated}
            refreshing={wards.refreshing}
            live={Boolean(selected.live_data)}
            observedAt={selected.observed_at}
            onRefresh={() => {
              wards.refresh();
              ward.refresh();
            }}
          />
          </div>
          <div className="reveal reveal-2 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Ward / station</CardTitle>
              </CardHeader>
              <CardContent>
                <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="w-full min-h-11 rounded-lg border border-white/12 bg-well px-3 text-sm text-ink transition focus:border-cyan/50 focus:outline-none focus:ring-2 focus:ring-cyan/25">
                  {hotspots.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.ward_name} - AQI {item.current_aqi}
                    </option>
                  ))}
                </select>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Metric label="Current" value={selected.current_aqi} />
                  <Metric label="Forecast" value={selected.forecast_aqi} />
                  <Metric label="Risk" value={selected.risk_level} />
                  <Metric label="Priority" value={selected.priority_score} />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Primary source</CardTitle>
              </CardHeader>
              <CardContent>{attribution ? <SourceAttributionCard attribution={attribution} /> : <LoadingState label="Loading attribution..." />}</CardContent>
            </Card>
          </div>
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Recommended actions</CardTitle>
              </CardHeader>
              <CardContent>{recommendations.length ? <RecommendationPanel recommendations={recommendations} /> : <LoadingState label="Loading actions..." />}</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Intervention simulator</CardTitle>
              </CardHeader>
              <CardContent>
                <InterventionSimulator selected={selected} recommendations={recommendations} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Citizen health advisory</CardTitle>
              </CardHeader>
              <CardContent>
                <CitizenAdvisory selected={selected} />
              </CardContent>
            </Card>
          </div>
          </div>
        </div>
      )}
    </Shell>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-white/6 bg-white/4 p-3">
      <p className="eyebrow">{label}</p>
      <p className="mt-1.5 text-lg font-semibold leading-tight text-ink">{value}</p>
    </div>
  );
}
