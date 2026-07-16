import { Gauge } from "lucide-react";

import type { Attribution } from "@/types";

export function SourceAttributionCard({ attribution }: { attribution: Attribution }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-slate-400">Primary source</p>
          <h3 className="text-xl font-bold text-white">{attribution.primary_source}</h3>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md border border-cyan/30 bg-cyan/10 px-3 py-2 text-sm text-cyan">
          <Gauge size={16} />
          {Math.round(attribution.confidence * 100)}%
        </span>
      </div>
      <div className="space-y-3">
        {Object.entries(attribution.source_scores).map(([source, score]) => (
          <div key={source}>
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>{source}</span>
              <span>{Math.round(score * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10">
              <div className="h-2 rounded-full bg-cyan" style={{ width: `${Math.max(6, score * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <ul className="space-y-2 text-sm text-slate-300">
        {attribution.evidence.map((item) => (
          <li key={item} className="rounded-md bg-white/5 p-3">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
