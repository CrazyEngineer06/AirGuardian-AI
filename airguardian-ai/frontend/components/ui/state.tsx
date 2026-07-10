export function LoadingState({ label = "Loading command data..." }: { label?: string }) {
  return <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-slate-300">{label}</div>;
}

export function ErrorState({ message }: { message: string }) {
  return <div className="rounded-lg border border-red/30 bg-red/10 p-4 text-sm text-red-100">{message}</div>;
}
