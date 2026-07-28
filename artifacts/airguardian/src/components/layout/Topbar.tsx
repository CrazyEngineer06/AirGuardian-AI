import { BarChart3, Bot, FileText, MapPin } from "lucide-react";
import { Link, useLocation } from "wouter";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/copilot", label: "Copilot", icon: Bot },
  { href: "/reports", label: "Reports", icon: FileText }
];

/** Wordmark — used in the header and on the landing page. */
export function Wordmark() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-md bg-brand text-[0.8125rem] font-bold text-white">
        AG
      </span>
      <span className="text-[1.0625rem] font-semibold tracking-tight text-ink">AirGuardian</span>
    </Link>
  );
}

/**
 * Global header: wordmark, three sections, and the city the data covers.
 * Horizontal because the app only has three places to be — a permanent rail
 * is a lot of furniture for three links.
 */
export function Topbar() {
  const [pathname] = useLocation();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-[86rem] items-center gap-4 px-4 md:gap-6 md:px-6">
        <Wordmark />

        <nav className="flex h-full items-stretch gap-1 overflow-x-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-2.5 text-sm font-medium transition-colors md:px-3 ${
                  active
                    ? "border-brand text-brand"
                    : "border-transparent text-ink-2 hover:border-line-2 hover:text-ink"
                }`}
              >
                <Icon size={16} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-line bg-mist px-3 py-1.5 text-xs font-medium text-ink-2 sm:inline-flex">
          <MapPin size={13} className="text-ink-3" />
          Delhi · 12 wards
        </span>
      </div>
    </header>
  );
}
