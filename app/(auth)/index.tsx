import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Eye, EyeOff, Mail, Lock, User, Droplets, Chrome } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { AquaBackground } from '@/components/AquaBackground';
import { colors, sharedStyles } from '@/lib/theme';

type Mode = 'login' | 'signup' | 'forgot';

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [hidePass, setHidePass] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const title =
    mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create account' : 'Reset password';

  function friendly(msg: string): string {
    if (msg.includes('Invalid login') || msg.includes('invalid credentials'))
      return 'Wrong email or password. Try again.';
    if (msg.includes('already registered') || msg.includes('already exists'))
      return 'That email already has an account. Sign in instead.';
    if (msg.includes('rate limit')) return 'Too many attempts. Wait a minute and retry.';
    if (msg.includes('Password')) return msg;
    return msg;
  }

  async function submit() {
    setError(null);
    setNotice(null);
    const mail = email.trim().toLowerCase();
    if (!mail.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (mode !== 'forgot' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error: e } = await supabase.auth.signInWithPassword({ email: mail, password });
        if (e) throw e;
        router.replace('/(tabs)');
      } else if (mode === 'signup') {
        if (!fullName.trim()) {
          setError('Enter your name.');
          setBusy(false);
          return;
        }
        const { error: e } = await supabase.auth.signUp({
          email: mail,
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (e) throw e;
        router.replace('/(onboarding)');
      } else {
        const { error: e } = await supabase.auth.resetPasswordForEmail(mail);
        if (e) throw e;
        setNotice('If that email exists, a reset link is on its way.');
      }
    } catch (e: any) {
      setError(friendly(String(e?.message ?? 'Something went wrong.')));
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    setError(null);
    setBusy(true);
    try {
      const { error: e } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined },
      });
      if (e) throw e;
    } catch (e: any) {
      setError(String(e?.message ?? 'Google sign-in failed.'));
      setBusy(false);
    }
  }

  return (
    <AquaBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Droplets size={44} color={colors.teal} />
            <Text style={styles.brand}>AquaSmart</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>
              {mode === 'login'
                ? 'Sign in to monitor your ponds.'
                : mode === 'signup'
                  ? 'Create your free AquaSmart account.'
                  : "We'll email you a reset link."}
            </Text>

            {mode === 'signup' && (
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
            )}

            <View style={styles.inputWrap}>
              <Mail size={20} color={colors.textDimDark} />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={colors.textDimDark}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {mode !== 'forgot' && (
              <View style={styles.inputWrap}>
                <Lock size={20} color={colors.textDimDark} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor={colors.textDimDark}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={hidePass}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setHidePass(!hidePass)}>
                  {hidePass ? (
                    <EyeOff size={20} color={colors.textDimDark} />
                  ) : (
                    <Eye size={20} color={colors.textDimDark} />
                  )}
                </TouchableOpacity>
              </View>
            )}

            {!!error && <Text style={styles.error}>{error}</Text>}
            {!!notice && <Text style={styles.notice}>{notice}</Text>}

            <TouchableOpacity
              style={[sharedStyles.button, styles.primaryBtn, busy && { opacity: 0.6 }]}
              onPress={submit}
              disabled={busy}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryText}>{title}</Text>
              )}
            </TouchableOpacity>

            {mode === 'login' && (
              <>
                <TouchableOpacity onPress={() => setMode('forgot')}>
                  <Text style={styles.link}>Forgot password?</Text>
                </TouchableOpacity>
                <View style={styles.dividerRow}>
                  <View style={styles.divider} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.divider} />
                </View>
                <TouchableOpacity
                  style={[sharedStyles.button, styles.googleBtn]}
                  onPress={googleSignIn}
                  disabled={busy}
                >
                  <Chrome size={20} color={colors.textDark} />
                  <Text style={styles.googleText}>Continue with Google</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              onPress={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError(null);
                setNotice(null);
              }}
            >
              <Text style={styles.link}>
                {mode === 'login' ? 'New here? Create account' : 'Already registered? Sign in'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AquaBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  hero: { alignItems: 'center', marginBottom: 20 },
  brand: { color: colors.textDark, fontSize: 30, fontWeight: '800', marginTop: 6, letterSpacing: -1 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: colors.borderDark,
    borderWidth: 1,
    borderRadius: 24,
    padding: 22,
  },
  title: { color: colors.textDark, fontSize: 24, fontWeight: '800', marginBottom: 4 },
  subtitle: { color: colors.textDimDark, fontSize: 14, marginBottom: 18, lineHeight: 20 },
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
    marginTop: 12,
  },
  input: { flex: 1, color: colors.textDark, fontSize: 15 },
  primaryBtn: { backgroundColor: colors.teal, marginTop: 20 },
  primaryText: { color: '#04211C', fontSize: 16, fontWeight: '800' },
  error: { color: colors.danger, marginTop: 12, fontSize: 13, lineHeight: 19 },
  notice: { color: colors.good, marginTop: 12, fontSize: 13, lineHeight: 19 },
  link: { color: colors.teal, textAlign: 'center', marginTop: 16, fontWeight: '700', fontSize: 14 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 14, gap: 10 },
  divider: { flex: 1, height: 1, backgroundColor: colors.borderDark },
  dividerText: { color: colors.textDimDark, fontSize: 12 },
  googleBtn: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: colors.borderDark, borderWidth: 1 },
  googleText: { color: colors.textDark, fontWeight: '700', fontSize: 15 },
});
