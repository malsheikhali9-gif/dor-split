// All groups
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Screen, T } from '../../components/ui';
import { GroupRow } from '../../components/GroupRow';
import { useLang } from '../../lib/i18n';
import { useStore } from '../../lib/store';

export default function Groups() {
  const router = useRouter();
  const { t } = useLang();
  const { groups } = useStore();

  return (
    <Screen>
      <T w={500} size={28} style={{ marginTop: 16, marginBottom: 16 }}>{t.groups}</T>
      <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 180 }} showsVerticalScrollIndicator={false}>
        {groups.map((g) => (
          <GroupRow key={g.id} group={g} />
        ))}
        <View style={{ height: 8 }} />
        <Button label={t.newGroup} kind="secondary" onPress={() => router.push('/new-group')} />
      </ScrollView>
    </Screen>
  );
}
