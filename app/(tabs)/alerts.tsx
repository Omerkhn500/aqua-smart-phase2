import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Bell, Bot, Gauge } from 'lucide-react-native';
import { useFarmData } from '@/hooks/useFarmData';
import { AquaBackground } from '@/components/AquaBackground';
import { GlassCard, StatusChip } from '@/components/ui';
import { colors } from '@/lib/theme';
import { LEVEL_COLORS, LEVEL_LABELS, Level } from '@/lib/types';
import { timeAgo } from '@/lib/simulate';

type Filter = 'all' | 'sensor' | 'ai';

export default function AlertsScreen() {
  const { alerts, ponds, selectedPondId, loading } = useFarmData();
  const [filter, setFilter] = useState<Filter>('all');

  const pondName = (id: string) => ponds.find((p) => p.id === id)?.name ?? 'Pond';
  const shown = alerts.filter(
    (a) => (filter === 'all' || a.source === filter) && (!selectedPondId || a.pond_id === selectedPondId || ponds.length <= 1)
  );

  return (
    <AquaBackground>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Alerts</Text>
        <Text style={styles.subtitle}>Threshold breaches and AI vision detections</Text>

        <View style={styles.filterRow}>
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'sensor', label: 'Sensors' },
              { key: 'ai', label: 'AI vision' },
            ] as const
          ).map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterPill, filter === f.key && styles.filterActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {shown.length === 0 && !loading && (
          <View style={[styles.center, { paddingVertical: 60 }]}>
            <Bell size={36} color={colors.textDimDark} />
            <Text style={styles.emptyBody}>No alerts yet. Quiet water is good water.</Text>
          </View>
        )}

        {shown.map((a) => (
          <GlassCard key={a.id} theme={colors} style={{ marginBottom: 12 }}>
            <View style={styles.alertHeader}>
              <View style={styles.sourceRow}>
                {a.source === 'ai' ? (
                  <Bot size={18} color={LEVEL_COLORS[a.level as Level]} />
                ) : (
                  <Gauge size={18} color={LEVEL_COLORS[a.level as Level]} />
                )}
                <Text style={styles.pondName}>{pondName(a.pond_id)}</Text>
              </View>
              <StatusChip label={LEVEL_LABELS[a.level as Level]} color={LEVEL_COLORS[a.level as Level]} />
            </View>
            <Text style={styles.alertTitle}>{a.title}</Text>
            <Text style={styles.alertBody}>{a.body}</Text>
            <Text style={styles.alertTime}>{timeAgo(a.created_at)}</Text>
          </GlassCard>
        ))}
      </ScrollView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40, paddingTop: 52 },
  center: { alignItems: 'center' },
  title: { color: colors.textDark, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.textDimDark, fontSize: 13, marginTop: 2, marginBottom: 16 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  filterPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderDark,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  filterActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  filterText: { color: colors.textDimDark, fontWeight: '700', fontSize: 13 },
  filterTextActive: { color: '#04211C' },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sourceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pondName: { color: colors.textDimDark, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  alertTitle: { color: colors.textDark, fontSize: 16, fontWeight: '800' },
  alertBody: { color: colors.textDimDark, fontSize: 13, lineHeight: 19, marginTop: 4 },
  alertTime: { color: colors.textDimDark, fontSize: 11, marginTop: 8 },
  emptyBody: { color: colors.textDimDark, marginTop: 10, textAlign: 'center' },
});
