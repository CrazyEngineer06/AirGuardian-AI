"use client";

import { PlayCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Hotspot, Recommendation, SimulationResult } from "@/types";

export function InterventionSimulator({
  selected,
  recommendations,
  onResult
}: {
  selected: Hotspot;
  recommendations: Recommendation[];
  onResult?: (result: SimulationResult) => void;
}) {
  const [actionId, setActionId] = useState(recommendations[0]?.action_id || "public_health_advisory");
  const [duration, setDuration] = useState(4);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActionId(recommendations[0]?.action_id || "public_health_advisory");
    setResult(null);
  }, [recommendations, selected.id]);

  async function runSimulation() {
    setLoading(true);
    const response = await api.simulateIntervention({ grid_id: selected.id, action_id: actionId, duration_hours: duration });
    setResult(response);
    onResult?.(response);
    setLoading(false);
  }

  const visibleResult = result;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_140px_auto]">
        <select
          value={actionId}
          onChange={(event) => setActionId(event.target.value)}
          className="min-h-10 rounded-md border border-white/10 bg-[#0f172a] px-3 text-sm text-white"
        >
          {recommendations.map((item) => (
            <option key={item.action_id} value={item.action_id}>
              {item.action_title}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          max={24}
          value={duration}
          onChange={(event) => setDuration(Number(event.target.value))}
          className="min-h-10 rounded-md border border-white/10 bg-[#0f172a] px-3 text-sm text-white"
          aria-label="Duration in hours"
        />
        <Button onClick={runSimulation} disabled={loading || recommendations.length === 0}>
          <PlayCircle size={17} />
          {loading ? "Running" : "Run"}
        </Button>
      </div>
      {visibleResult ? (
        <div className="grid gap-3 sm:grid-cols-4">
          <Metric label="Before" value={visibleResult.forecast_aqi} />
          <Metric label="After" value={visibleResult.after_action_aqi} />
          <Metric label="Reduction" value={visibleResult.expected_reduction} />
          <Metric label="Confidence" value={`${Math.round(visibleResult.confidence * 100)}%`} />
          <p className="rounded-md bg-white/5 p-3 text-sm text-slate-300 sm:col-span-4">{visibleResult.reason}</p>
        </div>
      ) : (
        <p className="rounded-md bg-white/5 p-3 text-sm text-slate-400">Select an intervention for {selected.ward_name} and run the impact simulator.</p>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-md bg-white/5 p-3">
      <p className="text-xs uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
