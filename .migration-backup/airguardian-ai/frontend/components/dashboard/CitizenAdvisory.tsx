"use client";

import { Languages } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Advisory, Hotspot } from "@/types";

export function CitizenAdvisory({ selected }: { selected: Hotspot }) {
  const [language, setLanguage] = useState("English");
  const [advisory, setAdvisory] = useState<Advisory | null>(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setAdvisory(await api.generateAdvisory({ grid_id: selected.id, language }));
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <select value={language} onChange={(event) => setLanguage(event.target.value)} className="min-h-10 rounded-md border border-white/10 bg-[#0f172a] px-3 text-sm text-white">
          <option>English</option>
          <option>Hindi</option>
        </select>
        <Button onClick={generate} disabled={loading}>
          <Languages size={17} />
          {loading ? "Generating" : "Generate advisory"}
        </Button>
      </div>
      {advisory ? (
        <div className="rounded-lg border border-cyan/20 bg-cyan/10 p-4">
          <p className="text-sm font-semibold text-cyan">{advisory.short_alert}</p>
          <p className="mt-2 text-sm leading-6 text-slate-100">{advisory.advisory}</p>
        </div>
      ) : (
        <p className="rounded-md bg-white/5 p-3 text-sm text-slate-400">Generate a practical citizen health message for {selected.ward_name}.</p>
      )}
    </div>
  );
}
