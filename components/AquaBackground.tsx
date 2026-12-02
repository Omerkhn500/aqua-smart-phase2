import { LinearGradient } from 'expo-linear-gradient';
import { View, StyleSheet } from 'react-native';

// The signature "AquaBackground" from Phase 1: deep ocean gradient backdrop.
export function AquaBackground({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient
      colors={['#06151F', '#0A2A43', '#0E3A52']}
      style={styles.fill}
    >
      <View style={styles.fill}>{children}</View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
