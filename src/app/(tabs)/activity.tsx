// Everything that happened across all groups
import { ScrollView } from 'react-native';
import { Screen, T } from '../../components/ui';
import { ActivityList } from '../../components/ActivityList';
import { useLang } from '../../lib/i18n';

export default function Activity() {
  const { t } = useLang();
  return (
    <Screen>
      <T w={500} size={28} style={{ marginTop: 16, marginBottom: 16 }}>{t.activity}</T>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <ActivityList />
      </ScrollView>
    </Screen>
  );
}
