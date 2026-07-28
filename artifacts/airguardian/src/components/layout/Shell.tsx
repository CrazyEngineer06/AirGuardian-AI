import type { ReactNode } from "react";
import { Topbar } from "./Topbar";

/**
 * Page frame. The title block sits in the content column rather than in the
 * sticky header, so the header stays a thin, constant strip while scrolling.
 */
export function Shell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-page">
      <Topbar />
      <main className="mx-auto max-w-[86rem] px-4 py-6 md:px-6 md:py-8">
        <div className="no-print mb-6">
          <h1 className="text-[1.625rem] font-semibold tracking-tight text-ink md:text-3xl">{title}</h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-2">{subtitle}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
