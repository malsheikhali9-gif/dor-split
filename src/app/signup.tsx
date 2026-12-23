// Phone number
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Screen, Spacer, T, TopBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { useLang } from '../lib/i18n';
import { colors, fonts, radius } from '../lib/theme';

export default function Signup() {
  const router = useRouter();
  const { t } = useLang();
  const [num, setNum] = useState('');
  const [agree, setAgree] = useState(false);
  const digits = num.replace(/\D/g, '');
  const valid = /^7[789]\d{7}$/.test(digits); // Jordan mobile: 77 / 78 / 79 + 7 digits

  return (
    <Screen>
      <TopBar right={<T size={12} color={colors.muted}>{t.step1of4}</T>} />
      <T w={500} size={28}>{t.phoneTitle}</T>
      <T color={colors.muted} style={{ marginTop: 6, marginBottom: 20 }}>{t.phoneBody}</T>

      <View style={st.field}>
        <T size={12} color={colors.muted}>{t.mobileNumber}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, direction: 'ltr' }}>
          <T size={17}>+962</T>
          <TextInput
            value={num}
            onChangeText={setNum}
            keyboardType="phone-pad"
            placeholder="7X XXX XXXX"
            placeholderTextColor={colors.muted}
            maxLength={11}
            autoFocus
            style={st.input}
            accessibilityLabel={t.mobileNumber}
          />
        </View>
      </View>

      <Spacer />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agree }}
        onPress={() => setAgree(!agree)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}
      >
        <View style={[st.box, agree && { backgroundColor: colors.ink, borderColor: colors.ink }]}>
          {agree ? <Icon name="check" size={14} color="#FFFFFF" stroke={2.4} /> : null}
        </View>
        <T size={13} color={colors.muted}>{t.agreeTerms}</T>
      </Pressable>
      <Button label={t.sendCode} disabled={!valid || !agree} onPress={() => router.push('/otp')} />
    </Screen>
  );
}

const st = StyleSheet.create({
  field: {
    backgroundColor: colors.surface,
    borderRadius: radius.field,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.ink,
  },
  input: {
    flex: 1,
    fontFamily: fonts[400],
    fontSize: 17,
    color: colors.ink,
    paddingVertical: 4,
    textAlign: 'left',
    minWidth: 0,
    outlineStyle: 'none' as any, // web only: hide the browser focus box
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
