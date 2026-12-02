import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Droplets, Fish, MapPin, ArrowRight } from 'lucide-react-native';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { AquaBackground } from '@/components/AquaBackground';
import { colors } from '@/lib/theme';

export default function OnboardingScreen() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [pondName, setPondName] = useState('');
  const [species, setSpecies] = useState('');
  const [location, setLocation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Signed-in users who already onboarded go straight in; signed-out users
    // must sign in first.
    if (!user) {
      router.replace('/(auth)');
      return;
    }
    if (profile === null) {
      // profile row may still be loading
      const t = setTimeout(() => setReady(true), 1200);
      return () => clearTimeout(t);
    }
    if (profile.full_name || profile.farm_name) {
      router.replace('/(tabs)');
    } else {
      setReady(true);
      setFullName(profile.full_name);
    }
  }, [user, profile]);

  async function finish() {
    if (!user) return;
    if (!fullName.trim() || !farmName.trim() || !pondName.trim()) {
      setError('Fill in your name, farm name, and first pond name.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { error: e1 } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim(), farm_name: farmName.trim() })
        .eq('id', user.id);
      if (e1) throw e1;

      const { data: pond, error: e2 } = await supabase
        .from('ponds')
        .insert({ name: pondName.trim(), species: species.trim(), location: location.trim() })
        .select()
        .single();
      if (e2) throw e2;

      await supabase.from('control_states').insert({ pond_id: pond.id, auto_mode: true });

      await refreshProfile();
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(String(e?.message ?? 'Could not save. Try again.'));
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <AquaBackground>
        <View style={[styles.center, { flex: 1 }]}>
          <ActivityIndicator color={colors.teal} size="large" />
        </View>
      </AquaBackground>
    );
  }

  return (
    <AquaBackground>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Droplets size={40} color={colors.teal} />
          <Text style={styles.title}>Welcome to AquaSmart</Text>
          <Text style={styles.subtitle}>
            Set up your farm once — you can add more ponds any time.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>You</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Your full name"
              placeholderTextColor={colors.textDimDark}
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
          </View>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Farm name (e.g. Green Valley Fisheries)"
              placeholderTextColor={colors.textDimDark}
              value={farmName}
              onChangeText={setFarmName}
              autoCapitalize="words"
            />
          </View>

          <Text style={[styles.section, { marginTop: 20 }]}>Your first pond</Text>
          <View style={styles.inputWrap}>
            <Fish size={20} color={colors.textDimDark} />
            <TextInput
              style={styles.input}
              placeholder="Pond name (e.g. Pond A – Tilapia)"
              placeholderTextColor={colors.textDimDark}
              value={pondName}
              onChangeText={setPondName}
            />
          </View>
          <View style={styles.inputWrap}>
            <Fish size={20} color={colors.textDimDark} />
            <TextInput
              style={styles.input}
              placeholder="Fish species (e.g. Tilapia)"
              placeholderTextColor={colors.textDimDark}
              value={species}
              onChangeText={setSpecies}
            />
          </View>
          <View style={styles.inputWrap}>
            <MapPin size={20} color={colors.textDimDark} />
            <TextInput
              style={styles.input}
              placeholder="Location (optional)"
              placeholderTextColor={colors.textDimDark}
              value={location}
              onChangeText={setLocation}
            />
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity
            style={[styles.primaryBtn, busy && { opacity: 0.6 }]}
            onPress={finish}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#04211C" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.primaryText}>Enter dashboard</Text>
                <ArrowRight size={20} color="#04211C" />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingVertical: 48 },
  center: { alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center', marginBottom: 22 },
  title: { color: colors.textDark, fontSize: 26, fontWeight: '800', marginTop: 8, letterSpacing: -0.5 },
  subtitle: { color: colors.textDimDark, marginTop: 6, textAlign: 'center', lineHeight: 20, fontSize: 14 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: colors.borderDark,
    borderWidth: 1,
    borderRadius: 24,
    padding: 22,
  },
  section: { color: colors.teal, fontWeight: '800', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  inputWrap: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: colors.borderDark,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 50,
    justifyContent: 'center',
    marginTop: 10,
  },
  input: { color: colors.textDark, fontSize: 15 },
  error: { color: colors.danger, marginTop: 12, fontSize: 13 },
  primaryBtn: { backgroundColor: colors.teal, borderRadius: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  primaryText: { color: '#04211C', fontSize: 16, fontWeight: '800' },
});
