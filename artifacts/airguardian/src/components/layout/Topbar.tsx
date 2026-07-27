import { Activity, Clock, RadioTower } from "lucide-react";

const chips = [
  { icon: RadioTower, label: "Realtime AQI feed" },
  { icon: Activity, label: "12 Delhi wards" },
  { icon: Clock, label: "24h forecast" }
];

export function Topbar({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-white/8 bg-navy/70 backdrop-blur-xl">
      <div className="flex flex-col justify-between gap-4 px-4 py-5 md:flex-row md:items-end md:px-7">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink md:text-[1.75rem]">{title}</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-2">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => {
            const Icon = chip.icon;
            return (
              <span
                key={chip.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-1.5 text-xs font-medium text-ink-2"
              >
                <Icon size={13} className="text-cyan-soft" />
                {chip.label}
              </span>
            );
          })}
        </div>
      </div>
    </header>
  );
}
