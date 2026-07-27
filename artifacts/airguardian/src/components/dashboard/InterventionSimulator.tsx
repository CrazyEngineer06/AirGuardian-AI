import { PlayCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { AQI_CHIP_INK, aqiColor } from "@/lib/aqi";
import type { Hotspot, Recommendation, SimulationResult } from "@/types";

const fieldClass =
  "min-h-10 rounded-lg border border-white/12 bg-well px-3 text-sm text-ink transition focus:border-cyan/50 focus:outline-none focus:ring-2 focus:ring-cyan/25";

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

  return (
    <div className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-[1fr_120px_auto]">
        <select
          value={actionId}
          onChange={(event) => setActionId(event.target.value)}
          className={fieldClass}
          aria-label="Intervention"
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
          className={`${fieldClass} numeric`}
          aria-label="Duration in hours"
        />
        <Button onClick={runSimulation} disabled={loading || recommendations.length === 0}>
          <PlayCircle size={17} />
          {loading ? "Running" : "Run"}
        </Button>
      </div>

      {result ? (
        <div className="space-y-3">
          {/* Before → after is the whole point, so show it as one comparison
              rather than four equal tiles. */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/8 bg-white/3 p-4">
            <Reading label="Forecast peak" value={result.forecast_aqi} />
            <span className="text-2xl leading-none text-ink-3" aria-hidden="true">
              →
            </span>
            <Reading label="After action" value={result.after_action_aqi} />
            <div className="ml-auto text-right">
              <p className="numeric text-2xl font-semibold leading-none text-green">−{result.expected_reduction}</p>
              <p className="mt-1 text-[0.625rem] uppercase tracking-wider text-ink-3">
                AQI · {Math.round(result.confidence * 100)}% confidence
              </p>
            </div>
          </div>
          <p className="rounded-lg border border-white/6 bg-white/4 p-3 text-sm leading-relaxed text-ink-2">
            {result.reason}
          </p>
          <p className="text-xs text-ink-3">
            Affected population: <span className="text-ink-2">{result.affected_population_category}</span>
          </p>
        </div>
      ) : (
        <p className="rounded-lg border border-white/6 bg-white/4 p-3.5 text-sm leading-relaxed text-ink-2">
          Select an intervention for <span className="text-ink">{selected.ward_name}</span> and run the impact simulator.
        </p>
      )}
    </div>
  );
}

function Reading({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-[0.625rem] uppercase tracking-wider text-ink-3">{label}</p>
      <p
        className="numeric mt-1.5 inline-block rounded-lg px-2.5 py-1 text-lg font-bold leading-none"
        style={{ backgroundColor: aqiColor(value), color: AQI_CHIP_INK }}
      >
        {value}
      </p>
    </div>
  );
}
