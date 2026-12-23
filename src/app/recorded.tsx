// Payment recorded
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Screen, T } from '../components/ui';
import { Icon } from '../components/Icon';
import { money, useLang } from '../lib/i18n';
import { PersonId, people, useStore } from '../lib/store';
import { colors } from '../lib/theme';

export default function Recorded() {
  const params = useLocalSearchParams<{ group: string; to: PersonId; amount: string }>();
  const router = useRouter();
  const { t, lang } = useLang();
  const g = useStore().groups.find((x) => x.id === params.group);
  const p = people[(params.to ?? 'sara') as PersonId];

  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 44,
            backgroundColor: colors.ink,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <Icon name="check" size={36} color="#FFFFFF" stroke={2.4} />
        </View>
        <T w={500} size={26} style={{ textAlign: 'center' }}>{t.recorded}</T>
        <T w={500} size={20} style={{ textAlign: 'center', marginTop: 4 }}>{money(Number(params.amount ?? 0), lang)}</T>
        <T color={colors.muted} style={{ textAlign: 'center', marginTop: 8 }}>
          {t.recordedBody(p[lang], g ? g.name[lang] : '')}
        </T>
      </View>
      <Button label={t.done} onPress={() => (g ? router.replace({ pathname: '/group/[id]', params: { id: g.id } }) : router.replace('/home'))} />
    </Screen>
  );
}
