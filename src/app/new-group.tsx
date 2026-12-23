// New group: name, emoji, friends
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Screen, T, TopBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { useLang } from '../lib/i18n';
import { ME, PersonId, people, useStore } from '../lib/store';
import { colors, fonts, radius } from '../lib/theme';

const emojis = ['🏖️', '🏠', '🍔', '✈️', '⚽', '🎬', '🎉', '☕'];
const friends = (Object.keys(people) as PersonId[]).filter((p) => p !== ME);

export default function NewGroup() {
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const store = useStore();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(emojis[0]);
  const [picked, setPicked] = useState<PersonId[]>([]);

  const toggle = (p: PersonId) => setPicked((xs) => (xs.includes(p) ? xs.filter((x) => x !== p) : [...xs, p]));

  const create = () => {
    const n = name.trim();
    const id = store.addGroup({ name: { en: n, ar: n }, emoji, members: [ME, ...picked] });
    router.replace({ pathname: '/group/[id]', params: { id } });
  };

  return (
    <Screen>
      <TopBar title={t.newGroup} />
      <ScrollView contentContainerStyle={{ gap: 18, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={st.field}>
          <T size={12} color={colors.muted}>{t.groupName}</T>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t.groupNameHint}
            placeholderTextColor={colors.muted}
            style={[st.input, { textAlign: isRTL ? 'right' : 'left' }]}
            accessibilityLabel={t.groupName}
          />
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {emojis.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              accessibilityRole="radio"
              accessibilityState={{ selected: emoji === e }}
              style={[st.emoji, emoji === e && { borderColor: colors.ink }]}
            >
              <T size={22} style={{ textAlign: 'center' }}>{e}</T>
            </Pressable>
          ))}
        </View>

        <View>
          <T size={13} color={colors.muted} style={{ marginBottom: 8 }}>{t.addFriends}</T>
          <View style={{ gap: 8 }}>
            {friends.map((p) => {
              const on = picked.includes(p);
              return (
                <Pressable key={p} onPress={() => toggle(p)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={st.row}>
                  <Avatar src={people[p].photo} size={36} />
                  <T style={{ flex: 1 }}>{people[p][lang]}</T>
                  <View style={[st.box, on && { backgroundColor: colors.ink, borderColor: colors.ink }]}>
                    {on ? <Icon name="check" size={14} color="#FFFFFF" stroke={2.4} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <Button label={t.createGroup} disabled={!name.trim() || picked.length === 0} onPress={create} />
    </Screen>
  );
}

const st = StyleSheet.create({
  field: { backgroundColor: colors.surface, borderRadius: radius.field, paddingHorizontal: 16, paddingVertical: 12 },
  input: {
    minWidth: 0,
    fontFamily: fonts[400],
    fontSize: 17,
    color: colors.ink,
    paddingVertical: 4,
    outlineStyle: 'none' as any, // web only
  },
  emoji: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
    padding: 10,
    paddingHorizontal: 12,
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
