import type { ReactNode } from "react";

import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function Shell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-navy">
      <div className="flex flex-col md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Topbar title={title} subtitle={subtitle} />
          <div className="p-4 md:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
