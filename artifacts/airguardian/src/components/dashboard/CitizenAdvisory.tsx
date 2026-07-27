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
        <select value={language} onChange={(event) => setLanguage(event.target.value)} className="min-h-10 rounded-lg border border-white/12 bg-well px-3 text-sm text-ink transition focus:border-cyan/50 focus:outline-none focus:ring-2 focus:ring-cyan/25">
          <option>English</option>
          <option>Hindi</option>
        </select>
        <Button onClick={generate} disabled={loading}>
          <Languages size={17} />
          {loading ? "Generating" : "Generate advisory"}
        </Button>
      </div>
      {advisory ? (
        <div className="rounded-xl border border-cyan/20 bg-cyan/8 p-4">
          <p className="text-sm font-semibold text-cyan-soft">{advisory.short_alert}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{advisory.advisory}</p>
        </div>
      ) : (
        <p className="rounded-lg border border-white/6 bg-white/4 p-3.5 text-sm leading-relaxed text-ink-2">Generate a practical citizen health message for {selected.ward_name}.</p>
      )}
    </div>
  );
}
