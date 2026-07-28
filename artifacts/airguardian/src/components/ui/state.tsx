import { AlertTriangle } from "lucide-react";

export function LoadingState({ label = "Loading data…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="shimmer flex items-center gap-3 rounded-lg border border-line bg-mist p-4 text-sm text-ink-2"
    >
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 animate-pulse rounded-full bg-ink-3"
            style={{ animationDelay: `${i * 160}ms`, animationDuration: "1.1s" }}
          />
        ))}
      </span>
      {label}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-3 rounded-lg border border-red/40 bg-red/8 p-4 text-sm leading-relaxed text-ink"
    >
      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red" />
      <span>{message}</span>
    </div>
  );
}
