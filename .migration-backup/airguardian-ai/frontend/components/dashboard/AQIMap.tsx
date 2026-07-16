"use client";

import dynamic from "next/dynamic";

import { LoadingState } from "@/components/ui/state";
import type { Hotspot } from "@/types";

const AQIMapClient = dynamic(() => import("./AQIMapClient").then((mod) => mod.AQIMapClient), {
  ssr: false,
  loading: () => <LoadingState label="Loading Delhi hotspot map..." />
});

export function AQIMap({
  hotspots,
  selectedId,
  onSelect
}: {
  hotspots: Hotspot[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return <AQIMapClient hotspots={hotspots} selectedId={selectedId} onSelect={onSelect} />;
}
