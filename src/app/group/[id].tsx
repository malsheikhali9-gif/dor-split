// One group: my balance, who owes who (simplified), expenses
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, AvatarStack, Button, SectionHead, T, TopBar } from '../../components/ui';
import { ActivityList } from '../../components/ActivityList';
import { Icon } from '../../components/Icon';
import { money, useLang } from '../../lib/i18n';
import { ME, people, useStore } from '../../lib/store';
import { colors, radius } from '../../lib/theme';

export default function GroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const store = useStore();
  const g = store.groups.find((x) => x.id === id) ?? store.groups[0];
  const net = store.myGroupNet(g.id);
  const transfers = store.transfers(g.id);
  const name = (p: keyof typeof people) => (p === ME ? t.you : people[p][lang]);
  const myDebt = transfers.find((x) => x.from === ME);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1, direction: isRTL ? 'rtl' : 'ltr' }}>
        <View style={st.hero}>
          <TopBar dark title={g.name[lang]} sub={t.members(g.members.length)} />
          <View style={{ alignItems: 'center', gap: 10 }}>
            <AvatarStack srcs={g.members.map((m) => people[m].photo)} size={40} ring={colors.dark} />
            <T w={500} size={36} color="#FFFFFF" style={{ textAlign: 'center', lineHeight: 44 }}>
              {net === 0 ? t.settled : money(Math.abs(net), lang)}
            </T>
            {net !== 0 ? (
              <T size={13} color={colors.darkMuted} style={{ textAlign: 'center' }}>
                {net > 0 ? t.owedLabel : t.oweLabel}
              </T>
            ) : null}
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          {transfers.length > 0 ? (
            <>
              <SectionHead title={t.whoOwesWho} />
              <View style={{ gap: 8, marginBottom: 22 }}>
                {transfers.map((tr) => {
                  const mine = tr.from === ME;
                  return (
                    <Pressable
                      key={tr.from + tr.to}
                      disabled={!mine}
                      accessibilityRole={mine ? 'button' : undefined}
                      onPress={() => router.push({ pathname: '/settle', params: { group: g.id, to: tr.to } })}
                      style={[st.row, mine && { borderWidth: 1, borderColor: colors.ink }]}
                    >
                      <Avatar src={people[tr.from].photo} size={32} />
                      <Icon name="pay" size={16} color={colors.muted} />
                      <Avatar src={people[tr.to].photo} size={32} />
                      <View style={{ flex: 1 }}>
                        <T size={14} numberOfLines={1}>
                          {tr.to === ME ? t.paysYou(name(tr.from)) : tr.from === ME ? t.youPayB(name(tr.to)) : t.aPaysB(name(tr.from), name(tr.to))}
                        </T>
                      </View>
                      <T w={500}>{money(tr.amount, lang)}</T>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}

          <SectionHead title={t.expenses} />
          <ActivityList groupId={g.id} />
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingBottom: 12 }}>
          {myDebt ? (
            <Button
              label={t.settleUp}
              kind="secondary"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/settle', params: { group: g.id, to: myDebt.to } })}
            />
          ) : null}
          <Button
            label={t.addExpense}
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/add-expense', params: { group: g.id } })}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  hero: {
    backgroundColor: colors.dark,
    marginHorizontal: 8,
    borderRadius: radius.hero,
    paddingHorizontal: 14,
    paddingBottom: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
    padding: 12,
  },
});
