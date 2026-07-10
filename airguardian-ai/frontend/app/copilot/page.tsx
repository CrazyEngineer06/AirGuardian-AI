"use client";

import { useEffect, useState } from "react";

import { CitizenAdvisory } from "@/components/dashboard/CitizenAdvisory";
import { InterventionSimulator } from "@/components/dashboard/InterventionSimulator";
import { RecommendationPanel } from "@/components/dashboard/RecommendationPanel";
import { SourceAttributionCard } from "@/components/dashboard/SourceAttributionCard";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/state";
import { api } from "@/lib/api";
import type { Attribution, Hotspot, Recommendation } from "@/types";

export default function CopilotPage() {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [selectedId, setSelectedId] = useState("anand_vihar");
  const [attribution, setAttribution] = useState<Attribution | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getHotspots()
      .then((items) => {
        setHotspots(items);
        setSelectedId(items[0]?.id || "anand_vihar");
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    Promise.all([api.getAttribution(selectedId), api.getRecommendations(selectedId)])
      .then(([attributionData, recommendationsData]) => {
        setAttribution(attributionData);
        setRecommendations(recommendationsData);
      })
      .catch((err: Error) => setError(err.message));
  }, [selectedId]);

  const selected = hotspots.find((item) => item.id === selectedId) || hotspots[0];

  return (
    <Shell title="Intervention Copilot" subtitle="Select a ward, compare actions, simulate AQI impact, and issue a citizen advisory.">
      {error ? <ErrorState message={`API unavailable: ${error}`} /> : null}
      {!selected ? (
        <LoadingState />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">Ward / station</h2>
              </CardHeader>
              <CardContent>
                <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="w-full min-h-11 rounded-md border border-white/10 bg-[#0f172a] px-3 text-sm text-white">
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
                <h2 className="text-lg font-bold text-white">Primary source</h2>
              </CardHeader>
              <CardContent>{attribution ? <SourceAttributionCard attribution={attribution} /> : <LoadingState label="Loading attribution..." />}</CardContent>
            </Card>
          </div>
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">Recommended actions</h2>
              </CardHeader>
              <CardContent>{recommendations.length ? <RecommendationPanel recommendations={recommendations} /> : <LoadingState label="Loading actions..." />}</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">Intervention simulator</h2>
              </CardHeader>
              <CardContent>
                <InterventionSimulator selected={selected} recommendations={recommendations} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold text-white">Citizen health advisory</h2>
              </CardHeader>
              <CardContent>
                <CitizenAdvisory selected={selected} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </Shell>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md bg-white/5 p-3">
      <p className="text-xs uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
    </div>
  );
}
