import { useState, useMemo, useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Video, Bot, Eye } from 'lucide-react-native';
import { useFarmData } from '@/hooks/useFarmData';
import { AquaBackground } from '@/components/AquaBackground';
import { GlassCard, StatusChip } from '@/components/ui';
import { colors } from '@/lib/theme';
import { oxygenRiskLevel, LEVEL_COLORS, LEVEL_LABELS } from '@/lib/types';
import { generateReading } from '@/lib/simulate';

// Demo detections standing in for YOLOv8 output. In production these come from
// the vision service publishing to the pond's vision topic.
const DEMO_DETECTIONS = [
  { label: 'fish', conf: 0.94, x: 0.12, y: 0.55, w: 0.18, h: 0.12 },
  { label: 'fish', conf: 0.88, x: 0.45, y: 0.35, w: 0.15, h: 0.1 },
  { label: 'fish', conf: 0.79, x: 0.7, y: 0.62, w: 0.14, h: 0.09 },
  { label: 'surface_gasping', conf: 0.62, x: 0.3, y: 0.15, w: 0.22, h: 0.14 },
];

export default function CameraScreen() {
  const { selectedPond } = useFarmData();
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const t = setTimeout(() => setLoading(false), 700);
      return () => clearTimeout(t);
    }, [])
  );

  const risk = useMemo(() => {
    if (!selectedPond) return 0.1;
    const r = generateReading(selectedPond.id, Number(selectedPond.temp_max), Number(selectedPond.ph_min), Number(selectedPond.ph_max), Number(selectedPond.turbidity_max), 0);
    return r.oxygen_risk;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPond]);

  if (!selectedPond) {
    return (
      <AquaBackground>
        <View style={[styles.center, { flex: 1, padding: 32 }]}>
          <Video size={36} color={colors.textDimDark} />
          <Text style={styles.emptyBody}>Add a pond first to see its camera feed.</Text>
        </View>
      </AquaBackground>
    );
  }

  const level = oxygenRiskLevel(risk);

  return (
    <AquaBackground>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Pond camera</Text>
        <Text style={styles.subtitle}>{selectedPond.name} · YOLOv8 overlay</Text>

        <View style={styles.feedWrap}>
          {loading ? (
            <View style={styles.feedPlaceholder}>
              <ActivityIndicator color={colors.teal} />
              <Text style={styles.feedLoading}>Connecting to stream…</Text>
            </View>
          ) : (
            <View style={[styles.feedPlaceholder, { backgroundColor: '#04101A' }]}>
              {/* Simulated water surface */}
              <View style={styles.water} />
              {DEMO_DETECTIONS.map((d, i) => {
                const isAlert = d.label === 'surface_gasping';
                return (
                  <View
                    key={i}
                    style={[
                      styles.box,
                      {
                        left: `${d.x * 100}%`,
                        top: `${d.y * 100}%`,
                        width: `${d.w * 100}%`,
                        height: `${d.h * 100}%`,
                        borderColor: isAlert ? colors.danger : colors.good,
                      },
                    ]}
                  >
                    <Text style={[styles.boxLabel, { color: isAlert ? colors.danger : colors.good }]}>
                      {d.label} {(d.conf * 100).toFixed(0)}%
                    </Text>
                  </View>
                );
              })}
              <View style={styles.liveRow}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            </View>
          )}
        </View>

        <GlassCard theme={colors} style={{ marginTop: 16 }}>
          <View style={styles.rowBetween}>
            <View style={styles.rowGap}>
              <Eye size={20} color={colors.teal} />
              <Text style={styles.cardTitle}>Oxygen risk (vision)</Text>
            </View>
            <StatusChip label={LEVEL_LABELS[level]} color={LEVEL_COLORS[level]} />
          </View>
          <Text style={styles.cardBody}>
            AI watches the water surface for fish gasping or aggregating — an early sign of low
            dissolved oxygen. Current score: {Math.round(risk * 100)}%.
          </Text>
        </GlassCard>

        <GlassCard theme={colors} style={{ marginTop: 12 }}>
          <View style={styles.rowGap}>
            <Bot size={20} color={colors.teal} />
            <Text style={styles.cardTitle}>How it works</Text>
          </View>
          <Text style={styles.cardBody}>
            A camera above the pond runs a YOLOv8 model. Detections appear as boxes: green for
            normal fish tracking, red when surface gasping is detected. When risk stays high, an
            alert is raised and auto mode can switch the aerator on.
          </Text>
        </GlassCard>
      </ScrollView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40, paddingTop: 52 },
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.textDark, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.textDimDark, fontSize: 13, marginTop: 2, marginBottom: 16 },
  feedWrap: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.borderDark },
  feedPlaceholder: { aspectRatio: 16 / 9, alignItems: 'center', justifyContent: 'center' },
  feedLoading: { color: colors.textDimDark, marginTop: 10, fontSize: 13 },
  water: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '30%',
    bottom: 0,
    backgroundColor: 'rgba(14,107,168,0.35)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(56,189,248,0.4)',
  },
  box: { position: 'absolute', borderWidth: 2, borderRadius: 4 },
  boxLabel: { fontSize: 9, fontWeight: '800', backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 4, paddingVertical: 1, alignSelf: 'flex-start' },
  liveRow: { position: 'absolute', top: 10, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger },
  liveText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  cardTitle: { color: colors.textDark, fontWeight: '800', fontSize: 15 },
  cardBody: { color: colors.textDimDark, fontSize: 13, lineHeight: 20, marginTop: 8 },
  emptyBody: { color: colors.textDimDark, marginTop: 10, textAlign: 'center' },
});
