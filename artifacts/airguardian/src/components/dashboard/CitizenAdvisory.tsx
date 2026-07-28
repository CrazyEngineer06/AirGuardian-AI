import { Languages } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { fieldClass } from "@/lib/utils";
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
        <select
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          className={fieldClass}
          aria-label="Advisory language"
        >
          <option>English</option>
          <option>Hindi</option>
        </select>
        <Button onClick={generate} disabled={loading}>
          <Languages size={17} />
          {loading ? "Generating" : "Generate advisory"}
        </Button>
      </div>
      {advisory ? (
        <div className="rounded-lg border-l-2 border-brand bg-brand-soft p-4">
          <p className="text-sm font-semibold text-ink">{advisory.short_alert}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{advisory.advisory}</p>
        </div>
      ) : (
        <p className="rounded-lg border border-line bg-mist p-3.5 text-sm leading-relaxed text-ink-2">
          Generate a practical citizen health message for {selected.ward_name}.
        </p>
      )}
    </div>
  );
}
