// Expenses and payments, newest first. Used by the Activity tab and the group screen.
import { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, T } from './ui';
import { Icon } from './Icon';
import { money, tx, useLang } from '../lib/i18n';
import { expenseShares, ME, people, useStore } from '../lib/store';
import { colors } from '../lib/theme';

export function ActivityList({ groupId }: { groupId?: string }) {
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const { expenses, settlements, groups } = useStore();
  const name = (p: keyof typeof people) => (p === ME ? t.you : people[p][lang]);
  const when = (d: number) => (d === 0 ? t.today : d === 1 ? t.yesterday : t.daysAgo(d));

  type Item = { key: string; daysAgo: number; el: ReactElement };
  const items: Item[] = [];

  for (const e of expenses) {
    if (groupId && e.groupId !== groupId) continue;
    const g = groups.find((x) => x.id === e.groupId)!;
    const share = expenseShares(e)[ME] ?? 0;
    const mine = (e.paidBy === ME ? e.amount : 0) - share; // + I lent, − I borrowed
    items.push({
      key: e.id,
      daysAgo: e.daysAgo,
      el: (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/expense/[id]', params: { id: e.id } })}
          style={st.row}
        >
          <Avatar src={people[e.paidBy].photo} size={44} />
          <View style={{ flex: 1 }}>
            <T w={600} numberOfLines={1}>{tx(e.title, lang)}</T>
            <T size={12} color={colors.muted} numberOfLines={1}>
              {when(e.daysAgo)} · {groupId ? t.paidBy(name(e.paidBy)) : g.name[lang]}
            </T>
          </View>
          <View style={{ alignItems: isRTL ? 'flex-start' : 'flex-end' }}>
            <T w={600}>{money(e.amount, lang)}</T>
            <T size={12} color={mine < 0 ? colors.accent : mine > 0 ? colors.green : colors.muted}>
              {mine === 0 ? t.notInvolved : mine > 0 ? t.youLent(money(mine, lang)) : t.youBorrowed(money(-mine, lang))}
            </T>
          </View>
        </Pressable>
      ),
    });
  }

  for (const s of settlements) {
    if (groupId && s.groupId !== groupId) continue;
    const g = groups.find((x) => x.id === s.groupId)!;
    items.push({
      key: s.id,
      daysAgo: s.daysAgo,
      el: (
        <View style={st.row}>
          <View style={st.payIcon}>
            <Icon name="check" size={18} color="#FFFFFF" stroke={2.4} />
          </View>
          <View style={{ flex: 1 }}>
            <T w={600} numberOfLines={1}>
              {s.to === ME ? t.paidYou(name(s.from)) : s.from === ME ? t.youPaid(name(s.to)) : t.paidTo(name(s.from), name(s.to))}
            </T>
            <T size={12} color={colors.muted}>
              {when(s.daysAgo)}
              {groupId ? '' : ` · ${g.name[lang]}`}
            </T>
          </View>
          <T w={600} color={colors.green}>{money(s.amount, lang)}</T>
        </View>
      ),
    });
  }

  items.sort((a, b) => a.daysAgo - b.daysAgo);
  if (items.length === 0) return <T color={colors.muted}>{t.noExpenses}</T>;
  return <View style={{ gap: 4 }}>{items.map((i) => <View key={i.key}>{i.el}</View>)}</View>;
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  payIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
