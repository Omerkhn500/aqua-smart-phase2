import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { colors } from '@/lib/theme';

export function GlassCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: object;
  theme?: unknown;
}) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.cardDark,
          borderColor: colors.borderDark,
          borderRadius: 20,
          borderWidth: 1,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function StatusChip({ label, color }: { label: string; color: string }) {
  return (
    <View style={[chipStyles.chip, { backgroundColor: `${color}26`, borderColor: `${color}55` }]}>
      <Text style={[chipStyles.text, { color }]}>{label}</Text>
    </View>
  );
}

const chipStyles = StyleSheet.create({
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});

export function Spinner({ light }: { light?: boolean }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={light ? colors.teal : colors.ocean} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
});
