export function aqiColor(aqi: number) {
  if (aqi <= 50) return "#22C55E";
  if (aqi <= 100) return "#EAB308";
  if (aqi <= 200) return "#F97316";
  if (aqi <= 300) return "#EF4444";
  return "#8B5CF6";
}

export function aqiBand(aqi: number) {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Poor";
  if (aqi <= 300) return "Very Poor";
  return "Severe";
}

export function formatHour(timestamp: string) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: true }).format(new Date(timestamp));
}
