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
      accent: aqiColor(summary.average_aqi)
    },
    { label: "Critical hotspots", value: summary.hotspots, note: "forecast ≥ 200", icon: Flame },
    { label: "Highest risk", value: summary.highest_risk_ward, note: "by priority score", icon: MapPin },
    { label: "Dominant source", value: summary.dominant_source, note: "across all wards", icon: Wind },
    { label: "Forecast peak", value: summary.forecast_peak_time, note: "next 24 hours", icon: Radio },
    { label: "Active advisories", value: summary.active_alerts, note: "very poor or worse", icon: AlertTriangle }
  ];

  return (
    /* One bordered strip rather than six floating cards — the tiles read as a
       single row of city stats, which is what they are. The gap-px over a line
       fill draws the hairlines, so they stay correct at every breakpoint. */
    <section className="grid gap-px overflow-hidden rounded-xl border border-line bg-line shadow-[var(--shadow-card)] sm:grid-cols-2 xl:grid-cols-6">
      {items.map((item) => {
        const Icon = item.icon;
        const isLong = typeof item.value === "string" && item.value.length > 12;
        return (
          <article key={item.label} className="relative bg-surface p-4">
            {item.accent ? (
              <span className="absolute inset-y-4 left-0 w-[3px] rounded-r" style={{ backgroundColor: item.accent }} />
            ) : null}
            <div className="flex items-start justify-between gap-2">
              <p className="eyebrow">{item.label}</p>
              <Icon size={14} className="shrink-0 text-ink-3" />
            </div>
            <p
              className={`numeric mt-2 font-semibold leading-tight tracking-tight text-ink ${
                isLong ? "text-base" : "text-[1.625rem]"
              }`}
            >
              {item.value}
            </p>
            <p className="mt-0.5 text-[0.6875rem] text-ink-3">{item.note}</p>
          </article>
        );
      })}
    </section>
  );
}
