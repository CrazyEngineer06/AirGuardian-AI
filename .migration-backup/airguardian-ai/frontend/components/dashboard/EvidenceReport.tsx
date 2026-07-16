"use client";

import { Copy, Download, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { EvidenceReport as Report } from "@/types";

export function EvidenceReport({ report }: { report: Report }) {
  const text = [
    `AirGuardian AI Evidence Report: ${report.ward}`,
    report.issue,
    `Current AQI: ${report.current_aqi}`,
    `Forecast peak AQI: ${report.forecast_aqi}`,
    `Risk level: ${report.risk_level}`,
    `Likely source: ${report.likely_source} (${Math.round(report.confidence * 100)}% confidence)`,
    "Evidence:",
    ...report.evidence_bullets.map((item) => `- ${item}`),
    `Recommended action: ${report.recommended_action}`,
    `Expected impact: ${report.expected_impact} AQI points`,
    `Best time window: ${report.best_time_window}`,
    `Citizen advisory: ${report.citizen_advisory}`
  ].join("\n");

  function copyReport() {
    navigator.clipboard.writeText(text);
  }

  function downloadReport() {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.ward.replace(/\s+/g, "-").toLowerCase()}-airguardian-report.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <article className="print-report rounded-lg border border-white/10 bg-panel p-5 shadow-glow">
      <div className="no-print mb-4 flex flex-wrap gap-2">
        <Button onClick={copyReport} className="bg-white/10 hover:bg-white/20">
          <Copy size={16} />
          Copy report
        </Button>
        <Button onClick={downloadReport} className="bg-white/10 hover:bg-white/20">
          <Download size={16} />
          Download text
        </Button>
        <Button onClick={() => window.print()} className="bg-white/10 hover:bg-white/20">
          <Printer size={16} />
          Print
        </Button>
      </div>
      <div className="space-y-4">
        <div>
          <p className="text-sm uppercase text-cyan">Evidence report</p>
          <h2 className="mt-1 text-3xl font-bold">{report.ward}</h2>
          <p className="mt-2 text-slate-300">{report.issue}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <Metric label="Current AQI" value={report.current_aqi} />
          <Metric label="Forecast peak" value={report.forecast_aqi} />
          <Metric label="Risk" value={report.risk_level} />
          <Metric label="Confidence" value={`${Math.round(report.confidence * 100)}%`} />
        </div>
        <section>
          <h3 className="font-semibold">Likely source: {report.likely_source}</h3>
          <ul className="mt-2 space-y-2 text-sm text-slate-300">
            {report.evidence_bullets.map((item) => (
              <li key={item} className="rounded-md bg-white/5 p-3">
                {item}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-md bg-blue/10 p-4">
          <h3 className="font-semibold">Recommended action</h3>
          <p className="mt-1 text-slate-200">{report.recommended_action}</p>
          <p className="mt-2 text-sm text-slate-300">Expected impact: {report.expected_impact} AQI points during {report.best_time_window}</p>
        </section>
        <section className="rounded-md bg-cyan/10 p-4">
          <h3 className="font-semibold">Citizen advisory</h3>
          <p className="mt-1 text-sm leading-6 text-slate-200">{report.citizen_advisory}</p>
        </section>
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-md bg-white/5 p-3">
      <p className="text-xs uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}
