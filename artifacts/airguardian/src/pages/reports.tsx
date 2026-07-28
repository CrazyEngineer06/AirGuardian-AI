import { useEffect, useState } from "react";
import { EvidenceReport } from "@/components/dashboard/EvidenceReport";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/state";
import { api } from "@/lib/api";
import { fieldClass } from "@/lib/utils";
import type { EvidenceReport as Report, Hotspot } from "@/types";

export default function ReportsPage() {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [selectedId, setSelectedId] = useState("anand_vihar");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getHotspots()
      .then((items) => {
        setHotspots(items);
        setSelectedId(items[0]?.id || "anand_vihar");
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    api
      .getReport(selectedId)
      .then(setReport)
      .catch((err: Error) => setError(err.message));
  }, [selectedId]);

  return (
    <Shell title="Evidence Reports" subtitle="Generate a field-ready source, forecast, action, and advisory report for any Delhi hotspot.">
      {error ? <ErrorState message={`API unavailable: ${error}`} /> : null}
      {hotspots.length === 0 ? (
        <LoadingState />
      ) : (
        <div className="reveal mx-auto max-w-5xl space-y-5">
          <Card className="no-print">
            <CardHeader>
              <CardTitle>Select ward / station</CardTitle>
            </CardHeader>
            <CardContent>
              <select
                value={selectedId}
                onChange={(event) => setSelectedId(event.target.value)}
                className={`${fieldClass} w-full`}
                aria-label="Ward or station"
              >
                {hotspots.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.ward_name} - {item.primary_source}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>
          {report ? (
            <EvidenceReport report={report} gridId={selectedId} />
          ) : (
            <LoadingState label="Generating report..." />
          )}
        </div>
      )}
    </Shell>
  );
}
