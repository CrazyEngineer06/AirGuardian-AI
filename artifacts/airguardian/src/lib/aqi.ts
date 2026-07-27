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

/** Tailwind classes tinting a surface with the band colour, for text on a dark panel. */
export function aqiTint(aqi: number) {
  if (aqi <= 50) return "border-green/30 bg-green/12 text-green";
  if (aqi <= 100) return "border-yellow/30 bg-yellow/12 text-yellow";
  if (aqi <= 200) return "border-orange/30 bg-orange/12 text-orange";
  if (aqi <= 300) return "border-red/35 bg-red/12 text-red";
  return "border-purple/35 bg-purple/12 text-purple";
}

export function formatHour(timestamp: string) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: true }).format(new Date(timestamp));
}
