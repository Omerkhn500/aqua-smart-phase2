import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { Pond, SensorReading, AlertItem, ControlState, Reminder } from '@/lib/types';
import { generateReading } from '@/lib/simulate';

// Loads this user's ponds and exposes live-simulated readings until the ESP32
// MQTT feed replaces the simulator. Ponds persist in Supabase; readings are
// generated deterministically per pond so the dashboard stays alive.
export function useFarmData() {
  const { user } = useAuth();
  const [ponds, setPonds] = useState<Pond[]>([]);
  const [selectedPondId, setSelectedPondId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    const { data: pondData, error: e1 } = await supabase
      .from('ponds')
      .select('*')
      .order('created_at', { ascending: true });
    if (e1) {
      setError(e1.message);
      setLoading(false);
      return;
    }
    const list = pondData ?? [];
    setPonds(list);
    setSelectedPondId((prev) => prev ?? list[0]?.id ?? null);

    const { data: alertData } = await supabase
      .from('alerts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    setAlerts(alertData ?? []);

    const { data: remData } = await supabase
      .from('reminders')
      .select('*')
      .order('done', { ascending: true })
      .order('due_at', { ascending: true });
    setReminders(remData ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const selectedPond = ponds.find((p) => p.id === selectedPondId) ?? ponds[0] ?? null;

  // current + historical readings for the selected pond (simulated)
  function readingsFor(pond: Pond, count: number, stepMinutes: number): Omit<SensorReading, 'id' | 'pond_id' | 'user_id'>[] {
    const out = [];
    for (let i = count - 1; i >= 0; i--) {
      out.push(
        generateReading(pond.id, Number(pond.temp_max), Number(pond.ph_min), Number(pond.ph_max), Number(pond.turbidity_max), i * stepMinutes)
      );
    }
    return out;
  }

  return {
    user,
    ponds,
    selectedPond,
    selectedPondId,
    setSelectedPondId,
    alerts,
    reminders,
    loading,
    error,
    reload: load,
    readingsFor,
  };
}

export async function getControlState(pondId: string): Promise<ControlState | null> {
  const { data } = await supabase
    .from('control_states')
    .select('*')
    .eq('pond_id', pondId)
    .maybeSingle();
  return data ?? null;
}

export async function setControlState(pondId: string, patch: Partial<ControlState>): Promise<ControlState | null> {
  const { data } = await supabase
    .from('control_states')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('pond_id', pondId)
    .select()
    .single();
  return data ?? null;
}
