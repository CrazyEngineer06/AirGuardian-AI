import { CheckCircle2, Clock, Gauge, TrendingDown } from "lucide-react";
import type { Recommendation } from "@/types";

const feasibilityTint: Record<string, string> = {
  High: "border-green/30 bg-green/12 text-green",
  Medium: "border-yellow/30 bg-yellow/12 text-yellow",
  Low: "border-orange/30 bg-orange/12 text-orange"
};

export function RecommendationPanel({ recommendations }: { recommendations: Recommendation[] }) {
  return (
    <ol className="grid gap-3">
      {recommendations.slice(0, 3).map((item, index) => (
        <li
          key={item.action_id}
          className={`rounded-xl border p-4 transition-colors ${
            index === 0 ? "border-cyan/25 bg-cyan/6" : "border-white/8 bg-white/3 hover:border-white/15"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {index === 0 ? <p className="eyebrow mb-1 text-cyan-soft">Do this first</p> : null}
              <h4 className="text-[0.9375rem] font-semibold leading-snug text-ink">{item.action_title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{item.description}</p>
            </div>
            <div className="shrink-0 text-right">
              <span className="numeric block text-xl font-semibold leading-none text-cyan-soft">
                {item.priority_score}
              </span>
              <span className="mt-1 block text-[0.625rem] uppercase tracking-wider text-ink-3">priority</span>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-ink-2">
              <TrendingDown size={12} className="text-green" />
              <span className="numeric">−{item.expected_reduction}</span> AQI
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                feasibilityTint[item.feasibility] ?? "border-white/10 bg-white/4 text-ink-2"
              }`}
            >
              <Gauge size={12} />
              {item.feasibility} feasibility
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-ink-2">
              <Clock size={12} className="text-ink-3" />
              {item.best_time_window}
            </span>
          </div>

          <p className="mt-3 flex items-start gap-2 border-t border-white/6 pt-3 text-xs leading-relaxed text-ink-3">
            <CheckCircle2 className="mt-0.5 shrink-0 text-green" size={13} />
            {item.evidence[0] || "Recommended by source attribution and exposure priority."}
          </p>
        </li>
      ))}
    </ol>
  );
}
