// SMS code
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Screen, Spacer, T, TopBar } from '../components/ui';
import { ltr, useLang } from '../lib/i18n';
import { colors } from '../lib/theme';
import { phone } from '../lib/store';

export default function Otp() {
  const router = useRouter();
  const { t } = useLang();
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [secs, setSecs] = useState(42);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (secs <= 0) return;
    const id = setTimeout(() => setSecs(secs - 1), 1000);
    return () => clearTimeout(id);
  }, [secs]);

  const verify = () => {
    // TODO: check the code with Supabase Auth. For now any 4 digits except 0000 pass.
    if (code === '0000') return setError(true);
    router.replace('/home');
  };

  return (
    <Screen>
      <TopBar right={<T size={12} color={colors.muted}>{t.step1of4}</T>} />
      <T w={500} size={28}>{t.otpTitle}</T>
      <T color={colors.muted} style={{ marginTop: 6, marginBottom: 24 }}>
        {t.otpBody(ltr(phone))}
      </T>

      <Pressable onPress={() => input.current?.focus()} style={st.cells} accessibilityLabel={t.otpTitle}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              st.cell,
              code.length === i && { borderColor: colors.accent, backgroundColor: '#FFFFFF' },
              error && { borderColor: colors.red },
            ]}
          >
            <T w={500} size={26} style={{ textAlign: 'center' }}>{code[i] ?? ''}</T>
          </View>
        ))}
      </Pressable>
      <TextInput
        ref={input}
        value={code}
        onChangeText={(v) => {
          setError(false);
          setCode(v.replace(/\D/g, '').slice(0, 4));
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        style={st.hidden}
      />
      {error ? <T size={13} color={colors.red} style={{ marginTop: 12 }}>{t.wrongCode}</T> : null}
      <T size={13} color={colors.muted} style={{ marginTop: 16 }}>
        {t.resendIn} 0:{String(secs).padStart(2, '0')}
      </T>

      <Spacer />
      <Button label={t.verify} disabled={code.length < 4} onPress={verify} />
    </Screen>
  );
}

const st = StyleSheet.create({
  cells: { flexDirection: 'row', gap: 10, direction: 'ltr' },
  cell: {
    flex: 1,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: { position: 'absolute', opacity: 0, height: 1, width: 1 },
});
