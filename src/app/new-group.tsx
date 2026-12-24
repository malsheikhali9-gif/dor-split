// New group: name, emoji, friends
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Card, Screen, T, TopBar } from '../components/ui';
import { MembersPill } from '../components/People';
import { Icon } from '../components/Icon';
import { useLang } from '../lib/i18n';
import { ME, PersonId, people, useStore } from '../lib/store';
import { colors, fonts } from '../lib/theme';

const emojis = ['🏖️', '🏠', '🍔', '✈️', '⚽', '🎬', '🎉', '☕'];
const friends = (Object.keys(people) as PersonId[]).filter((p) => p !== ME);

export default function NewGroup() {
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const store = useStore();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(emojis[0]);
  const [picked, setPicked] = useState<PersonId[]>([]);
  const [q, setQ] = useState('');

  const toggle = (p: PersonId) => setPicked((xs) => (xs.includes(p) ? xs.filter((x) => x !== p) : [...xs, p]));
  const shown = friends.filter((p) => (people[p].en + people[p].ar).toLowerCase().includes(q.trim().toLowerCase()));

  const create = () => {
    const n = name.trim();
    const id = store.addGroup({ name: { en: n, ar: n }, emoji, members: [ME, ...picked] });
    router.replace({ pathname: '/group/[id]', params: { id } });
  };

  return (
    <Screen>
      <TopBar title={t.newGroup} />
      <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Card>
          <T size={12} color={colors.muted}>{t.groupName}</T>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t.groupNameHint}
            placeholderTextColor="#B5B5B5"
            style={[st.input, { textAlign: isRTL ? 'right' : 'left' }]}
            accessibilityLabel={t.groupName}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {emojis.map((e) => (
              <Pressable
                key={e}
                onPress={() => setEmoji(e)}
                accessibilityRole="radio"
                accessibilityState={{ selected: emoji === e }}
                style={[st.emoji, emoji === e && { borderColor: colors.accent }]}
              >
                <T size={20} style={{ textAlign: 'center' }}>{e}</T>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T w={600}>{t.splitWith}</T>
            <T size={13} color={colors.muted}>{t.peopleN(picked.length + 1)}</T>
          </View>
          <View style={{ marginTop: 12 }}>
            <MembersPill ids={[ME, ...picked]} />
          </View>
        </Card>

        <T w={600} size={17} style={{ marginTop: 8 }}>{t.addPeople}</T>
        <View style={st.search}>
          <Icon name="search" size={16} color={colors.muted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={t.searchContacts}
            placeholderTextColor={colors.muted}
            style={[st.searchInput, { textAlign: isRTL ? 'right' : 'left' }]}
            accessibilityLabel={t.searchContacts}
          />
        </View>
        <View style={{ gap: 2 }}>
          {shown.map((p) => {
            const on = picked.includes(p);
            return (
              <View key={p} style={st.row}>
                <Avatar src={people[p].photo} size={44} />
                <View style={{ flex: 1 }}>
                  <T w={600}>{people[p][lang]}</T>
                  <T size={12} color={colors.muted}>@{people[p].en.toLowerCase()}</T>
                </View>
                <Pressable onPress={() => toggle(p)} accessibilityRole="button" style={[st.btn, { backgroundColor: on ? colors.redSoft : colors.surface }]}>
                  <T w={600} size={13} color={on ? colors.red : colors.ink}>{on ? t.remove : t.add}</T>
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <Button label={t.createGroup} disabled={!name.trim() || picked.length === 0} onPress={create} />
    </Screen>
  );
}

const st = StyleSheet.create({
  input: { minWidth: 0, fontFamily: fonts[600], fontSize: 18, color: colors.ink, paddingVertical: 4, outlineStyle: 'none' as any },
  emoji: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderRadius: 14, paddingHorizontal: 12, height: 44 },
  searchInput: { flex: 1, minWidth: 0, fontFamily: fonts[400], fontSize: 15, color: colors.ink, outlineStyle: 'none' as any },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  btn: { height: 34, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center' },
});
