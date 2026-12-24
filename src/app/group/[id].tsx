// One group: members, my balance, who owes who (simplified), expenses
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, BigMoney, Button, Card, Screen, SectionHead, T, TopBar } from '../../components/ui';
import { MembersPill } from '../../components/People';
import { ActivityList } from '../../components/ActivityList';
import { Icon } from '../../components/Icon';
import { money, useLang } from '../../lib/i18n';
import { ME, people, useStore } from '../../lib/store';
import { colors } from '../../lib/theme';

export default function GroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, lang } = useLang();
  const store = useStore();
  const g = store.groups.find((x) => x.id === id) ?? store.groups[0];
  const net = store.myGroupNet(g.id);
  const transfers = store.transfers(g.id);
  const name = (p: keyof typeof people) => (p === ME ? t.you : people[p][lang]);
  const myDebt = transfers.find((x) => x.from === ME);

  return (
    <Screen>
      <TopBar title={`${g.emoji} ${g.name[lang]}`} />
      <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <Card>
          <View style={st.head}>
            <T w={600}>{t.splitWith}</T>
            <T size={13} color={colors.muted}>{t.peopleN(g.members.length)}</T>
          </View>
          <View style={{ marginTop: 12 }}>
            <MembersPill ids={g.members} />
          </View>
        </Card>

        <Card>
          <View style={st.head}>
            <T size={14} color={colors.muted}>{net === 0 ? t.settled : net > 0 ? t.owedLabel : t.oweLabel}</T>
            {net !== 0 ? (
              <T w={600} size={13} color={net > 0 ? colors.green : colors.accent}>
                {net > 0 ? t.peopleOweYou(transfers.filter((x) => x.to === ME).length) : t.youOweN(transfers.filter((x) => x.from === ME).length)}
              </T>
            ) : null}
          </View>
          <View style={{ marginTop: 6 }}>
            <BigMoney fils={Math.abs(net)} size={40} />
          </View>
        </Card>

        {transfers.length > 0 ? (
          <View style={{ marginTop: 10 }}>
            <SectionHead title={t.whoOwesWho} />
            {transfers.map((tr) => {
              const mine = tr.from === ME;
              return (
                <Pressable
                  key={tr.from + tr.to}
                  disabled={!mine}
                  accessibilityRole={mine ? 'button' : undefined}
                  onPress={() => router.push({ pathname: '/settle', params: { group: g.id, to: tr.to } })}
                  style={st.row}
                >
                  <Avatar src={people[tr.from].photo} size={36} />
                  <Icon name="pay" size={16} color={colors.muted} />
                  <Avatar src={people[tr.to].photo} size={36} />
                  <T size={14} style={{ flex: 1 }} numberOfLines={1}>
                    {tr.to === ME ? t.paysYou(name(tr.from)) : mine ? t.youPayB(name(tr.to)) : t.aPaysB(name(tr.from), name(tr.to))}
                  </T>
                  <View style={[st.pill, mine && { borderColor: colors.accent, backgroundColor: '#FFFFFF' }]}>
                    <T w={600} size={14} color={tr.to === ME ? colors.green : mine ? colors.accent : colors.ink}>
                      {money(tr.amount, lang)}
                    </T>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <View style={{ marginTop: 10 }}>
          <SectionHead title={t.expenses} />
          <ActivityList groupId={g.id} />
        </View>
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {myDebt ? (
          <Button
            label={t.settleUp}
            kind="secondary"
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/settle', params: { group: g.id, to: myDebt.to } })}
          />
        ) : null}
        <Button label={t.addExpense} style={{ flex: 1 }} onPress={() => router.push({ pathname: '/add-expense', params: { group: g.id } })} />
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  pill: {
    backgroundColor: '#F4F4F4',
    borderRadius: 999,
    paddingHorizontal: 12,
    height: 36,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#F4F4F4',
  },
});
