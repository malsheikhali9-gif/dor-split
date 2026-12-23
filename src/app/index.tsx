// Welcome
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Button, Screen, Spacer, T } from '../components/ui';
import { useLang } from '../lib/i18n';
import { colors } from '../lib/theme';

export default function Welcome() {
  const router = useRouter();
  const { t, lang, setLang } = useLang();

  return (
    <Screen pad={false}>
      <View style={st.photoWrap}>
        <Image
          source={require('../../assets/images/welcome_cafe.jpg')}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="center"
          accessibilityIgnoresInvertColors
        />
        {/* soft dark at top and bottom so the logo and buttons stay readable */}
        <LinearGradient colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']} style={st.shadeTop} />
        <View style={st.topBar}>
          <T w={700} size={22} color="#FFFFFF">
            {t.appName}
          </T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              style={st.glassPill}
            >
              <T size={13} color="#FFFFFF">
                {lang === 'ar' ? 'English' : 'العربية'}
              </T>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.push('/signup')} style={st.glassPill}>
              <T size={13} color="#FFFFFF">
                {t.logIn}
              </T>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 28 }}>
        <T w={500} size={34} style={{ lineHeight: 40 }}>
          {t.welcomeTitle1}
        </T>
        <T w={500} size={34} color={colors.muted} style={{ lineHeight: 40 }}>
          {t.welcomeTitle2}
        </T>
        <T size={15} color={colors.muted} style={{ marginTop: 12 }}>
          {t.welcomeBody}
        </T>
        <Spacer />
        <Button label={t.getStarted} onPress={() => router.push('/signup')} />
        <Button label={t.haveAccount} kind="secondary" style={{ marginTop: 10, marginBottom: 8 }} onPress={() => router.push('/signup')} />
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  photoWrap: {
    height: '52%',
    marginHorizontal: 8,
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  shadeTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 140,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  glassPill: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
  },
});
