import { Gauge } from "lucide-react";
import type { Attribution } from "@/types";

export function SourceAttributionCard({ attribution }: { attribution: Attribution }) {
  const ranked = Object.entries(attribution.source_scores).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">Primary source</p>
          <h3 className="mt-1 truncate text-lg font-semibold text-ink">{attribution.primary_source}</h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-mist px-3 py-1.5 text-sm font-semibold text-ink">
          <Gauge size={15} className="text-ink-3" />
          <span className="numeric">{Math.round(attribution.confidence * 100)}%</span>
        </span>
      </div>

      <div className="space-y-2.5">
        {ranked.map(([source, score], index) => {
          const leading = index === 0;
          return (
            <div key={source}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
                <span className={leading ? "font-medium text-ink" : "text-ink-2"}>{source}</span>
                <span className={`numeric ${leading ? "font-semibold text-ink" : "text-ink-3"}`}>
                  {Math.round(score * 100)}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-mist-2">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${
                    leading ? "bg-brand" : "bg-line-2"
                  }`}
                  style={{ width: `${Math.max(3, score * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {attribution.evidence.length ? (
        <div>
          <p className="eyebrow mb-2">Evidence</p>
          <ul className="space-y-2">
            {attribution.evidence.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-line bg-mist p-3 text-[0.8125rem] leading-relaxed text-ink-2"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
