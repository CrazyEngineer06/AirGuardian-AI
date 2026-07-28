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
import { AQI_CHIP_INK, aqiColor } from "@/lib/aqi";
import { fieldClass } from "@/lib/utils";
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
        <div className="reveal space-y-5">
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
          <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Ward / station</CardTitle>
              </CardHeader>
              <CardContent>
                <select
                  value={selectedId}
                  onChange={(event) => setSelectedId(event.target.value)}
                  className={`${fieldClass} w-full`}
                  aria-label="Ward or station"
                >
                  {hotspots.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.ward_name} - AQI {item.current_aqi}
                    </option>
                  ))}
                </select>
                <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
                  <Metric label="Current" value={selected.current_aqi} aqi={selected.current_aqi} />
                  <Metric label="Forecast" value={selected.forecast_aqi} aqi={selected.forecast_aqi} />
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

function Metric({ label, value, aqi }: { label: string; value: string | number; aqi?: number }) {
  return (
    <div className="bg-surface p-3">
      <p className="eyebrow">{label}</p>
      {aqi === undefined ? (
        <p className="mt-1.5 text-lg font-semibold leading-tight text-ink">{value}</p>
      ) : (
        <p
          className="numeric mt-1.5 inline-block rounded-md px-2 py-0.5 text-lg font-bold leading-tight"
          style={{ backgroundColor: aqiColor(aqi), color: AQI_CHIP_INK }}
        >
          {value}
        </p>
      )}
    </div>
  );
}
