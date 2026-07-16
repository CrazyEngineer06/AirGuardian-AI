import { Wind, AlertTriangle, MapPin, TrendingUp, ShieldCheck, Activity, CheckCircle, Clock, ChevronRight, Bell, BarChart2 } from "lucide-react";

const hotspots = [
  { id: 1, name: "Anand Vihar", aqi: 347, risk: "Severe", source: "Construction Dust", trend: "↑", lat: 42, lon: 66 },
  { id: 2, name: "Bawana", aqi: 314, risk: "Severe", source: "Waste Burning", trend: "→", lat: 22, lon: 35 },
  { id: 3, name: "Wazirpur", aqi: 302, risk: "Severe", source: "Industrial", trend: "↑", lat: 35, lon: 50 },
  { id: 4, name: "Punjabi Bagh", aqi: 252, risk: "Very Poor", source: "Traffic", trend: "↓", lat: 55, lon: 30 },
  { id: 5, name: "ITO", aqi: 238, risk: "Very Poor", source: "Traffic", trend: "→", lat: 65, lon: 55 },
];

const advisories = [
  { icon: <AlertTriangle size={16} />, color: "#f97316", label: "Outdoor activity banned — Anand Vihar, Bawana, Wazirpur" },
  { icon: <ShieldCheck size={16} />, color: "#22c55e", label: "Schools shifted to indoor PE today — 18 schools affected" },
  { icon: <Wind size={16} />, color: "#06b6d4", label: "Diesel truck ban extended: 8 AM – 11 AM tomorrow" },
];

const aColor = (aqi: number) => aqi > 300 ? "#ef4444" : aqi > 200 ? "#f97316" : aqi > 100 ? "#eab308" : "#22c55e";
const riskPill = (r: string) => ({ background: r === "Severe" ? "rgba(239,68,68,0.12)" : "rgba(249,115,22,0.10)", color: r === "Severe" ? "#ef4444" : "#f97316", border: `1px solid ${r === "Severe" ? "rgba(239,68,68,0.25)" : "rgba(249,115,22,0.2)"}` });

export function Guardian() {
  return (
    <div style={{ minHeight: "100vh", background: "#111418", fontFamily: "'Inter', system-ui, sans-serif", color: "#e8eaf0" }}>
      {/* Sidebar */}
      <div style={{ position: "fixed", left: 0, top: 0, bottom: 0, width: 232, background: "#0c0e12", borderRight: "1px solid rgba(255,255,255,0.07)", display: "flex", flexDirection: "column", zIndex: 10 }}>
        {/* Logo */}
        <div style={{ padding: "22px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(145deg,#0ea5e9,#0284c7)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(14,165,233,0.35)" }}>
              <ShieldCheck size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>AirGuardian AI</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 1 }}>Delhi Command Centre</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "16px 12px", flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.25)", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 8px", marginBottom: 8 }}>Main</div>
          {[
            { label: "Dashboard", icon: <BarChart2 size={17} />, active: true },
            { label: "AI Copilot", icon: <Activity size={17} />, active: false, badge: "3" },
            { label: "Reports", icon: <CheckCircle size={17} />, active: false },
          ].map((item) => (
            <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, marginBottom: 4, cursor: "pointer", background: item.active ? "rgba(14,165,233,0.13)" : "transparent", color: item.active ? "#38bdf8" : "rgba(255,255,255,0.45)" }}>
              {item.icon}
              <span style={{ fontSize: 14, fontWeight: item.active ? 600 : 400, flex: 1 }}>{item.label}</span>
              {item.badge && <span style={{ fontSize: 11, fontWeight: 700, background: "#ef4444", color: "#fff", borderRadius: 6, padding: "1px 6px" }}>{item.badge}</span>}
            </div>
          ))}
        </nav>

        {/* Status footer */}
        <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 6 }}>Data sources</div>
          {[
            { label: "Open-Meteo AQI", active: true },
            { label: "TomTom Traffic", active: true },
            { label: "OSM Enrichment", active: true },
          ].map((s) => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 3 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 5px #22c55e" }} />
              {s.label}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ marginLeft: 232, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {/* Top bar */}
        <div style={{ padding: "20px 32px", borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(12,14,18,0.6)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Delhi AQI Dashboard</h1>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: "rgba(255,255,255,0.4)" }}>
              <Clock size={12} style={{ display: "inline", marginRight: 4, verticalAlign: "middle" }} />
              Wednesday, 16 July 2026 · Real-time data active
            </p>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 10, background: "rgba(14,165,233,0.12)", border: "1px solid rgba(14,165,233,0.25)", color: "#38bdf8", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              <Activity size={14} />
              24h Forecast
            </button>
            <div style={{ position: "relative" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Bell size={17} color="rgba(255,255,255,0.55)" />
              </div>
              <div style={{ position: "absolute", top: 7, right: 7, width: 8, height: 8, borderRadius: "50%", background: "#ef4444", border: "2px solid #0c0e12" }} />
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "24px 32px", flex: 1 }}>
          {/* Advisories banner */}
          <div style={{ marginBottom: 22, padding: "14px 18px", borderRadius: 12, background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)", display: "flex", gap: 24, flexWrap: "wrap" }}>
            {advisories.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
                <span style={{ color: a.color, flexShrink: 0 }}>{a.icon}</span>
                {a.label}
              </div>
            ))}
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 22 }}>
            {[
              { label: "City Average AQI", value: "329", delta: "+12 from yesterday", color: "#ef4444" },
              { label: "Critical Hotspots", value: "12", delta: "Severe conditions", color: "#f97316" },
              { label: "Dominant Source", value: "Const. Dust", delta: "38% contribution", color: "#0ea5e9" },
              { label: "Active Advisories", value: "12", delta: "Public warnings live", color: "#a78bfa" },
            ].map((s) => (
              <div key={s.label} style={{ padding: "18px 20px", borderRadius: 14, background: "#171b21", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.38)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>{s.label}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: s.color, letterSpacing: "-0.02em", lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 6 }}>{s.delta}</div>
              </div>
            ))}
          </div>

          {/* Map + Table */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            {/* Map */}
            <div style={{ borderRadius: 14, background: "#171b21", border: "1px solid rgba(255,255,255,0.07)", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 8 }}>
                <MapPin size={15} color="#0ea5e9" />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Pollution Hotspot Map</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Click a marker to inspect</div>
                </div>
              </div>
              <div style={{ position: "relative", height: 280, background: "linear-gradient(160deg,#12161c 0%,#0d1117 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {hotspots.map((h) => (
                  <div key={h.id} style={{ position: "absolute", left: `${h.lon}%`, top: `${h.lat}%`, transform: "translate(-50%,-50%)" }}>
                    <div style={{ width: h.id === 1 ? 50 : 38, height: h.id === 1 ? 50 : 38, borderRadius: "50%", background: `${aColor(h.aqi)}22`, border: `2px solid ${aColor(h.aqi)}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: h.id === 1 ? `0 0 20px ${aColor(h.aqi)}50` : "none" }}>
                      <span style={{ fontSize: h.id === 1 ? 13 : 11, fontWeight: 800, color: aColor(h.aqi) }}>{h.aqi}</span>
                    </div>
                    {h.id === 1 && <div style={{ position: "absolute", top: "110%", left: "50%", transform: "translateX(-50%)", marginTop: 6, background: "#1e242d", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "5px 10px", fontSize: 11, whiteSpace: "nowrap", color: "rgba(255,255,255,0.8)" }}>{h.name}</div>}
                  </div>
                ))}
                {/* Legend */}
                <div style={{ position: "absolute", bottom: 12, right: 12, display: "flex", gap: 12, fontSize: 11, color: "rgba(255,255,255,0.4)" }}>
                  {[["#ef4444", "Severe"], ["#f97316", "Very Poor"], ["#eab308", "Poor"]].map(([c, l]) => (
                    <div key={l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />{l}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Priority table */}
            <div style={{ borderRadius: 14, background: "#171b21", border: "1px solid rgba(255,255,255,0.07)", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Priority Hotspots</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Ranked by intervention urgency</div>
                </div>
                <a style={{ fontSize: 13, color: "#38bdf8", display: "flex", alignItems: "center", gap: 3, cursor: "pointer" }}>All <ChevronRight size={13} /></a>
              </div>
              <div>
                {hotspots.map((h, i) => (
                  <div key={h.id} style={{ display: "flex", alignItems: "center", padding: "13px 20px", borderBottom: i < hotspots.length - 1 ? "1px solid rgba(255,255,255,0.045)" : "none", gap: 14, background: i === 0 ? "rgba(14,165,233,0.04)" : "transparent" }}>
                    <div style={{ width: 42, height: 42, borderRadius: 10, background: `${aColor(h.aqi)}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span style={{ fontSize: 14, fontWeight: 800, color: aColor(h.aqi) }}>{h.aqi}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{h.name}</div>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.38)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.source}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <span style={{ padding: "2px 9px", borderRadius: 6, fontSize: 11, fontWeight: 600, ...riskPill(h.risk) }}>{h.risk}</span>
                      <span style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{h.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
