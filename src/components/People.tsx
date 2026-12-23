// Faces in one pill with a + button, and the "Add people" sheet.
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Avatar, T } from './ui';
import { Icon } from './Icon';
import { useLang } from '../lib/i18n';
import { ME, PersonId, people } from '../lib/store';
import { colors, fonts } from '../lib/theme';

export function MembersPill({ ids, onAdd, open = false }: { ids: PersonId[]; onAdd?: () => void; open?: boolean }) {
  const { isRTL, t } = useLang();
  const side = isRTL ? 'marginRight' : 'marginLeft';
  return (
    <View style={st.pill}>
      {ids.map((p, i) => (
        <View key={p} style={{ [side]: i === 0 ? 0 : -10 }}>
          <Avatar src={people[p].photo} size={44} ring={colors.track} />
        </View>
      ))}
      {onAdd ? (
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel={t.addPeople}
          style={[st.plus, { [side]: ids.length ? -10 : 0 }]}
        >
          <Icon name={open ? 'close' : 'plus'} size={18} color={colors.ink} stroke={2} />
        </Pressable>
      ) : null}
    </View>
  );
}

// Sheet that floats over the screen: search, then Add / Remove per person.
export function AddPeopleSheet({
  candidates,
  picked,
  onToggle,
  onClose,
}: {
  candidates: PersonId[];
  picked: PersonId[];
  onToggle: (p: PersonId) => void;
  onClose: () => void;
}) {
  const { t, lang, isRTL } = useLang();
  const [q, setQ] = useState('');
  const shown = candidates.filter((p) => p !== ME && (people[p].en + people[p].ar).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Pressable style={[StyleSheet.absoluteFill, { zIndex: 30 }]} onPress={onClose} accessibilityLabel={t.close}>
      <Pressable style={st.sheet} onPress={() => {}}>
        <T w={600} size={17} style={{ marginBottom: 10 }}>{t.addPeople}</T>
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
        <View style={{ gap: 2, marginTop: 6 }}>
          {shown.map((p) => {
            const on = picked.includes(p);
            return (
              <View key={p} style={st.row}>
                <Avatar src={people[p].photo} size={40} />
                <View style={{ flex: 1 }}>
                  <T w={600}>{people[p][lang]}</T>
                  <T size={12} color={colors.muted}>@{people[p].en.toLowerCase()}</T>
                </View>
                <Pressable
                  onPress={() => onToggle(p)}
                  accessibilityRole="button"
                  style={[st.btn, { backgroundColor: on ? colors.redSoft : colors.surface }]}
                >
                  <T w={600} size={13} color={on ? colors.red : colors.ink}>{on ? t.remove : t.add}</T>
                </Pressable>
              </View>
            );
          })}
        </View>
      </Pressable>
    </Pressable>
  );
}

const st = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.track,
    borderRadius: 999,
    padding: 4,
  },
  plus: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    position: 'absolute',
    top: 150,
    left: 28,
    right: 28,
    backgroundColor: colors.glass,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, minWidth: 0, fontFamily: fonts[400], fontSize: 15, color: colors.ink, outlineStyle: 'none' as any },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  btn: { height: 34, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center' },
});
