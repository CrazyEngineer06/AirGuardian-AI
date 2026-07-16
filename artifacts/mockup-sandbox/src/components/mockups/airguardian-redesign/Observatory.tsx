import { Wind, AlertCircle, MapPin, TrendingUp, Shield, Activity, Clock, Gauge, Layers, Radio } from "lucide-react";

const hotspots = [
  { name: "Anand Vihar", aqi: 347, risk: "Severe", source: "Construction Dust", pct: 87 },
  { name: "Bawana", aqi: 314, risk: "Severe", source: "Waste Burning", pct: 82 },
  { name: "Wazirpur", aqi: 302, risk: "Severe", source: "Industrial", pct: 78 },
  { name: "Punjabi Bagh", aqi: 252, risk: "Very Poor", source: "Traffic", pct: 61 },
  { name: "ITO", aqi: 238, risk: "Very Poor", source: "Traffic", pct: 55 },
];

const attribution = [
  { label: "Construction Dust", pct: 38, color: "#f59e0b" },
  { label: "Waste Burning", pct: 23, color: "#ef4444" },
  { label: "Weather Stagnation", pct: 17, color: "#8b5cf6" },
  { label: "Traffic", pct: 11, color: "#06b6d4" },
  { label: "Industrial", pct: 11, color: "#6366f1" },
];

const aqiColor = (aqi: number) =>
  aqi > 300 ? "#ef4444" : aqi > 200 ? "#f59e0b" : aqi > 100 ? "#84cc16" : "#22c55e";

export function Observatory() {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #0f0c29 0%, #1a1040 40%, #24243e 100%)", fontFamily: "'Inter', system-ui, sans-serif", color: "#fff" }}>
      {/* Glow accents */}
      <div style={{ position: "fixed", top: -120, left: "20%", width: 500, height: 500, borderRadius: "50%", background: "rgba(139,92,246,0.08)", filter: "blur(90px)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -80, right: "5%", width: 350, height: 350, borderRadius: "50%", background: "rgba(245,158,11,0.07)", filter: "blur(70px)", pointerEvents: "none" }} />

      {/* Top navigation bar */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", background: "rgba(15,12,41,0.7)", backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 20 }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 32px", display: "flex", alignItems: "center", height: 64, gap: 48 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#a78bfa,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={16} color="#fff" />
            </div>
            <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" }}>AirGuardian <span style={{ color: "#a78bfa" }}>AI</span></span>
          </div>
          <nav style={{ display: "flex", gap: 4 }}>
            {[["Dashboard", true], ["Copilot", false], ["Reports", false]].map(([label, active]) => (
              <a key={String(label)} style={{ padding: "6px 16px", borderRadius: 8, fontSize: 14, fontWeight: active ? 600 : 400, color: active ? "#a78bfa" : "rgba(255,255,255,0.45)", background: active ? "rgba(167,139,250,0.12)" : "transparent", cursor: "pointer", textDecoration: "none", transition: "all 0.15s" }}>
                {String(label)}
              </a>
            ))}
          </nav>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "rgba(255,255,255,0.4)" }}>
              <Radio size={14} style={{ color: "#22c55e" }} />
              Live · 12 stations
            </div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)" }}>
              <Clock size={13} style={{ display: "inline", marginRight: 4 }} />
              Updated 2 min ago
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "32px" }}>
        {/* Page heading */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{ padding: "3px 10px", borderRadius: 6, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", fontSize: 12, fontWeight: 700, color: "#ef4444", letterSpacing: "0.04em" }}>
              SEVERE CONDITIONS
            </div>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.025em", margin: 0 }}>
            Delhi Air Quality <span style={{ background: "linear-gradient(90deg,#a78bfa,#f59e0b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Observatory</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 15, margin: "6px 0 0" }}>Wednesday 16 July — Real-time monitoring across all Delhi wards</p>
        </div>

        {/* Metric row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14, marginBottom: 24 }}>
          {[
            { label: "Average AQI", value: "329", sub: "City-wide", accent: "#ef4444", icon: <Gauge size={18} /> },
            { label: "Critical Wards", value: "12", sub: "Immediate action", accent: "#f59e0b", icon: <AlertCircle size={18} /> },
            { label: "PM2.5 µg/m³", value: "194", sub: "Anand Vihar", accent: "#a78bfa", icon: <Layers size={18} /> },
            { label: "Peak Forecast", value: "8–11 AM", sub: "Tomorrow", accent: "#06b6d4", icon: <TrendingUp size={18} /> },
            { label: "Wind Speed", value: "0.8 m/s", sub: "Very low — stagnant", accent: "#f59e0b", icon: <Wind size={18} /> },
          ].map((m) => (
            <div key={m.label} style={{ padding: "16px 18px", borderRadius: 14, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: `0 0 0 1px ${m.accent}15` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em" }}>{m.label}</span>
                <span style={{ color: m.accent, opacity: 0.8 }}>{m.icon}</span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1 }}>{m.value}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 5 }}>{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Two-column layout */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20, marginBottom: 20 }}>
          {/* Hotspot table */}
          <div style={{ borderRadius: 16, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div style={{ padding: "18px 22px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 2px" }}>Priority Hotspots</h2>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0 }}>Ordered by intervention urgency</p>
            </div>
            <div>
              {hotspots.map((h, i) => (
                <div key={h.name} style={{ display: "flex", alignItems: "center", padding: "16px 22px", borderBottom: i < hotspots.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none", gap: 16, background: i === 0 ? "rgba(167,139,250,0.05)" : "transparent", cursor: "pointer" }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: `${aqiColor(h.aqi)}18`, border: `1px solid ${aqiColor(h.aqi)}35`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 15, fontWeight: 800, color: aqiColor(h.aqi) }}>{h.aqi}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 3 }}>{h.name}</div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{h.source} · {h.risk}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 5 }}>Priority</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 60, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.08)" }}>
                        <div style={{ width: `${h.pct}%`, height: "100%", borderRadius: 2, background: aqiColor(h.aqi) }} />
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 700, color: aqiColor(h.aqi), minWidth: 24 }}>{h.pct}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Attribution panel */}
          <div style={{ borderRadius: 16, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", padding: 22 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>Source Attribution</h2>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: "0 0 20px" }}>Anand Vihar · AI-analyzed</p>

            {/* Donut placeholder */}
            <div style={{ position: "relative", width: 160, height: 160, margin: "0 auto 24px" }}>
              <svg viewBox="0 0 160 160" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
                {attribution.reduce<{ slices: React.ReactNode[]; offset: number }>((acc, seg, i) => {
                  const r = 60, circ = 2 * Math.PI * r;
                  const len = (seg.pct / 100) * circ;
                  acc.slices.push(
                    <circle key={i} cx="80" cy="80" r={r} fill="none" stroke={seg.color} strokeWidth={i === 0 ? 22 : 16} strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-acc.offset} strokeLinecap="round" opacity={i === 0 ? 1 : 0.75} />
                  );
                  acc.offset += len;
                  return acc;
                }, { slices: [], offset: 0 }).slices}
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>Top Source</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#f59e0b", textAlign: "center", lineHeight: 1.2 }}>Const.<br/>Dust</div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {attribution.map((seg) => (
                <div key={seg.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: seg.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>{seg.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: seg.color }}>{seg.pct}%</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20, padding: "12px 14px", borderRadius: 10, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#f59e0b", marginBottom: 4 }}>Recommended Action</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.5 }}>Restrict dust-heavy construction 8–11 AM near Anand Vihar corridor</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
