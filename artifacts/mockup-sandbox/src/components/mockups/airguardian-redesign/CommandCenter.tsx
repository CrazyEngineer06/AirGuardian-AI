import { Wind, AlertTriangle, MapPin, TrendingUp, Shield, Activity, ChevronRight, Bell, BarChart3, Thermometer, Droplets } from "lucide-react";

const hotspots = [
  { name: "Anand Vihar", aqi: 347, risk: "Severe", source: "Construction Dust", trend: "up", priority: 87 },
  { name: "Wazirpur", aqi: 302, risk: "Severe", source: "Industrial", trend: "up", priority: 78 },
  { name: "Bawana", aqi: 314, risk: "Severe", source: "Waste Burning", trend: "stable", priority: 82 },
  { name: "Punjabi Bagh", aqi: 252, risk: "Very Poor", source: "Traffic", trend: "down", priority: 61 },
  { name: "ITO", aqi: 238, risk: "Very Poor", source: "Traffic", trend: "stable", priority: 55 },
];

const aqiColor = (aqi: number) =>
  aqi > 300 ? "#ef4444" : aqi > 200 ? "#f97316" : aqi > 100 ? "#eab308" : "#22c55e";

const riskBg = (risk: string) =>
  risk === "Severe" ? "rgba(239,68,68,0.15)" : risk === "Very Poor" ? "rgba(249,115,22,0.12)" : "rgba(234,179,8,0.12)";

const sourceColors: Record<string, string> = {
  "Construction Dust": "#f97316",
  "Industrial": "#8b5cf6",
  "Waste Burning": "#ef4444",
  "Traffic": "#06b6d4",
};

function GlassCard({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  // Callers pass sizing/padding overrides; without this the three call sites
  // below fail typecheck, which breaks `pnpm run build` for the whole repo.
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.09)",
        borderRadius: 16,
        backdropFilter: "blur(12px)",
        boxShadow: "0 4px 32px rgba(0,0,0,0.3)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function MetricCard({ label, value, sub, color, icon }: { label: string; value: string | number; sub?: string; color: string; icon: React.ReactNode }) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between mb-3">
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</span>
        <div style={{ color, opacity: 0.85 }}>{icon}</div>
      </div>
      <div style={{ fontSize: 34, fontWeight: 800, color: "#fff", lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginTop: 6 }}>{sub}</div>}
    </GlassCard>
  );
}

export function CommandCenter() {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(145deg, #0a1628 0%, #0d1f3c 40%, #071220 100%)", fontFamily: "'Inter', sans-serif", color: "#fff" }}>
      {/* Ambient glow */}
      <div style={{ position: "fixed", top: -200, left: "30%", width: 600, height: 600, borderRadius: "50%", background: "rgba(6,182,212,0.06)", filter: "blur(100px)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -100, right: "10%", width: 400, height: 400, borderRadius: "50%", background: "rgba(37,99,235,0.07)", filter: "blur(80px)", pointerEvents: "none" }} />

      {/* Sidebar */}
      <div style={{ position: "fixed", left: 0, top: 0, bottom: 0, width: 220, background: "rgba(5,12,25,0.85)", borderRight: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(20px)", zIndex: 10, display: "flex", flexDirection: "column", padding: "24px 0" }}>
        <div style={{ padding: "0 20px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#06b6d4,#2563eb)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>AirGuardian</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>Delhi Command</div>
            </div>
          </div>
        </div>

        {[
          { icon: <BarChart3 size={18} />, label: "Dashboard", active: true },
          { icon: <Activity size={18} />, label: "Copilot" },
          { icon: <Shield size={18} />, label: "Reports" },
        ].map((item) => (
          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", margin: "2px 12px", borderRadius: 10, background: item.active ? "rgba(6,182,212,0.12)" : "transparent", cursor: "pointer", borderLeft: item.active ? "3px solid #06b6d4" : "3px solid transparent" }}>
            <span style={{ color: item.active ? "#06b6d4" : "rgba(255,255,255,0.45)" }}>{item.icon}</span>
            <span style={{ fontSize: 14, fontWeight: item.active ? 600 : 400, color: item.active ? "#fff" : "rgba(255,255,255,0.45)" }}>{item.label}</span>
          </div>
        ))}

        <div style={{ marginTop: "auto", padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 8px #22c55e" }} />
            <span style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>Live — updated 2 min ago</span>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ marginLeft: 220, padding: "28px 32px" }}>
        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em", margin: 0 }}>Delhi AQI Command Center</h1>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 14, margin: "4px 0 0" }}>Wednesday, 16 July 2026 · Real-time monitoring active</p>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>12 Stations Active</span>
            </div>
            <div style={{ position: "relative" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <Bell size={18} color="rgba(255,255,255,0.6)" />
                <div style={{ position: "absolute", top: 8, right: 8, width: 8, height: 8, borderRadius: "50%", background: "#ef4444", border: "2px solid #0d1f3c" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Metric cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
          <MetricCard label="City Average AQI" value="329" sub="↑ 12 from yesterday" color="#ef4444" icon={<Activity size={20} />} />
          <MetricCard label="Critical Hotspots" value="12" sub="Requires action now" color="#f97316" icon={<AlertTriangle size={20} />} />
          <MetricCard label="Forecast Peak" value="8–11 AM" sub="Tomorrow morning" color="#06b6d4" icon={<TrendingUp size={20} />} />
          <MetricCard label="Active Advisories" value="12" sub="Public warnings issued" color="#8b5cf6" icon={<Shield size={20} />} />
        </div>

        {/* Main grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20, marginBottom: 20 }}>
          {/* Map placeholder */}
          <GlassCard className="overflow-hidden" style={{ height: 320 }}>
            <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Pollution Hotspot Map</h2>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", margin: "3px 0 0" }}>Click any marker to inspect ward data</p>
              </div>
              <MapPin size={18} color="#06b6d4" />
            </div>
            <div style={{ position: "relative", height: 258, background: "linear-gradient(180deg,rgba(6,182,212,0.03) 0%,transparent 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Simulated map dots */}
              {hotspots.map((h, i) => (
                <div key={h.name} style={{ position: "absolute", width: i === 0 ? 44 : 34, height: i === 0 ? 44 : 34, borderRadius: "50%", background: aqiColor(h.aqi), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", left: `${20 + i * 16}%`, top: `${25 + (i % 3) * 20}%`, boxShadow: `0 0 ${i === 0 ? 20 : 12}px ${aqiColor(h.aqi)}70`, border: i === 0 ? "2px solid #fff" : "none", cursor: "pointer", zIndex: i === 0 ? 2 : 1 }}>
                  {h.aqi}
                </div>
              ))}
              <div style={{ position: "absolute", bottom: 12, right: 12, display: "flex", gap: 16, fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
                {[["#ef4444","Severe"],["#f97316","Very Poor"],["#eab308","Poor"]].map(([c,l]) => (
                  <div key={l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />
                    {l}
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Selected ward */}
          <GlassCard style={{ padding: 20, height: 320, overflow: "auto" }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>Anand Vihar</h2>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", margin: "0 0 18px" }}>Selected ward details</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "Current AQI", value: "347", highlight: true },
                { label: "Forecast AQI", value: "361" },
                { label: "Risk Level", value: "Severe", red: true },
                { label: "Priority Score", value: "87 / 100" },
                { label: "Primary Source", value: "Const. Dust" },
                { label: "Confidence", value: "92%" },
                { label: "Wind Speed", value: "0.8 m/s" },
                { label: "Humidity", value: "68%" },
              ].map((item) => (
                <div key={item.label} style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.label}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: item.red ? "#ef4444" : item.highlight ? "#06b6d4" : "#fff" }}>{item.value}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Hotspot table */}
        <GlassCard style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Priority Hotspots — Action Required</h2>
            <span style={{ fontSize: 13, color: "#06b6d4", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>View all <ChevronRight size={14} /></span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {["Ward", "AQI Now", "Risk", "Primary Source", "Priority"].map((h) => (
                  <th key={h} style={{ padding: "10px 20px", textAlign: "left", fontSize: 11, color: "rgba(255,255,255,0.35)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hotspots.map((h, i) => (
                <tr key={h.name} style={{ borderBottom: i < hotspots.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", background: i === 0 ? "rgba(6,182,212,0.04)" : "transparent" }}>
                  <td style={{ padding: "13px 20px", fontSize: 14, fontWeight: 600 }}>{h.name}</td>
                  <td style={{ padding: "13px 20px" }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: aqiColor(h.aqi) }}>{h.aqi}</span>
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 6, fontSize: 12, fontWeight: 600, background: riskBg(h.risk), color: aqiColor(h.aqi) }}>{h.risk}</span>
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: sourceColors[h.source] || "#888", display: "inline-block" }} />
                      {h.source}
                    </span>
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.1)", maxWidth: 80 }}>
                        <div style={{ width: `${h.priority}%`, height: "100%", borderRadius: 2, background: aqiColor(h.aqi) }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: aqiColor(h.aqi) }}>{h.priority}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      </div>
    </div>
  );
}
