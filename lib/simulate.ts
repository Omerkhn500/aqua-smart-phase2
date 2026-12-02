import { SensorReading } from '@/lib/types';

// Deterministic pseudo-random walk so the demo data looks natural and stable
// per pond. Replace this module with ESP32 MQTT ingestion when the hardware
// integration lands — everything downstream reads from this function.
export function generateReading(
  pondId: string,
  tempMax: number,
  phMin: number,
  phMax: number,
  turbidityMax: number,
  minutesAgo: number
): Omit<SensorReading, 'id' | 'pond_id' | 'user_id'> {
  // seed varies per pond, smoothly varies with time
  const t = Math.floor(Date.now() / 60000) - minutesAgo;
  const s = seedFrom(pondId);
  const w = (freq: number, phase: number) =>
    Math.sin((t / freq + phase + s) * Math.PI) * 0.5 +
    Math.sin((t / (freq * 0.37) + phase * 2 + s) * Math.PI) * 0.25;

  const temperature = round1(tempMax - 4 + w(90, 0) * 5);
  const ph = round2((phMin + phMax) / 2 + w(140, 2) * 0.6);
  const turbidity = round1(turbidityMax * 0.6 + w(70, 4) * turbidityMax * 0.35);
  const oxygen_risk = round2(Math.abs(w(55, 1)) * 0.5);

  return {
    temperature,
    ph,
    turbidity,
    oxygen_risk,
    recorded_at: new Date(Date.now() - minutesAgo * 60000).toISOString(),
  };
}

export function seedFrom(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 1000;
  return h / 160;
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
