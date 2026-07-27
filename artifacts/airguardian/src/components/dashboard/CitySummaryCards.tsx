import { AlertTriangle, Flame, MapPin, Radio, TrendingUp, Wind } from "lucide-react";
import { aqiBand, aqiColor } from "@/lib/aqi";
import type { DashboardSummary } from "@/types";

export function CitySummaryCards({ summary }: { summary: DashboardSummary }) {
  const items = [
    {
      label: "Average AQI",
      value: summary.average_aqi,
      note: aqiBand(summary.average_aqi),
      icon: TrendingUp,
      accent: aqiColor(summary.average_aqi),
      numeric: true
    },
    { label: "Critical hotspots", value: summary.hotspots, note: "forecast ≥ 200", icon: Flame, numeric: true },
    { label: "Highest risk", value: summary.highest_risk_ward, note: "by priority score", icon: MapPin },
    { label: "Dominant source", value: summary.dominant_source, note: "across all wards", icon: Wind },
    { label: "Forecast peak", value: summary.forecast_peak_time, note: "next 24 hours", icon: Radio },
    { label: "Active advisories", value: summary.active_alerts, note: "very poor or worse", icon: AlertTriangle, numeric: true }
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      {items.map((item) => {
        const Icon = item.icon;
        const isLong = typeof item.value === "string" && item.value.length > 12;
        return (
          <article
            key={item.label}
            className="edge-lit group relative overflow-hidden rounded-xl border border-white/8 bg-gradient-to-b from-raised/70 to-panel/90 p-4 shadow-[var(--shadow-panel)] transition-colors hover:border-cyan/25"
          >
            {item.accent ? (
              <span
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, transparent, ${item.accent}, transparent)` }}
              />
            ) : null}
            <div className="flex items-start justify-between gap-2">
              <p className="eyebrow">{item.label}</p>
              <Icon size={15} className="shrink-0 text-ink-3 transition-colors group-hover:text-cyan-soft" />
            </div>
            {/* Figures stay in the body sans with proportional digits — a display
                face or tabular figures both read as decoration at this size. */}
            <p
              className={`mt-2.5 font-sans font-semibold leading-tight tracking-tight text-ink ${
                isLong ? "text-lg" : "text-[1.75rem]"
              }`}
              style={item.accent ? { color: item.accent } : undefined}
            >
              {item.value}
            </p>
            <p className="mt-1 text-[0.6875rem] text-ink-3">{item.note}</p>
          </article>
        );
      })}
    </section>
  );
}
