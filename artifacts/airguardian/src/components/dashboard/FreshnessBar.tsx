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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/8 bg-gradient-to-r from-raised/60 to-panel/70 px-4 py-2.5">
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold ${
          live ? "border-green/30 bg-green/12 text-green" : "border-yellow/30 bg-yellow/12 text-yellow"
        }`}
      >
        <span className={`size-1.5 rounded-full ${live ? "pulse-dot bg-green" : "bg-yellow"}`} aria-hidden="true" />
        {live ? "Live feed" : "Static fallback"}
      </span>

      <span className="text-xs text-ink-2">
        Fetched <span className="numeric font-mono text-ink">{lastUpdated ? clockTime(lastUpdated) : "—"}</span>
      </span>

      {observedAt ? (
        <span className="text-xs text-ink-3">
          Reading <span className="numeric font-mono">{observedAt.replace("T", " ")}</span> IST
        </span>
      ) : null}

      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        className="ml-auto inline-flex min-h-9 items-center gap-2 rounded-lg border border-white/12 px-3 text-xs font-semibold text-ink-2 transition hover:border-cyan/35 hover:text-ink disabled:opacity-50"
      >
        <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
        {refreshing ? "Refreshing" : "Refresh now"}
      </button>
    </div>
  );
}
