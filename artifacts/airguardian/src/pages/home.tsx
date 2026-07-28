import { ArrowRight, Bot, ChartSpline, Factory, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { Topbar } from "@/components/layout/Topbar";
import { AQI_CHIP_INK, AQI_SCALE, aqiBand, aqiColor } from "@/lib/aqi";

const features = [
  {
    title: "Source attribution",
    icon: Factory,
    copy: "Explainable scoring separates traffic, dust, burning, industry, and stagnant weather — every claim cites the reading behind it."
  },
  {
    title: "AQI forecasting",
    icon: ChartSpline,
    copy: "A 24-hour curve with a confidence range highlights peak windows before field teams lose time."
  },
  {
    title: "Enforcement intelligence",
    icon: ShieldCheck,
    copy: "Ranked actions translate air-quality signals into operational priorities with feasibility and impact."
  },
  {
    title: "Intervention simulator",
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

const cityAqi = 291;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-page">
      <Topbar />

      {/* Hero — white, so the only saturated thing above the fold is the AQI
          reading itself. */}
      <section className="border-b border-line bg-surface">
        <div className="reveal mx-auto grid max-w-[86rem] items-center gap-10 px-4 py-14 md:grid-cols-[1.05fr_0.95fr] md:px-6 md:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand">
              Delhi smart-city MVP
            </p>

            <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-tight text-ink md:text-[3.25rem]">
              Real-time air quality, with the reason behind it
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-ink-2">
              Existing dashboards tell officers <strong className="font-semibold text-ink">what</strong> is happening.
              AirGuardian explains <strong className="font-semibold text-ink">why</strong> pollution is rising,{" "}
              <strong className="font-semibold text-ink">where</strong> it will peak next,{" "}
              <strong className="font-semibold text-ink">which</strong> source is responsible, and which enforcement
              action should happen first.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-2"
              >
                Open the dashboard
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/reports"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-2 bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-mist"
              >
                View evidence reports
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
              {[
                ["12", "Delhi wards"],
                ["24 h", "Forecast horizon"],
                ["5", "Source categories"]
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="numeric text-2xl font-semibold text-ink">{value}</dt>
                  <dd className="mt-0.5 text-xs text-ink-3">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Live-reading panel, the reference site's centrepiece: one large
              number in its band colour, then the ranked wards beneath it. */}
          <div className="rounded-xl border border-line bg-surface shadow-[var(--shadow-raised)]">
            <div
              className="flex items-center justify-between gap-4 rounded-t-xl px-5 py-5"
              style={{ backgroundColor: aqiColor(cityAqi), color: AQI_CHIP_INK }}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] opacity-75">Delhi city average</p>
                <p className="numeric mt-1 text-5xl font-bold leading-none">{cityAqi}</p>
              </div>
              <span className="rounded-md bg-white/35 px-3 py-1.5 text-sm font-bold">{aqiBand(cityAqi)}</span>
            </div>

            <div className="px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="eyebrow">Priority hotspots</p>
                <span className="inline-flex items-center gap-1.5 text-[0.6875rem] text-ink-3">
                  <span className="size-1.5 rounded-full bg-ink-3" />
                  sample snapshot
                </span>
              </div>
              <ul className="divide-y divide-line">
                {preview.map((row) => (
                  <li key={row.ward} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{row.ward}</p>
                      <p className="truncate text-xs text-ink-3">{row.source}</p>
                    </div>
                    <span
                      className="numeric shrink-0 rounded-md px-2.5 py-1 text-sm font-bold"
                      style={{ backgroundColor: aqiColor(row.aqi), color: AQI_CHIP_INK }}
                    >
                      {row.aqi}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-lg border border-line bg-mist p-3 text-[0.8125rem] leading-relaxed text-ink-2">
                <span className="font-semibold text-ink">First action:</span> restrict diesel trucks 8–11 AM near the
                Anand Vihar corridor.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The published scale, laid out as the reference table it is. */}
      <section className="mx-auto max-w-[86rem] px-4 py-14 md:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">AQI scale (CPCB)</h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-2">
          Every reading in the app is coloured by this scale, so a band colour always means the same thing.
        </p>

        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-mist">
                  <th scope="col" className="eyebrow px-5 py-3">Category</th>
                  <th scope="col" className="eyebrow px-5 py-3">AQI range</th>
                  <th scope="col" className="eyebrow px-5 py-3">Health impact</th>
                </tr>
              </thead>
              <tbody>
                {AQI_SCALE.map((row) => (
                  <tr key={row.band} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5">
                      <span
                        className="inline-block rounded-md px-2.5 py-1 text-xs font-bold"
                        style={{ backgroundColor: aqiColor(row.at), color: AQI_CHIP_INK }}
                      >
                        {row.band}
                      </span>
                    </td>
                    <td className="numeric whitespace-nowrap px-5 py-3.5 font-medium text-ink">{row.range}</td>
                    <td className="px-5 py-3.5 leading-relaxed text-ink-2">{row.health}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[86rem] px-4 py-14 md:px-6">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">
            From a number on a screen to an action on the ground
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="border-t-2 border-ink pt-4">
                  <Icon size={20} className="text-ink-2" />
                  <h3 className="mt-3 text-base font-semibold text-ink">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">{feature.copy}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-page">
        <div className="mx-auto flex max-w-[86rem] flex-col gap-3 px-4 py-8 text-xs text-ink-3 md:flex-row md:items-center md:justify-between md:px-6">
          <p>AirGuardian AI — urban air quality intervention copilot.</p>
          <p>Pollutant readings from Open-Meteo. Ward context is static reference data.</p>
        </div>
      </footer>
    </div>
  );
}
