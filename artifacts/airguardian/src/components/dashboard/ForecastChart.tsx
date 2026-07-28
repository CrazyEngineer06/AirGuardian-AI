import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatHour } from "@/lib/aqi";
import type { ForecastPoint } from "@/types";

/* Series colours are set against the white card surface — both clear 4.5:1 as
   line strokes and stay distinguishable in greyscale (blue reads darker than
   the amber). Neither collides with an AQI band hue. */
const PREDICTED = "#0B57D0";
const BASELINE = "#B45309";

type Row = ForecastPoint & { hour: string; band: [number, number] };

function ForecastTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const row: Row = payload[0].payload;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2.5 shadow-[var(--shadow-overlay)]">
      <p className="text-xs font-semibold text-ink">{label}</p>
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
        <div className="flex items-center gap-2 border-t border-line pt-1">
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
          <span className="h-2.5 w-5 rounded-sm" style={{ background: PREDICTED, opacity: 0.16 }} />
          Confidence range
        </span>
      </figcaption>

      <div className="min-h-72 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ left: -14, right: 10, top: 6, bottom: 0 }}>
            <defs>
              <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PREDICTED} stopOpacity={0.2} />
                <stop offset="100%" stopColor={PREDICTED} stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#EDF1F7" vertical={false} />
            <XAxis
              dataKey="hour"
              stroke="#CBD5E1"
              tick={{ fontSize: 11, fill: "#7A8AA0" }}
              tickLine={false}
              minTickGap={22}
            />
            {/* AQI never sits near zero in Delhi, and a forced 0 baseline
                squeezed the whole curve into the top third of the plot.
                A padded data-driven domain keeps the shape readable; the
                axis is labelled so the truncation is explicit. */}
            <YAxis
              stroke="#CBD5E1"
              tick={{ fontSize: 11, fill: "#7A8AA0" }}
              tickLine={false}
              axisLine={false}
              width={46}
              domain={[
                (min: number) => Math.max(0, Math.floor((min - 25) / 10) * 10),
                (max: number) => Math.ceil((max + 25) / 10) * 10
              ]}
            />
            <Tooltip content={<ForecastTooltip />} cursor={{ stroke: "#CBD5E1", strokeWidth: 1 }} />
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
              activeDot={{ r: 5, fill: PREDICTED, stroke: "#FFFFFF", strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
