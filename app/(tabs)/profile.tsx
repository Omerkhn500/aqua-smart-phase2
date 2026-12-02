import { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {
  User,
  Building2,
  Phone,
  KeyRound,
  Save,
  CheckCircle2,
  Droplets,
} from 'lucide-react-native';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { AquaBackground } from '@/components/AquaBackground';
import { GlassCard } from '@/components/ui';
import { colors } from '@/lib/theme';

type Section = 'farm' | 'password';

export default function ProfileScreen() {
  const { user, profile, refreshProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingFarm, setSavingFarm] = useState(false);
  const [farmSaved, setFarmSaved] = useState(false);
  const [farmError, setFarmError] = useState<string | null>(null);

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [passSaved, setPassSaved] = useState(false);

  const [section, setSection] = useState<Section>('farm');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setFarmName(profile.farm_name);
      setPhone((profile as any).phone ?? '');
    }
  }, [profile]);

  async function saveFarm() {
    if (!user) return;
    setFarmSaved(false);
    setFarmError(null);
    if (!fullName.trim() || !farmName.trim()) {
      setFarmError('Your name and farm name cannot be empty.');
      return;
    }
    setSavingFarm(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        farm_name: farmName.trim(),
        phone: phone.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    setSavingFarm(false);
    if (error) {
      setFarmError(error.message);
      return;
    }
    await refreshProfile();
    setFarmSaved(true);
    setTimeout(() => setFarmSaved(false), 3000);
  }

  async function savePassword() {
    setPassSaved(false);
    setPassError(null);
    if (newPass.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('New passwords do not match.');
      return;
    }
    setSavingPass(true);
    // Re-authenticate first so a stolen device can't just change the password.
    if (user?.email) {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPass,
      });
      if (signInError) {
        setSavingPass(false);
        setPassError('Current password is incorrect.');
        return;
      }
    }
    const { error } = await supabase.auth.updateUser({ password: newPass });
    setSavingPass(false);
    if (error) {
      setPassError(error.message);
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setPassSaved(true);
    setTimeout(() => setPassSaved(false), 4000);
  }

  return (
    <AquaBackground>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Droplets size={30} color={colors.teal} />
          </View>
          <Text style={styles.name}>{profile?.full_name || 'Farmer'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabPill, section === 'farm' && styles.tabActive]}
            onPress={() => setSection('farm')}
          >
            <Text style={[styles.tabText, section === 'farm' && styles.tabTextActive]}>
              Farm details
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabPill, section === 'password' && styles.tabActive]}
            onPress={() => setSection('password')}
          >
            <Text style={[styles.tabText, section === 'password' && styles.tabTextActive]}>
              Password
            </Text>
          </TouchableOpacity>
        </View>

        {section === 'farm' && (
          <GlassCard style={styles.card}>
            <Text style={styles.sectionTitle}>Contact &amp; farm</Text>
            <View style={styles.inputWrap}>
              <User size={20} color={colors.textDimDark} />
              <TextInput
                style={styles.input}
                placeholder="Full name"
                placeholderTextColor={colors.textDimDark}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>
            <View style={styles.inputWrap}>
              <Building2 size={20} color={colors.textDimDark} />
              <TextInput
                style={styles.input}
                placeholder="Farm name"
                placeholderTextColor={colors.textDimDark}
                value={farmName}
                onChangeText={setFarmName}
                autoCapitalize="words"
              />
            </View>
            <View style={styles.inputWrap}>
              <Phone size={20} color={colors.textDimDark} />
              <TextInput
                style={styles.input}
                placeholder="Phone number (optional)"
                placeholderTextColor={colors.textDimDark}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {!!farmError && <Text style={styles.error}>{farmError}</Text>}
            {farmSaved && (
              <View style={styles.savedRow}>
                <CheckCircle2 size={16} color={colors.good} />
                <Text style={styles.savedText}>Profile saved</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, savingFarm && { opacity: 0.6 }]}
              onPress={saveFarm}
              disabled={savingFarm}
            >
              {savingFarm ? (
                <ActivityIndicator color="#04211C" />
              ) : (
                <View style={styles.btnRow}>
                  <Save size={18} color="#04211C" />
                  <Text style={styles.primaryText}>Save changes</Text>
                </View>
              )}
            </TouchableOpacity>
          </GlassCard>
        )}

        {section === 'password' && (
          <GlassCard style={styles.card}>
            <Text style={styles.sectionTitle}>Change password</Text>
            <View style={styles.inputWrap}>
              <KeyRound size={20} color={colors.textDimDark} />
              <TextInput
                style={styles.input}
                placeholder="Current password"
                placeholderTextColor={colors.textDimDark}
                value={currentPass}
                onChangeText={setCurrentPass}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
            <View style={styles.inputWrap}>
              <KeyRound size={20} color={colors.textDimDark} />
              <TextInput
                style={styles.input}
                placeholder="New password (min 6 characters)"
                placeholderTextColor={colors.textDimDark}
                value={newPass}
                onChangeText={setNewPass}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
            <View style={styles.inputWrap}>
              <KeyRound size={20} color={colors.textDimDark} />
              <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                placeholderTextColor={colors.textDimDark}
                value={confirmPass}
                onChangeText={setConfirmPass}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            {!!passError && <Text style={styles.error}>{passError}</Text>}
            {passSaved && (
              <View style={styles.savedRow}>
                <CheckCircle2 size={16} color={colors.good} />
                <Text style={styles.savedText}>Password updated</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, savingPass && { opacity: 0.6 }]}
              onPress={savePassword}
              disabled={savingPass}
            >
              {savingPass ? (
                <ActivityIndicator color="#04211C" />
              ) : (
                <View style={styles.btnRow}>
                  <KeyRound size={18} color="#04211C" />
                  <Text style={styles.primaryText}>Update password</Text>
                </View>
              )}
            </TouchableOpacity>
          </GlassCard>
        )}
      </ScrollView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40, paddingTop: 52 },
  hero: { alignItems: 'center', marginBottom: 20 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(20,184,166,0.15)',
    borderColor: colors.teal,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: colors.textDark, fontSize: 22, fontWeight: '800', marginTop: 10, letterSpacing: -0.5 },
  email: { color: colors.textDimDark, fontSize: 13, marginTop: 2 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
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
  card: { marginBottom: 14 },
  sectionTitle: { color: colors.textDark, fontWeight: '800', fontSize: 16, marginBottom: 10 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: colors.borderDark,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 50,
    marginTop: 10,
  },
  input: { flex: 1, color: colors.textDark, fontSize: 15 },
  error: { color: colors.danger, marginTop: 12, fontSize: 13 },
  savedRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  savedText: { color: colors.good, fontSize: 13, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: colors.teal,
    borderRadius: 14,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  primaryText: { color: '#04211C', fontWeight: '800', fontSize: 15 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
