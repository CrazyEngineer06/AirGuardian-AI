"use client";

import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatHour } from "@/lib/aqi";
import type { ForecastPoint } from "@/types";

export function ForecastChart({ forecast }: { forecast: ForecastPoint[] }) {
  const data = forecast.map((point) => ({ ...point, hour: formatHour(point.timestamp) }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ left: -12, right: 12, top: 10, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
          <XAxis dataKey="hour" stroke="#94a3b8" tick={{ fontSize: 11 }} minTickGap={18} />
          <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)", color: "#fff" }} />
          <Area type="monotone" dataKey="confidence_high" stroke="none" fill="#2563EB" fillOpacity={0.12} />
          <Line type="monotone" dataKey="predicted_aqi" name="Predicted AQI" stroke="#06B6D4" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey="baseline_aqi" name="Persistence baseline" stroke="#EAB308" strokeDasharray="5 5" dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
