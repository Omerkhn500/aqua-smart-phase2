import { View, Text, StyleSheet } from 'react-native';
import { SplashScreen, Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider, useAuth } from '@/lib/auth';
import { AquaBackground } from '@/components/AquaBackground';
import { colors } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

function Gate() {
  const { loading, session, profile } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!session) router.replace('/(auth)');
    else if (profile && !profile.full_name && !profile.farm_name) router.replace('/(onboarding)');
  }, [loading, session, profile]);

  if (!loading) return null;

  return (
    <AquaBackground>
      <View style={styles.center}>
        <Text style={styles.logo}>AquaSmart</Text>
        <Text style={styles.tag}>AI &amp; IoT Fish Farm Monitoring</Text>
        {loading && <Text style={styles.hint}>Loading…</Text>}
      </View>
    </AquaBackground>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <AuthProvider>
      <View style={styles.root}>
        <Gate />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="light" />
      </View>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDark },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { color: colors.textDark, fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  tag: { color: colors.textDimDark, marginTop: 8, fontSize: 14 },
  hint: { color: colors.teal, marginTop: 24, fontSize: 13 },
});
