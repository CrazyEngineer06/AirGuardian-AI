import { CheckCircle2 } from "lucide-react";

import type { Recommendation } from "@/types";

export function RecommendationPanel({ recommendations }: { recommendations: Recommendation[] }) {
  return (
    <div className="grid gap-3">
      {recommendations.slice(0, 3).map((item) => (
        <article key={item.action_id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h4 className="font-semibold text-white">{item.action_title}</h4>
              <p className="mt-1 text-sm text-slate-400">{item.description}</p>
            </div>
            <span className="rounded-md bg-blue px-2 py-1 text-sm font-bold text-white">{item.priority_score}</span>
          </div>
          <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-3">
            <span>Reduction: {item.expected_reduction} AQI</span>
            <span>Feasibility: {item.feasibility}</span>
            <span>Best: {item.best_time_window}</span>
          </div>
          <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
            <CheckCircle2 className="mt-0.5 shrink-0 text-green" size={15} />
            {item.evidence[0] || "Recommended by source attribution and exposure priority."}
          </div>
        </article>
      ))}
    </div>
  );
}
