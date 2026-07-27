import { AlertTriangle } from "lucide-react";

export function LoadingState({ label = "Loading command data..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="shimmer flex items-center gap-3 rounded-xl border border-white/8 bg-white/4 p-4 text-sm text-ink-2"
    >
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 animate-pulse rounded-full bg-cyan"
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
      className="flex items-start gap-3 rounded-xl border border-red/30 bg-red/10 p-4 text-sm leading-relaxed text-red-100"
    >
      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red" />
      <span>{message}</span>
    </div>
  );
}
