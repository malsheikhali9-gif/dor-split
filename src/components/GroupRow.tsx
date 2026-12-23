// One group in a list: emoji, name, members, my balance in it.
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AvatarStack, T } from './ui';
import { money, useLang } from '../lib/i18n';
import { Group, people, useStore } from '../lib/store';
import { colors, radius } from '../lib/theme';

export function GroupRow({ group }: { group: Group }) {
  const router = useRouter();
  const { t, lang } = useLang();
  const net = useStore().myGroupNet(group.id);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/group/[id]', params: { id: group.id } })}
      style={st.row}
    >
      <View style={st.emoji}>
        <T size={20} style={{ textAlign: 'center' }}>{group.emoji}</T>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T w={600}>{group.name[lang]}</T>
        <T size={12} color={net === 0 ? colors.muted : net > 0 ? colors.green : colors.accent}>
          {net === 0 ? t.settled : net > 0 ? t.owedLabel : t.oweLabel}
          {net !== 0 ? ` · ${money(Math.abs(net), lang)}` : ''}
        </T>
      </View>
      <AvatarStack srcs={group.members.map((m) => people[m].photo)} size={26} ring={colors.surface} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 12,
  },
  emoji: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
