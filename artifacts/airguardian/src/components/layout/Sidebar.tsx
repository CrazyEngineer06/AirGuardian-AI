import { BarChart3, Bot, FileText, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "wouter";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3, hint: "Live map & forecast" },
  { href: "/copilot", label: "Copilot", icon: Bot, hint: "Actions & simulation" },
  { href: "/reports", label: "Reports", icon: FileText, hint: "Evidence packs" }
];

export function Sidebar() {
  const [pathname] = useLocation();
  return (
    <aside className="no-print flex w-full shrink-0 flex-col gap-6 border-b border-white/8 bg-well/85 p-4 backdrop-blur-xl md:min-h-screen md:w-[17rem] md:border-b-0 md:border-r md:p-5">
      <Link href="/" className="group flex items-center gap-3 rounded-lg p-1 transition hover:bg-white/5">
        <span className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan/25 to-violet/20 text-cyan-soft ring-1 ring-cyan/25">
          <ShieldCheck size={22} />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-[1.0625rem] font-bold tracking-tight text-ink">
            AirGuardian <span className="text-cyan-soft">AI</span>
          </span>
          <span className="block truncate text-xs text-ink-3">Delhi command centre</span>
        </span>
      </Link>

      <nav className="grid gap-1.5">
        <p className="eyebrow px-2 pb-1">Operations</p>
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-gradient-to-r from-cyan/18 to-transparent text-ink"
                  : "text-ink-2 hover:bg-white/6 hover:text-ink"
              }`}
            >
              {active ? (
                <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-cyan shadow-[0_0_12px_rgba(6,182,212,0.9)]" />
              ) : null}
              <Icon size={18} className={active ? "text-cyan-soft" : "text-ink-3 group-hover:text-ink-2"} />
              <span className="min-w-0">
                <span className="block font-medium leading-tight">{link.label}</span>
                <span className="block truncate text-[0.6875rem] leading-tight text-ink-3">{link.hint}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden rounded-xl border border-white/8 bg-panel/60 p-4 md:block">
        <p className="eyebrow">Coverage</p>
        <p className="mt-2 font-display text-2xl font-bold text-ink">12 wards</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-3">
          Pollutants refresh live from Open-Meteo. Ward context is static reference data — see the provenance panel.
        </p>
      </div>
    </aside>
  );
}
