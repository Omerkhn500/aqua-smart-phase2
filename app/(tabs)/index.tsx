import { useMemo, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Video, Power, Bell, Plus, RefreshCw, Waves, Thermometer, FlaskConical, Eye, Droplets } from 'lucide-react-native';
import { useFarmData } from '@/hooks/useFarmData';
import { useAuth } from '@/lib/auth';
import { AquaBackground } from '@/components/AquaBackground';
import { GlassCard, StatusChip } from '@/components/ui';
import { RingGauge } from '@/components/RingGauge';
import { colors } from '@/lib/theme';
import {
  tempLevel,
  phLevel,
  turbidityLevel,
  oxygenRiskLevel,
  LEVEL_COLORS,
  LEVEL_LABELS,
  Level,
} from '@/lib/types';
import { timeAgo } from '@/lib/simulate';

export default function HomeScreen() {
  const { profile, user } = useAuth();
  const { ponds, selectedPond, setSelectedPondId, alerts, loading, error, reload, readingsFor } =
    useFarmData();
  const [tick, setTick] = useState(0);

  const latest = useMemo(() => {
    if (!selectedPond) return null;
    const rs = readingsFor(selectedPond, 1, 2);
    return rs[rs.length - 1];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPond, tick]);

  if (loading && ponds.length === 0) {
    return (
      <AquaBackground>
        <View style={[styles.center, { flex: 1 }]}>
          <Droplets size={36} color={colors.teal} />
          <Text style={{ color: colors.textDimDark, marginTop: 12 }}>Loading your farm…</Text>
        </View>
      </AquaBackground>
    );
  }

  if (!selectedPond) {
    return (
      <AquaBackground>
        <View style={[styles.center, { flex: 1, padding: 32 }]}>
          <Waves size={40} color={colors.teal} />
          <Text style={styles.emptyTitle}>No ponds yet</Text>
          <Text style={styles.emptyBody}>Add your first pond to start monitoring water quality.</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/(tabs)/settings')}>
            <Plus size={20} color="#04211C" />
            <Text style={styles.primaryText}> Add a pond</Text>
          </TouchableOpacity>
          {!!error && <Text style={styles.error}>{error}</Text>}
        </View>
      </AquaBackground>
    );
  }

  const t: Level = tempLevel(latest!.temperature, Number(selectedPond.temp_max));
  const p: Level = phLevel(latest!.ph, Number(selectedPond.ph_min), Number(selectedPond.ph_max));
  const u: Level = turbidityLevel(latest!.turbidity, Number(selectedPond.turbidity_max));
  const g: Level = oxygenRiskLevel(latest!.oxygen_risk);
  const dangerCount = alerts.filter((a) => a.level === 'danger').length;

  return (
    <AquaBackground>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hello}>
              {profile?.full_name ? `Hi, ${profile.full_name.split(' ')[0]}` : 'Your farm'}
            </Text>
            <Text style={styles.farm}>{profile?.farm_name || 'AquaSmart'}</Text>
          </View>
          <TouchableOpacity onPress={() => { setTick(tick + 1); reload(); }}>
            <RefreshCw size={22} color={colors.textDimDark} />
          </TouchableOpacity>
        </View>

        <View style={styles.pondRow}>
          {ponds.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => setSelectedPondId(p.id)}
              style={[styles.pondPill, selectedPond.id === p.id && styles.pondPillActive]}
            >
              <Text
                style={[
                  styles.pondPillText,
                  selectedPond.id === p.id && styles.pondPillTextActive,
                ]}
                numberOfLines={1}
              >
                {p.name}
              </Text>
            </Pressable>
          ))}
          <Pressable style={[styles.pondPill, { borderStyle: 'dashed' }]} onPress={() => router.push('/(tabs)/settings')}>
            <Plus size={16} color={colors.teal} />
          </Pressable>
        </View>

        <GlassCard theme={colors} style={{ marginBottom: 12 }}>
          <View style={styles.onlineRow}>
            <View style={styles.dot} />
            <Text style={styles.onlineText}>Sensor node online</Text>
            <Text style={styles.time}>{timeAgo(latest!.recorded_at)}</Text>
          </View>
        </GlassCard>

        <View style={styles.grid}>
          {(
            [
              { label: 'Temperature', icon: <Thermometer size={18} color={LEVEL_COLORS[t]} />, level: t, fraction: (latest!.temperature - 15) / 25, value: latest!.temperature.toFixed(1), unit: '°C' },
              { label: 'pH', icon: <FlaskConical size={18} color={LEVEL_COLORS[p]} />, level: p, fraction: latest!.ph / 14, value: latest!.ph.toFixed(2), unit: 'pH' },
              { label: 'Turbidity', icon: <Waves size={18} color={LEVEL_COLORS[u]} />, level: u, fraction: latest!.turbidity / 100, value: latest!.turbidity.toFixed(0), unit: 'NTU' },
              { label: 'Oxygen risk', icon: <Eye size={18} color={LEVEL_COLORS[g]} />, level: g, fraction: latest!.oxygen_risk, value: `${Math.round(latest!.oxygen_risk * 100)}%`, unit: 'vision' },
            ] as const
          ).map((tile) => (
            <GlassCard key={tile.label} theme={colors} style={styles.tile}>
              <View style={styles.tileHeader}>
                {tile.icon}
                <Text style={styles.tileLabel}>{tile.label}</Text>
              </View>
              <RingGauge
                fraction={tile.fraction}
                color={LEVEL_COLORS[tile.level]}
                value={tile.value}
                unit={tile.unit}
                textColor={colors.textDark}
                dimColor={colors.borderDark}
              />
              <StatusChip label={LEVEL_LABELS[tile.level]} color={LEVEL_COLORS[tile.level]} />
            </GlassCard>
          ))}
        </View>

        <View style={styles.quickRow}>
          {(
            [
              { label: 'Camera', icon: <Video size={26} color={colors.textDark} />, route: '/(tabs)/camera' },
              { label: 'Control', icon: <Power size={26} color={colors.textDark} />, route: '/(tabs)/sensors' },
              { label: dangerCount > 0 ? `${dangerCount} critical` : 'Alerts', icon: <Bell size={26} color={dangerCount > 0 ? colors.danger : colors.textDark} />, route: '/(tabs)/alerts' },
            ] as const
          ).map((q) => (
            <TouchableOpacity key={q.label} style={styles.quickBtn} onPress={() => router.push(q.route as any)}>
              {q.icon}
              <Text style={styles.quickText}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  center: { alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 52, marginBottom: 14 },
  hello: { color: colors.textDark, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  farm: { color: colors.textDimDark, fontSize: 13, marginTop: 2 },
  pondRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  pondPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderDark,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: '48%',
  },
  pondPillActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  pondPillText: { color: colors.textDimDark, fontWeight: '700', fontSize: 13 },
  pondPillTextActive: { color: '#04211C' },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.good },
  onlineText: { color: colors.textDark, fontWeight: '600', flex: 1, fontSize: 14 },
  time: { color: colors.textDimDark, fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.5%', flexGrow: 1, alignItems: 'center', gap: 8, paddingVertical: 18 },
  tileHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tileLabel: { color: colors.textDark, fontWeight: '700', fontSize: 13 },
  quickRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  quickBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: colors.borderDark,
    borderWidth: 1,
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 18,
    gap: 6,
  },
  quickText: { color: colors.textDark, fontWeight: '700', fontSize: 13 },
  emptyTitle: { color: colors.textDark, fontSize: 22, fontWeight: '800', marginTop: 12 },
  emptyBody: { color: colors.textDimDark, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  primaryBtn: { backgroundColor: colors.teal, borderRadius: 16, paddingHorizontal: 22, minHeight: 50, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', marginTop: 20 },
  primaryText: { color: '#04211C', fontWeight: '800', fontSize: 15 },
  error: { color: colors.danger, marginTop: 12, textAlign: 'center' },
});
