import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatHour } from "@/lib/aqi";
import type { ForecastPoint } from "@/types";

/* Series colours are validated against the panel surface (#0E1626) — see the
   dataviz palette check. Do not swap for brighter tones without re-running it. */
const PREDICTED = "#22A5C4";
const BASELINE = "#D97706";

type Row = ForecastPoint & { hour: string; band: [number, number] };

function ForecastTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const row: Row = payload[0].payload;
  return (
    <div className="rounded-lg border border-white/12 bg-raised/95 px-3 py-2.5 shadow-xl backdrop-blur">
      <p className="font-display text-xs font-semibold tracking-wide text-ink">{label}</p>
      <dl className="mt-2 space-y-1 text-xs">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: PREDICTED }} />
          <dt className="text-ink-2">Predicted</dt>
          <dd className="numeric ml-auto font-semibold text-ink">{row.predicted_aqi}</dd>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: BASELINE }} />
          <dt className="text-ink-2">Baseline</dt>
          <dd className="numeric ml-auto font-semibold text-ink">{row.baseline_aqi}</dd>
        </div>
        <div className="flex items-center gap-2 border-t border-white/8 pt-1">
          <dt className="text-ink-3">Confidence</dt>
          <dd className="numeric ml-auto text-ink-2">
            {row.confidence_low}–{row.confidence_high}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function ForecastChart({ forecast }: { forecast: ForecastPoint[] }) {
  const data: Row[] = forecast.map((point) => ({
    ...point,
    hour: formatHour(point.timestamp),
    // A range area: the band spans low→high. A plain `confidence_high` area
    // would shade from zero upward, overstating the interval enormously.
    band: [point.confidence_low, point.confidence_high]
  }));

  return (
    <figure className="m-0 flex h-full flex-col">
      <figcaption className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="inline-flex items-center gap-2 text-xs text-ink-2">
          <span className="h-0.5 w-5 rounded-full" style={{ background: PREDICTED }} />
          Predicted AQI
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-ink-2">
          <span
            className="h-0.5 w-5 rounded-full"
            style={{ background: `repeating-linear-gradient(90deg, ${BASELINE} 0 5px, transparent 5px 9px)` }}
          />
          Persistence baseline
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-ink-3">
          <span className="h-2.5 w-5 rounded-sm" style={{ background: PREDICTED, opacity: 0.18 }} />
          Confidence range
        </span>
      </figcaption>

      <div className="min-h-72 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ left: -14, right: 10, top: 6, bottom: 0 }}>
            <defs>
              <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PREDICTED} stopOpacity={0.26} />
                <stop offset="100%" stopColor={PREDICTED} stopOpacity={0.06} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(148,180,220,0.09)" vertical={false} />
            <XAxis
              dataKey="hour"
              stroke="rgba(148,180,220,0.22)"
              tick={{ fontSize: 11, fill: "#6F8299" }}
              tickLine={false}
              minTickGap={22}
            />
            {/* AQI never sits near zero in Delhi, and a forced 0 baseline
                squeezed the whole curve into the top third of the plot.
                A padded data-driven domain keeps the shape readable; the
                axis is labelled so the truncation is explicit. */}
            <YAxis
              stroke="rgba(148,180,220,0.22)"
              tick={{ fontSize: 11, fill: "#6F8299" }}
              tickLine={false}
              axisLine={false}
              width={46}
              domain={[
                (min: number) => Math.max(0, Math.floor((min - 25) / 10) * 10),
                (max: number) => Math.ceil((max + 25) / 10) * 10
              ]}
            />
            <Tooltip content={<ForecastTooltip />} cursor={{ stroke: "rgba(148,180,220,0.28)", strokeWidth: 1 }} />
            <Area type="monotone" dataKey="band" stroke="none" fill="url(#bandFill)" isAnimationActive={false} />
            <Line
              type="monotone"
              dataKey="baseline_aqi"
              name="Persistence baseline"
              stroke={BASELINE}
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="predicted_aqi"
              name="Predicted AQI"
              stroke={PREDICTED}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: PREDICTED, stroke: "#0E1626", strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
