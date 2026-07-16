import { ArrowRight, Bot, ChartSpline, Factory, MapPinned, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

const features = [
  { title: "Source Attribution", icon: Factory, copy: "Explainable scoring separates traffic, dust, burning, industry, and stagnant weather signals." },
  { title: "AQI Forecasting", icon: ChartSpline, copy: "A 24-hour forecast highlights peak windows before field teams lose time." },
  { title: "Enforcement Intelligence", icon: ShieldCheck, copy: "Ranked actions translate air-quality signals into operational priorities." },
  { title: "Intervention Simulator", icon: Bot, copy: "Before-after impact estimates show expected AQI reduction and confidence." }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-navy text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="relative mx-auto grid min-h-[72vh] max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-[1fr_0.9fr] md:px-6">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-cyan/30 bg-cyan/10 px-3 py-2 text-sm text-cyan">
              <MapPinned size={16} />
              Delhi smart-city MVP
            </div>
            <h1 className="max-w-3xl text-5xl font-black tracking-normal md:text-7xl">AirGuardian AI</h1>
            <p className="mt-4 max-w-2xl text-xl text-slate-200">Urban Air Quality Intervention Copilot for Smart Cities</p>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300">
              Existing AQI dashboards tell officers what is happening. AirGuardian AI explains why pollution is rising, where it will peak next, which source is most likely responsible, and which enforcement action should happen first.
            </p>
            <Link href="/dashboard" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-md bg-blue px-5 py-3 font-semibold text-white transition hover:bg-cyan">
              Open Command Center
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#081421]/90 p-4 shadow-glow">
            <div className="grid gap-3">
              {["Anand Vihar", "Wazirpur", "Bawana", "ITO"].map((ward, index) => (
                <div key={ward} className="flex items-center justify-between rounded-md bg-white/5 p-4">
                  <div>
                    <p className="font-semibold">{ward}</p>
                    <p className="text-sm text-slate-400">{index === 0 ? "Traffic + stagnation" : index === 1 ? "Industrial emission" : index === 2 ? "Waste burning" : "Traffic"}</p>
                  </div>
                  <div className={`rounded px-3 py-2 text-sm font-bold text-white ${index < 3 ? "bg-red" : "bg-orange"}`}>AQI {index === 0 ? 286 : index === 1 ? 302 : index === 2 ? 314 : 238}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-md bg-cyan/10 p-4 text-sm text-cyan">Recommended first action: restrict diesel trucks from 8 AM to 11 AM near Anand Vihar corridor.</div>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-10 md:grid-cols-4 md:px-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <article key={feature.title} className="rounded-lg border border-white/10 bg-panel p-5">
              <span className="grid size-10 place-items-center rounded-md bg-cyan/10 text-cyan">
                <Icon size={20} />
              </span>
              <h2 className="mt-4 text-lg font-bold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{feature.copy}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
