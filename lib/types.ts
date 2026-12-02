export type Level = 'good' | 'warn' | 'danger';

export interface Profile {
  id: string;
  full_name: string;
  farm_name: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Pond {
  id: string;
  user_id: string;
  name: string;
  species: string;
  location: string;
  temp_max: number;
  ph_min: number;
  ph_max: number;
  turbidity_max: number;
  created_at: string;
}

export interface SensorReading {
  id: string;
  pond_id: string;
  user_id: string;
  temperature: number;
  ph: number;
  turbidity: number;
  oxygen_risk: number;
  recorded_at: string;
}

export interface AlertItem {
  id: string;
  pond_id: string;
  user_id: string;
  title: string;
  body: string;
  source: 'sensor' | 'ai';
  level: Level;
  created_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  pond_id: string | null;
  title: string;
  due_at: string | null;
  done: boolean;
  created_at: string;
}

export interface FishHealthLog {
  id: string;
  pond_id: string;
  user_id: string;
  healthy_count: number;
  sick_count: number;
  dead_count: number;
  note: string;
  logged_at: string;
}

export interface ControlState {
  pond_id: string;
  user_id: string;
  pump_on: boolean;
  aerator_on: boolean;
  auto_mode: boolean;
  updated_at: string;
}

// Threshold evaluation mirroring Phase 1 domain logic, but per-pond limits.
export function tempLevel(v: number, max: number): Level {
  if (v <= max) return 'good';
  if (v <= max + 3) return 'warn';
  return 'danger';
}

export function phLevel(v: number, min: number, max: number): Level {
  if (v >= min && v <= max) return 'good';
  if (v >= min - 0.5 && v <= max + 0.5) return 'warn';
  return 'danger';
}

export function turbidityLevel(v: number, max: number): Level {
  if (v <= max) return 'good';
  if (v <= max * 2) return 'warn';
  return 'danger';
}

export function oxygenRiskLevel(v: number): Level {
  if (v < 0.3) return 'good';
  if (v < 0.6) return 'warn';
  return 'danger';
}

export const LEVEL_COLORS: Record<Level, string> = {
  good: '#22C55E',
  warn: '#F59E0B',
  danger: '#EF4444',
};

export const LEVEL_LABELS: Record<Level, string> = {
  good: 'Good',
  warn: 'Warning',
  danger: 'Danger',
};
