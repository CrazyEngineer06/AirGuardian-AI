import { AlertTriangle, Flame, MapPin, Radio, TrendingUp, Wind } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { DashboardSummary } from "@/types";

const icons = [TrendingUp, Flame, MapPin, Wind, Radio, AlertTriangle];

export function CitySummaryCards({ summary }: { summary: DashboardSummary }) {
  const items = [
    { label: "Average AQI", value: summary.average_aqi },
    { label: "Critical hotspots", value: summary.hotspots },
    { label: "Highest risk", value: summary.highest_risk_ward },
    { label: "Dominant source", value: summary.dominant_source },
    { label: "Forecast peak", value: summary.forecast_peak_time },
    { label: "Active advisories", value: summary.active_alerts }
  ];
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      {items.map((item, index) => {
        const Icon = icons[index];
        return (
          <Card key={item.label}>
            <CardContent className="flex min-h-24 items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">{item.label}</p>
                <p className="mt-2 text-2xl font-bold text-white">{item.value}</p>
              </div>
              <span className="grid size-10 place-items-center rounded-md bg-cyan/10 text-cyan">
                <Icon size={19} />
              </span>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
