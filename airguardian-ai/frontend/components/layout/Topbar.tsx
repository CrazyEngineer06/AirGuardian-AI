import { Activity, Clock, RadioTower } from "lucide-react";

export function Topbar({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="no-print flex flex-col justify-between gap-3 border-b border-white/10 bg-navy/80 px-4 py-4 backdrop-blur md:flex-row md:items-center md:px-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <p className="text-sm text-slate-400">{subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-2 text-xs text-slate-300">
        <span className="inline-flex items-center gap-2 rounded-md border border-white/10 px-3 py-2">
          <RadioTower size={14} /> Realtime AQI feed
        </span>
        <span className="inline-flex items-center gap-2 rounded-md border border-white/10 px-3 py-2">
          <Activity size={14} /> 12 Delhi stations
        </span>
        <span className="inline-flex items-center gap-2 rounded-md border border-white/10 px-3 py-2">
          <Clock size={14} /> 24h forecast
        </span>
      </div>
    </header>
  );
}
