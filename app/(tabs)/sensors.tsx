import { useMemo, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Switch } from 'react-native';
import { Power, Wind, RefreshCw } from 'lucide-react-native';
import { useFarmData, getControlState, setControlState } from '@/hooks/useFarmData';
import { AquaBackground } from '@/components/AquaBackground';
import { GlassCard, StatusChip } from '@/components/ui';
import { colors } from '@/lib/theme';
import { ControlState } from '@/lib/types';
import { SimpleChart } from '@/components/SimpleChart';

export default function SensorsScreen() {
  const { selectedPond, readingsFor, loading, reload } = useFarmData();
  const [control, setControl] = useState<ControlState | null>(null);
  const [busy, setBusy] = useState(false);

  useMemo(() => {
    if (selectedPond) {
      getControlState(selectedPond.id).then(setControl);
    }
  }, [selectedPond]);

  const history = useMemo(() => {
    if (!selectedPond) return null;
    // 24 points, 30 min apart = last 12 hours
    return readingsFor(selectedPond, 24, 30);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPond]);

  async function toggle(patch: Partial<ControlState>) {
    if (!selectedPond || busy) return;
    setBusy(true);
    const next = await setControlState(selectedPond.id, patch);
    if (next) setControl(next);
    setBusy(false);
  }

  if (!selectedPond || !history) {
    return (
      <AquaBackground>
        <View style={[styles.center, { flex: 1, padding: 32 }]}>
          <Text style={styles.emptyTitle}>No pond selected</Text>
          <Text style={styles.emptyBody}>Add a pond first, then live sensor data appears here.</Text>
        </View>
      </AquaBackground>
    );
  }

  return (
    <AquaBackground>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Live sensors</Text>
            <Text style={styles.subtitle}>{selectedPond.name} · last 12 hours</Text>
          </View>
          <TouchableOpacity onPress={reload}>
            <RefreshCw size={22} color={colors.textDimDark} />
          </TouchableOpacity>
        </View>

        <GlassCard theme={colors} style={{ marginBottom: 14 }}>
          <Text style={styles.chartLabel}>Temperature °C (limit {Number(selectedPond.temp_max)})</Text>
          <SimpleChart
            data={history.map((r) => r.temperature)}
            limit={Number(selectedPond.temp_max)}
            color="#F97316"
            dimColor={colors.borderDark}
          />
        </GlassCard>

        <GlassCard theme={colors} style={{ marginBottom: 14 }}>
          <Text style={styles.chartLabel}>pH (safe {Number(selectedPond.ph_min)}–{Number(selectedPond.ph_max)})</Text>
          <SimpleChart
            data={history.map((r) => r.ph)}
            band={[Number(selectedPond.ph_min), Number(selectedPond.ph_max)]}
            color="#38BDF8"
            dimColor={colors.borderDark}
          />
        </GlassCard>

        <GlassCard theme={colors} style={{ marginBottom: 14 }}>
          <Text style={styles.chartLabel}>Turbidity NTU (limit {Number(selectedPond.turbidity_max)})</Text>
          <SimpleChart
            data={history.map((r) => r.turbidity)}
            limit={Number(selectedPond.turbidity_max)}
            color="#A3E635"
            dimColor={colors.borderDark}
          />
        </GlassCard>

        <GlassCard theme={colors} style={{ marginBottom: 14 }}>
          <Text style={styles.chartLabel}>Oxygen risk (vision, 0–100%)</Text>
          <SimpleChart
            data={history.map((r) => r.oxygen_risk * 100)}
            limit={60}
            color="#F43F5E"
            dimColor={colors.borderDark}
          />
        </GlassCard>

        <GlassCard theme={colors}>
          <View style={styles.controlHeader}>
            <Text style={styles.controlTitle}>Pump &amp; aerator</Text>
            {control && (
              <StatusChip
                label={control.auto_mode ? 'AUTO MODE' : 'MANUAL'}
                color={control.auto_mode ? colors.good : colors.warn}
              />
            )}
          </View>
          {control && (
            <>
              <View style={styles.switchRow}>
                <View style={styles.switchLabel}>
                  <Power size={20} color={control.pump_on ? colors.good : colors.textDimDark} />
                  <Text style={styles.switchText}>Water pump</Text>
                </View>
                <Switch
                  value={control.pump_on}
                  onValueChange={(v) => toggle({ pump_on: v })}
                  disabled={control.auto_mode || busy}
                  trackColor={{ true: colors.good, false: colors.borderDark }}
                />
              </View>
              <View style={styles.switchRow}>
                <View style={styles.switchLabel}>
                  <Wind size={20} color={control.aerator_on ? colors.good : colors.textDimDark} />
                  <Text style={styles.switchText}>Aerator</Text>
                </View>
                <Switch
                  value={control.aerator_on}
                  onValueChange={(v) => toggle({ aerator_on: v })}
                  disabled={control.auto_mode || busy}
                  trackColor={{ true: colors.good, false: colors.borderDark }}
                />
              </View>
              <View style={styles.switchRow}>
                <View style={styles.switchLabel}>
                  <Text style={styles.switchText}>Auto mode</Text>
                  <Text style={styles.switchHint}>System toggles devices on threshold breaches</Text>
                </View>
                <Switch
                  value={control.auto_mode}
                  onValueChange={(v) => toggle({ auto_mode: v })}
                  disabled={busy}
                  trackColor={{ true: colors.teal, false: colors.borderDark }}
                />
              </View>
            </>
          )}
        </GlassCard>
        {loading && <Text style={styles.loading}>Refreshing…</Text>}
      </ScrollView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40, paddingTop: 52 },
  center: { alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { color: colors.textDark, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.textDimDark, fontSize: 13, marginTop: 2 },
  chartLabel: { color: colors.textDimDark, fontSize: 12, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  controlHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  controlTitle: { color: colors.textDark, fontSize: 17, fontWeight: '800' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderDark,
  },
  switchLabel: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginRight: 12 },
  switchText: { color: colors.textDark, fontWeight: '700', fontSize: 15 },
  switchHint: { color: colors.textDimDark, fontSize: 12, marginTop: 2 },
  loading: { color: colors.textDimDark, textAlign: 'center', marginTop: 12, fontSize: 12 },
  emptyTitle: { color: colors.textDark, fontSize: 22, fontWeight: '800' },
  emptyBody: { color: colors.textDimDark, textAlign: 'center', marginTop: 8, lineHeight: 20 },
});
