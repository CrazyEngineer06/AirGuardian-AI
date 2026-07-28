import { Copy, Download, FileDown, Printer } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { AQI_CHIP_INK, aqiColor } from "@/lib/aqi";
import type { EvidenceReport as Report } from "@/types";

function slug(ward: string) {
  return ward.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function EvidenceReport({ report, gridId }: { report: Report; gridId: string }) {
  const [pdfState, setPdfState] = useState<"idle" | "working" | "error">("idle");

  async function downloadPdf() {
    setPdfState("working");
    try {
      const blob = await api.getReportPdf(gridId);
      saveBlob(blob, `${slug(report.ward)}-airguardian-report.pdf`);
      setPdfState("idle");
    } catch {
      setPdfState("error");
    }
  }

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
    saveBlob(new Blob([text], { type: "text/plain" }), `${slug(report.ward)}-airguardian-report.txt`);
  }

  return (
    <article className="print-report rounded-xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] md:p-8">
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <Button onClick={downloadPdf} disabled={pdfState === "working"}>
          <FileDown size={16} />
          {pdfState === "working" ? "Preparing PDF…" : "Download PDF"}
        </Button>
        <Button onClick={copyReport} variant="secondary">
          <Copy size={16} />
          Copy report
        </Button>
        <Button onClick={downloadReport} variant="secondary">
          <Download size={16} />
          Download text
        </Button>
        <Button onClick={() => window.print()} variant="secondary">
          <Printer size={16} />
          Print
        </Button>
        {pdfState === "error" ? (
          <span role="alert" className="text-xs font-medium text-[#B91C1C]">
            PDF export failed — the API may be unreachable.
          </span>
        ) : null}
      </div>

      <div className="space-y-6">
        <header className="border-b border-line pb-5">
          <p className="eyebrow text-brand">Evidence report</p>
          <h2 className="mt-1.5 text-3xl font-semibold tracking-tight text-ink">{report.ward}</h2>
          <p className="mt-2.5 leading-relaxed text-ink-2">{report.issue}</p>
        </header>

        <div className="grid gap-3 sm:grid-cols-4">
          <Metric label="Current AQI" value={report.current_aqi} tint={aqiColor(report.current_aqi)} />
          <Metric label="Forecast peak" value={report.forecast_aqi} tint={aqiColor(report.forecast_aqi)} />
          <Metric label="Risk" value={report.risk_level} />
          <Metric label="Confidence" value={`${Math.round(report.confidence * 100)}%`} />
        </div>

        <section>
          <h3 className="text-base font-semibold text-ink">
            Likely source: <span className="text-brand">{report.likely_source}</span>
          </h3>
          <ul className="mt-3 space-y-2">
            {report.evidence_bullets.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-line bg-mist p-3 text-sm leading-relaxed text-ink-2"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border-l-2 border-brand bg-brand-soft p-4">
          <h3 className="text-base font-semibold text-ink">Recommended action</h3>
          <p className="mt-1.5 text-ink-2">{report.recommended_action}</p>
          <p className="mt-2 text-sm text-ink-3">
            Expected impact: <span className="numeric text-ink-2">{report.expected_impact}</span> AQI points during{" "}
            {report.best_time_window}
          </p>
        </section>

        <section className="rounded-lg border border-line bg-mist p-4">
          <h3 className="text-base font-semibold text-ink">Citizen advisory</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{report.citizen_advisory}</p>
        </section>
      </div>
    </article>
  );
}

function Metric({ label, value, tint }: { label: string; value: number | string; tint?: string }) {
  return (
    <div className="rounded-lg border border-line bg-mist p-3">
      <p className="eyebrow">{label}</p>
      {tint ? (
        <p
          className="numeric mt-2 inline-block rounded-md px-2 py-0.5 text-xl font-bold leading-tight"
          style={{ backgroundColor: tint, color: AQI_CHIP_INK }}
        >
          {value}
        </p>
      ) : (
        <p className="mt-2 text-xl font-semibold leading-tight text-ink">{value}</p>
      )}
    </div>
  );
}
