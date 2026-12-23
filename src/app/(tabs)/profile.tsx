// Profile — for now: name, language switch, log out.
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Screen, T } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { Lang, useLang } from '../../lib/i18n';
import { ME, people } from '../../lib/store';
import { colors, radius } from '../../lib/theme';

export default function Profile() {
  const router = useRouter();
  const { t, lang, setLang } = useLang();
  const me = people[ME];

  const option = (l: Lang, label: string) => (
    <Pressable
      key={l}
      accessibilityRole="radio"
      accessibilityState={{ selected: lang === l }}
      onPress={() => setLang(l)}
      style={st.row}
    >
      <T style={{ flex: 1 }}>{label}</T>
      {lang === l ? <Icon name="check" size={18} color={colors.ink} stroke={2.2} /> : null}
    </Pressable>
  );

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 28 }}>
        <Image source={me.photo} style={{ width: 88, height: 88, borderRadius: 44 }} />
        <T w={500} size={20} style={{ marginTop: 12, textAlign: 'center' }}>{me[lang]}</T>
      </View>

      <T size={13} color={colors.muted} style={{ marginBottom: 8 }}>{t.cliqAlias}</T>
      <View style={[st.row, { marginBottom: 20 }]}>
        <T style={{ flex: 1 }}>{me.cliq}</T>
      </View>

      <T size={13} color={colors.muted} style={{ marginBottom: 8 }}>{t.language}</T>
      <View style={{ gap: 8 }}>
        {option('en', t.english)}
        {option('ar', t.arabic)}
      </View>

      <Pressable onPress={() => router.replace('/')} style={[st.row, { marginTop: 24 }]} accessibilityRole="button">
        <T color={colors.red}>{t.logOut}</T>
      </Pressable>
    </Screen>
  );
}

const st = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
    paddingHorizontal: 16,
    height: 56,
  },
});
