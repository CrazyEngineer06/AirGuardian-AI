import { CircleAlert, Radio } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Provenance } from "@/types";

function isLive(source: string) {
  return /live|API$|Open-Meteo|Overpass/i.test(source) && !/static|unavailable|fallback/i.test(source);
}

function Row({ label, source }: { label: string; source: string }) {
  const live = isLive(source);
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/6 py-2.5 last:border-0">
      <span className="text-sm text-ink-2">{label}</span>
      <span className="flex items-center gap-2.5">
        <span className={`text-xs ${live ? "text-ink-3" : "text-yellow/85"}`}>{source}</span>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[0.625rem] font-bold uppercase tracking-wider ${
            live ? "border-green/30 bg-green/12 text-green" : "border-yellow/30 bg-yellow/12 text-yellow"
          }`}
        >
          {live ? "Live" : "Static"}
        </span>
      </span>
    </div>
  );
}

export function DataProvenance({ provenance }: { provenance: Provenance }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Radio size={17} className="text-cyan-soft" />
          Data provenance
        </CardTitle>
        <CardDescription>Which inputs are measured live and which are static reference values.</CardDescription>
      </CardHeader>
      <CardContent>
        <Row label="Pollutants (PM2.5, PM10, NO₂, SO₂, CO, O₃, AQI)" source={provenance.pollutants} />
        <Row label="Road congestion" source={provenance.road_density} />
        <Row label="Construction activity" source={provenance.construction_score} />
        <Row label="Industrial land use" source={provenance.industrial_score} />
        <Row label="Fire detections" source={provenance.fire_count} />
        <Row label="Population vulnerability" source={provenance.population_risk_score} />
        <p className="mt-4 flex gap-2.5 rounded-lg border border-yellow/20 bg-yellow/8 p-3 text-xs leading-relaxed text-yellow/90">
          <CircleAlert size={15} className="mt-0.5 shrink-0" />
          <span>{provenance.spatial_resolution}</span>
        </p>
      </CardContent>
    </Card>
  );
}
