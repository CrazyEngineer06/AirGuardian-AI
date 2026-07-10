"use client";

import { BarChart3, Bot, FileText, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/copilot", label: "Copilot", icon: Bot },
  { href: "/reports", label: "Reports", icon: FileText }
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="no-print flex w-full shrink-0 flex-col gap-5 border-b border-white/10 bg-[#081421] p-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <Link href="/" className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-md bg-cyan/15 text-cyan">
          <ShieldCheck size={22} />
        </span>
        <span>
          <span className="block text-lg font-bold text-white">AirGuardian AI</span>
          <span className="text-xs text-slate-400">Delhi command center</span>
        </span>
      </Link>
      <nav className="grid gap-2 md:mt-4">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                active ? "bg-blue text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
