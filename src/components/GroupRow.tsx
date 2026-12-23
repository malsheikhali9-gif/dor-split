// One group in a list: emoji, name, members, my balance in it.
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AvatarStack, T } from './ui';
import { money, useLang } from '../lib/i18n';
import { Group, people, useStore } from '../lib/store';
import { colors, radius } from '../lib/theme';

export function GroupRow({ group }: { group: Group }) {
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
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
      <View style={{ flex: 1, gap: 4 }}>
        <T w={500}>{group.name[lang]}</T>
        <AvatarStack srcs={group.members.map((m) => people[m].photo)} size={20} ring={colors.surface} />
      </View>
      <View style={{ alignItems: isRTL ? 'flex-start' : 'flex-end' }}>
        {net === 0 ? (
          <T size={12} color={colors.muted}>{t.settled}</T>
        ) : (
          <>
            <T size={11} color={colors.muted}>{net > 0 ? t.owedLabel : t.oweLabel}</T>
            <T w={500} color={net > 0 ? colors.ink : colors.red}>{money(Math.abs(net), lang)}</T>
          </>
        )}
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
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
