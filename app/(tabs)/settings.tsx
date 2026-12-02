import { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert as RNAlert,
} from 'react-native';
import {
  LogOut,
  Plus,
  Trash2,
  Waves,
  Fish,
  CheckCircle2,
  Circle,
  Bell,
  Info,
  ShieldCheck,
} from 'lucide-react-native';
import { useAuth } from '@/lib/auth';
import { useFarmData } from '@/hooks/useFarmData';
import { supabase } from '@/lib/supabase';
import { AquaBackground } from '@/components/AquaBackground';
import { GlassCard } from '@/components/ui';
import { colors } from '@/lib/theme';
import { Pond } from '@/lib/types';

export default function SettingsScreen() {
  const { user, profile, signOut } = useAuth();
  const { ponds, reload } = useFarmData();
  const [tab, setTab] = useState<'ponds' | 'reminders' | 'about'>('ponds');
  const [busy, setBusy] = useState(false);

  // pond form
  const [pondName, setPondName] = useState('');
  const [species, setSpecies] = useState('');
  const [tempMax, setTempMax] = useState('30');
  const [phMin, setPhMin] = useState('6.5');
  const [phMax, setPhMax] = useState('8.5');
  const [turbMax, setTurbMax] = useState('30');

  // reminders
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminders, setReminders] = useState<{ id: string; title: string; done: boolean; due_at: string | null }[]>([]);

  async function loadReminders() {
    const { data } = await supabase
      .from('reminders')
      .select('*')
      .order('done', { ascending: true })
      .order('created_at', { ascending: false });
    setReminders(data ?? []);
  }

  useEffect(() => {
    if (tab === 'reminders') loadReminders();
  }, [tab]);

  async function addPond() {
    if (!pondName.trim()) return;
    setBusy(true);
    const { data, error } = await supabase
      .from('ponds')
      .insert({
        name: pondName.trim(),
        species: species.trim(),
        temp_max: parseFloat(tempMax) || 30,
        ph_min: parseFloat(phMin) || 6.5,
        ph_max: parseFloat(phMax) || 8.5,
        turbidity_max: parseFloat(turbMax) || 30,
      })
      .select()
      .single();
    if (!error && data) {
      await supabase.from('control_states').insert({ pond_id: data.id, auto_mode: true }).select().maybeSingle();
      setPondName('');
      setSpecies('');
      await reload();
    } else if (error) {
      RNAlert.alert('Could not add pond', error.message);
    }
    setBusy(false);
  }

  async function deletePond(pond: Pond) {
    setBusy(true);
    await supabase.from('ponds').delete().eq('id', pond.id);
    await reload();
    setBusy(false);
  }

  async function addReminder() {
    if (!reminderTitle.trim()) return;
    setBusy(true);
    const { error } = await supabase
      .from('reminders')
      .insert({ title: reminderTitle.trim(), due_at: new Date().toISOString().slice(0, 10) });
    if (!error) {
      setReminderTitle('');
      await loadReminders();
    }
    setBusy(false);
  }

  async function toggleReminder(id: string, done: boolean) {
    await supabase.from('reminders').update({ done }).eq('id', id);
    await loadReminders();
  }

  async function deleteReminder(id: string) {
    await supabase.from('reminders').delete().eq('id', id);
    await loadReminders();
  }

  return (
    <AquaBackground>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>{profile?.farm_name || 'Your farm'} · {user?.email}</Text>

        <View style={styles.tabRow}>
          {(
            [
              { key: 'ponds', label: 'Ponds' },
              { key: 'reminders', label: 'Reminders' },
              { key: 'about', label: 'About' },
            ] as const
          ).map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabPill, tab === t.key && styles.tabActive]}
              onPress={() => setTab(t.key)}
            >
              <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'ponds' && (
          <>
            <GlassCard theme={colors} style={{ marginBottom: 14 }}>
              <Text style={styles.sectionTitle}>Add a pond</Text>
              <TextInput style={styles.input} placeholder="Pond name" placeholderTextColor={colors.textDimDark} value={pondName} onChangeText={setPondName} />
              <TextInput style={styles.input} placeholder="Species (optional)" placeholderTextColor={colors.textDimDark} value={species} onChangeText={setSpecies} />
              <View style={styles.rowInputs}>
                <TextInput style={styles.smallInput} placeholder="Max °C" placeholderTextColor={colors.textDimDark} value={tempMax} onChangeText={setTempMax} keyboardType="decimal-pad" />
                <TextInput style={styles.smallInput} placeholder="pH min" placeholderTextColor={colors.textDimDark} value={phMin} onChangeText={setPhMin} keyboardType="decimal-pad" />
                <TextInput style={styles.smallInput} placeholder="pH max" placeholderTextColor={colors.textDimDark} value={phMax} onChangeText={setPhMax} keyboardType="decimal-pad" />
                <TextInput style={styles.smallInput} placeholder="Max NTU" placeholderTextColor={colors.textDimDark} value={turbMax} onChangeText={setTurbMax} keyboardType="decimal-pad" />
              </View>
              <TouchableOpacity style={[styles.primaryBtn, busy && { opacity: 0.6 }]} onPress={addPond} disabled={busy}>
                <Plus size={18} color="#04211C" />
                <Text style={styles.primaryText}> Add pond</Text>
              </TouchableOpacity>
            </GlassCard>

            {ponds.map((p) => (
              <GlassCard key={p.id} theme={colors} style={{ marginBottom: 12 }}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowGap}>
                    <Waves size={20} color={colors.teal} />
                    <View>
                      <Text style={styles.cardTitle}>{p.name}</Text>
                      <Text style={styles.cardMeta}>
                        {p.species || 'Mixed stock'} · {p.location || 'No location'}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => deletePond(p)} disabled={busy}>
                    <Trash2 size={20} color={colors.danger} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.cardMeta}>
                  Limits: ≤{Number(p.temp_max)}°C · pH {Number(p.ph_min)}–{Number(p.ph_max)} · ≤{Number(p.turbidity_max)} NTU
                </Text>
              </GlassCard>
            ))}
          </>
        )}

        {tab === 'reminders' && (
          <>
            <GlassCard theme={colors} style={{ marginBottom: 14 }}>
              <Text style={styles.sectionTitle}>New reminder</Text>
              <TextInput style={styles.input} placeholder="e.g. Feed pond A at 8am" placeholderTextColor={colors.textDimDark} value={reminderTitle} onChangeText={setReminderTitle} />
              <TouchableOpacity style={[styles.primaryBtn, busy && { opacity: 0.6 }]} onPress={addReminder} disabled={busy}>
                <Bell size={18} color="#04211C" />
                <Text style={styles.primaryText}> Add reminder</Text>
              </TouchableOpacity>
            </GlassCard>

            {reminders.map((r) => (
              <GlassCard key={r.id} theme={colors} style={{ marginBottom: 10 }}>
                <View style={styles.rowBetween}>
                  <TouchableOpacity style={styles.rowGap} onPress={() => toggleReminder(r.id, !r.done)}>
                    {r.done ? (
                      <CheckCircle2 size={22} color={colors.good} />
                    ) : (
                      <Circle size={22} color={colors.textDimDark} />
                    )}
                    <Text style={[styles.cardTitle, r.done && styles.doneText]}>{r.title}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteReminder(r.id)}>
                    <Trash2 size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            ))}
            {reminders.length === 0 && (
              <Text style={styles.emptyBody}>No reminders yet. Add feeding or water-change tasks.</Text>
            )}
          </>
        )}

        {tab === 'about' && (
          <>
            <GlassCard theme={colors} style={{ marginBottom: 12 }}>
              <View style={styles.rowGap}>
                <Info size={20} color={colors.teal} />
                <Text style={styles.cardTitle}>AquaSmart Phase 2</Text>
              </View>
              <Text style={styles.cardBody}>
                AI &amp; IoT fish farm monitoring. Phase 2 adds real accounts (email + Google),
                cloud-synced ponds, reminders, and per-pond thresholds. Sensor values are simulated
                until your ESP32 nodes publish real telemetry.
              </Text>
            </GlassCard>
            <GlassCard theme={colors} style={{ marginBottom: 12 }}>
              <View style={styles.rowGap}>
                <Fish size={20} color={colors.teal} />
                <Text style={styles.cardTitle}>Coming next</Text>
              </View>
              <Text style={styles.cardBody}>
                ESP32 MQTT telemetry, real YOLOv8 camera stream, PDF/CSV reports, push notifications
                for critical alerts.
              </Text>
            </GlassCard>
            <GlassCard theme={colors} style={{ marginBottom: 12 }}>
              <View style={styles.rowGap}>
                <ShieldCheck size={20} color={colors.teal} />
                <Text style={styles.cardTitle}>Privacy</Text>
              </View>
              <Text style={styles.cardBody}>
                Your farm data is private to your account and stored securely in the cloud.
              </Text>
            </GlassCard>
          </>
        )}

        <TouchableOpacity style={styles.signOutBtn} onPress={signOut}>
          <LogOut size={20} color={colors.danger} />
          <Text style={[styles.primaryText, { color: colors.danger }]}> Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40, paddingTop: 52 },
  title: { color: colors.textDark, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.textDimDark, fontSize: 13, marginTop: 2, marginBottom: 16 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tabPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderDark,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  tabText: { color: colors.textDimDark, fontWeight: '700', fontSize: 13 },
  tabTextActive: { color: '#04211C' },
  sectionTitle: { color: colors.textDark, fontWeight: '800', fontSize: 16, marginBottom: 10 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: colors.borderDark,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 46,
    color: colors.textDark,
    marginBottom: 10,
    fontSize: 14,
  },
  rowInputs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  smallInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: colors.borderDark,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    minHeight: 46,
    color: colors.textDark,
    fontSize: 13,
  },
  primaryBtn: {
    backgroundColor: colors.teal,
    borderRadius: 14,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryText: { color: '#04211C', fontWeight: '800', fontSize: 15 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  cardTitle: { color: colors.textDark, fontWeight: '800', fontSize: 15 },
  cardMeta: { color: colors.textDimDark, fontSize: 12, marginTop: 6 },
  cardBody: { color: colors.textDimDark, fontSize: 13, lineHeight: 20, marginTop: 8 },
  doneText: { textDecorationLine: 'line-through', color: colors.textDimDark },
  emptyBody: { color: colors.textDimDark, textAlign: 'center', marginTop: 8 },
  signOutBtn: {
    marginTop: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: `${colors.danger}55`,
    backgroundColor: `${colors.danger}14`,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
});
