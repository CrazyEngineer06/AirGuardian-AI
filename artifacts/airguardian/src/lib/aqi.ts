/* CPCB AQI bands. This is a published, legally recognised scale — the hues are
   fixed by the standard and must not be re-themed. */
export function aqiColor(aqi: number) {
  if (aqi <= 50) return "#22C55E";
  if (aqi <= 100) return "#EAB308";
  if (aqi <= 200) return "#F97316";
  if (aqi <= 300) return "#EF4444";
  return "#8B5CF6";
}

/* Every band colour is a mid-to-light tone: white text on them measures
   1.9–3.8:1, which fails WCAG AA. Near-black measures 4.5–10:1 on all five. */
export const AQI_CHIP_INK = "#0A0F1A";

export function aqiBand(aqi: number) {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Poor";
  if (aqi <= 300) return "Very Poor";
  return "Severe";
}

/** The published scale, for the reference table on the landing page. */
export const AQI_SCALE = [
  { band: "Good", range: "0 – 50", at: 25, health: "Air quality is satisfactory; pollution poses little or no risk." },
  { band: "Satisfactory", range: "51 – 100", at: 75, health: "Minor breathing discomfort for unusually sensitive people." },
  { band: "Poor", range: "101 – 200", at: 150, health: "Breathing discomfort for people with lung or heart disease." },
  { band: "Very Poor", range: "201 – 300", at: 250, health: "Respiratory illness on prolonged exposure; avoid outdoor exertion." },
  { band: "Severe", range: "301+", at: 350, health: "Serious health effects for everyone; outdoor activity should stop." }
];

export function formatHour(timestamp: string) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: true }).format(new Date(timestamp));
}
