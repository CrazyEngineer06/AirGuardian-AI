import { RefreshCw } from "lucide-react";

type Props = {
  lastUpdated: Date | null;
  refreshing: boolean;
  live: boolean;
  observedAt?: string | null;
  onRefresh: () => void;
};

function clockTime(value: Date) {
  return value.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function FreshnessBar({ lastUpdated, refreshing, live, observedAt, onRefresh }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-4 py-2.5 shadow-[var(--shadow-card)]">
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold ${
          live ? "border-green/40 bg-green/10 text-[#15803D]" : "border-yellow/50 bg-yellow/12 text-[#A16207]"
        }`}
      >
        <span
          className={`size-1.5 rounded-full ${live ? "pulse-dot bg-[#15803D]" : "bg-[#A16207]"}`}
          aria-hidden="true"
        />
        {live ? "Live feed" : "Static fallback"}
      </span>

      <span className="text-xs text-ink-2">
        Fetched <span className="numeric font-medium text-ink">{lastUpdated ? clockTime(lastUpdated) : "—"}</span>
      </span>

      {observedAt ? (
        <span className="text-xs text-ink-3">
          Reading <span className="numeric">{observedAt.replace("T", " ")}</span> IST
        </span>
      ) : null}

      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        className="ml-auto inline-flex min-h-9 items-center gap-2 rounded-lg border border-line-2 px-3 text-xs font-semibold text-ink transition-colors hover:bg-mist disabled:opacity-50"
      >
        <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
        {refreshing ? "Refreshing" : "Refresh now"}
      </button>
    </div>
  );
}
