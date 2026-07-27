import { ArrowRight, Bot, ChartSpline, Factory, MapPinned, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { AQI_CHIP_INK, aqiColor } from "@/lib/aqi";

const features = [
  {
    title: "Source Attribution",
    icon: Factory,
    copy: "Explainable scoring separates traffic, dust, burning, industry, and stagnant weather — every claim cites the reading behind it."
  },
  {
    title: "AQI Forecasting",
    icon: ChartSpline,
    copy: "A 24-hour curve with a confidence range highlights peak windows before field teams lose time."
  },
  {
    title: "Enforcement Intelligence",
    icon: ShieldCheck,
    copy: "Ranked actions translate air-quality signals into operational priorities with feasibility and impact."
  },
  {
    title: "Intervention Simulator",
    icon: Bot,
    copy: "Before-and-after estimates show expected AQI reduction, confidence, and the population affected."
  }
];

/* Illustrative snapshot for the landing page only — the dashboard reads live. */
const preview = [
  { ward: "Bawana", source: "Waste burning", aqi: 314 },
  { ward: "Wazirpur", source: "Industrial emission", aqi: 302 },
  { ward: "Anand Vihar", source: "Traffic + stagnation", aqi: 286 },
  { ward: "ITO", source: "Traffic", aqi: 238 }
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <section className="relative overflow-hidden border-b border-white/8">
        <div className="grid-texture absolute inset-0" />
        <div className="aurora pointer-events-none absolute -left-40 -top-40 size-[34rem] rounded-full bg-cyan/12 blur-[130px]" />
        <div className="aurora-slow pointer-events-none absolute -right-32 top-16 size-[30rem] rounded-full bg-violet/12 blur-[130px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 md:grid-cols-[1.05fr_0.95fr] md:px-8 md:py-28">
          <div className="reveal reveal-1">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan/25 bg-cyan/10 py-1.5 pl-2 pr-3.5 text-xs font-medium text-cyan-soft">
              <span className="pulse-dot size-1.5 rounded-full bg-cyan" />
              <MapPinned size={13} />
              Delhi smart-city MVP
            </div>

            <h1 className="text-5xl font-bold leading-[1.04] tracking-tight md:text-7xl">
              <span className="text-gradient">AirGuardian</span>
              <span className="block text-ink">AI</span>
            </h1>

            <p className="mt-5 max-w-xl font-display text-lg font-medium tracking-tight text-ink-2 md:text-xl">
              Urban air quality intervention copilot for smart cities
            </p>

            <p className="mt-6 max-w-xl text-base leading-7 text-ink-2">
              Existing dashboards tell officers <em className="not-italic text-ink">what</em> is happening. AirGuardian
              explains <em className="not-italic text-ink">why</em> pollution is rising, <em className="not-italic text-ink">where</em> it
              will peak next, <em className="not-italic text-ink">which</em> source is responsible, and which enforcement
              action should happen first.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="sheen group inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan to-blue px-6 font-semibold text-[#04141A] shadow-[0_10px_30px_-8px_rgba(6,182,212,0.6)] transition hover:brightness-110 active:scale-[0.98]"
              >
                Open Command Centre
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/reports"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/12 px-5 font-medium text-ink-2 transition hover:border-white/25 hover:text-ink"
              >
                View evidence reports
              </Link>
            </div>
          </div>

          <div className="reveal reveal-3 relative">
            <div className="edge-lit lift rounded-2xl border border-white/10 bg-gradient-to-b from-raised/80 to-panel/95 p-5 shadow-[var(--shadow-lift)]">
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow">Priority hotspots</p>
                <span className="inline-flex items-center gap-1.5 text-[0.6875rem] text-ink-3">
                  <span className="pulse-dot size-1.5 rounded-full bg-cyan" />
                  sample snapshot
                </span>
              </div>
              <ul className="grid gap-2.5">
                {preview.map((row) => (
                  <li
                    key={row.ward}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-white/4 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{row.ward}</p>
                      <p className="truncate text-xs text-ink-3">{row.source}</p>
                    </div>
                    <span
                      className="numeric shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-bold"
                      style={{ backgroundColor: aqiColor(row.aqi), color: AQI_CHIP_INK }}
                    >
                      {row.aqi}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-xl border border-cyan/20 bg-cyan/8 p-3.5 text-[0.8125rem] leading-relaxed text-cyan-soft">
                <span className="font-semibold">First action:</span> restrict diesel trucks 8–11 AM near the Anand Vihar
                corridor.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <p className="eyebrow">Capabilities</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-ink">
          From a number on a screen to an action on the ground
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className={`edge-lit lift reveal reveal-${index + 1} group rounded-xl border border-white/8 bg-gradient-to-b from-raised/60 to-panel/90 p-5 hover:border-cyan/25`}
              >
                <span className="grid size-11 place-items-center rounded-xl bg-cyan/10 text-cyan-soft ring-1 ring-cyan/20 transition group-hover:bg-cyan/16">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{feature.copy}</p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
