import { Suspense, lazy } from "react";
import { LoadingState } from "@/components/ui/state";
import type { Hotspot } from "@/types";

const AQIMapClient = lazy(() =>
  import("./AQIMapClient").then((mod) => ({ default: mod.AQIMapClient }))
);

export function AQIMap({
  hotspots,
  selectedId,
  onSelect
}: {
  hotspots: Hotspot[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <Suspense fallback={<LoadingState label="Loading Delhi hotspot map..." />}>
      <AQIMapClient hotspots={hotspots} selectedId={selectedId} onSelect={onSelect} />
    </Suspense>
  );
}
