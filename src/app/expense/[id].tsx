// One expense. If I paid it: who paid me back, who I'm waiting on, and Remind.
// If someone else paid: my share and Settle up.
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, BigMoney, Button, Card, Chip, FaceBadge, Progress, Screen, T, TopBar, TopToast } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { joinNames, money, tx, useLang } from '../../lib/i18n';
import { expenseShares, ME, PersonId, people, useStore } from '../../lib/store';
import { colors } from '../../lib/theme';

export default function ExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const store = useStore();
  const e = store.expenses.find((x) => x.id === id) ?? store.expenses[0];
  const g = store.groups.find((x) => x.id === e.groupId)!;
  const shares = expenseShares(e);
  const others = e.splitAmong.filter((p) => p !== e.paidBy);
  const done = store.paidBack[e.id] ?? [];
  const isPaid = (p: PersonId) => done.includes(p);
  const collected = others.filter(isPaid).reduce((a, p) => a + (shares[p] ?? 0), 0);
  const owedTotal = others.reduce((a, p) => a + (shares[p] ?? 0), 0);
  const waiting = others.filter((p) => !isPaid(p));
  const name = (p: PersonId) => (p === ME ? t.you : people[p][lang]);
  const when = (d: number) => (d === 0 ? t.today : d === 1 ? t.yesterday : t.daysAgo(d));

  const [sent, setSent] = useState<PersonId[]>([]);
  const [toast, setToast] = useState<PersonId | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const remind = (p: PersonId) => {
    // TODO: send a push notification through Supabase
    setSent((xs) => [...xs, p]);
    setToast(p);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3000);
  };
  const undo = () => {
    if (toast) setSent((xs) => xs.filter((x) => x !== toast));
    setToast(null);
  };

  const iPaid = e.paidBy === ME;

  return (
    <Screen>
      <TopBar close title={tx(e.title, lang)} sub={`${g.emoji} ${g.name[lang]} · ${when(e.daysAgo)}`} />
      <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        {iPaid ? (
          <Card>
            <View style={st.head}>
              <T size={14} color={colors.muted}>{t.collected}</T>
              <T w={600} size={13} color={colors.green}>{t.nOfMPaid(others.length - waiting.length, others.length)}</T>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <BigMoney fils={collected} size={40} />
              <T size={15} color={colors.muted}>{t.ofTotal(money(owedTotal, lang))}</T>
            </View>
            <View style={{ marginTop: 14 }}>
              <Progress value={owedTotal ? collected / owedTotal : 0} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
              <View style={{ flexDirection: 'row' }}>
                {others.map((p, i) => (
                  <View key={p} style={{ [isRTL ? 'marginRight' : 'marginLeft']: i ? -10 : 0 }}>
                    <FaceBadge src={people[p].photo} size={40} badge={isPaid(p) ? 'paid' : 'pending'} />
                  </View>
                ))}
              </View>
              <T size={13} color={colors.muted} style={{ flex: 1 }}>
                {waiting.length ? t.waitingOn(joinNames(waiting.map((p) => people[p][lang]), t.and)) : t.everyonePaid}
              </T>
            </View>
          </Card>
        ) : (
          <Card>
            <View style={st.head}>
              <T size={14} color={colors.muted}>{t.yourShare}</T>
              <T w={600} size={13} color={colors.accent}>{t.splitWays(e.splitAmong.length)}</T>
            </View>
            <View style={{ marginTop: 6 }}>
              <BigMoney fils={shares[ME] ?? 0} size={40} />
            </View>
            <T size={13} color={colors.muted} style={{ marginTop: 4 }}>
              {t.paidByX(name(e.paidBy))} · {money(e.amount, lang)}
            </T>
          </Card>
        )}

        <View style={{ gap: 2, marginTop: 4 }}>
          {e.splitAmong.map((p) => {
            const paid = p === e.paidBy || isPaid(p);
            return (
              <View key={p} style={st.row}>
                <Avatar src={people[p].photo} size={44} />
                <View style={{ flex: 1 }}>
                  <T w={600}>{name(p)}</T>
                  {p === e.paidBy ? (
                    <T size={12} color={colors.muted}>{t.paidByX(name(p))}</T>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Icon name={paid ? 'check' : 'clock'} size={12} color={paid ? colors.green : colors.pending} stroke={2.2} />
                      <T w={600} size={12} color={paid ? colors.green : colors.pending}>{paid ? t.paidStatus : t.pendingStatus}</T>
                      <T size={12} color={colors.muted}> · {when(e.daysAgo)}</T>
                    </View>
                  )}
                </View>
                {p === e.paidBy ? <Chip label={t.covered} icon="lock" /> : null}
                {iPaid && !paid ? (
                  sent.includes(p) ? (
                    <View style={[st.btn, { backgroundColor: colors.surface }]}>
                      <Icon name="check" size={14} color={colors.ink} stroke={2.2} />
                      <T w={600} size={14}>{t.sentBtn}</T>
                    </View>
                  ) : (
                    <Pressable onPress={() => remind(p)} accessibilityRole="button" style={[st.btn, { backgroundColor: colors.ink }]}>
                      <Icon name="bell" size={14} color="#FFFFFF" stroke={2} />
                      <T w={600} size={14} color="#FFFFFF">{t.remindBtn}</T>
                    </Pressable>
                  )
                ) : (
                  <T w={600} color={p === e.paidBy ? colors.muted : colors.ink}>{money(shares[p] ?? 0, lang)}</T>
                )}
              </View>
            );
          })}
        </View>

        {iPaid ? (
          <View style={st.mine}>
            <Avatar src={people[ME].photo} size={36} />
            <T style={{ flex: 1 }} color={colors.muted}>{t.yourShareCovered}</T>
            <T w={600} color={colors.muted}>{money(shares[ME] ?? 0, lang)}</T>
          </View>
        ) : null}
      </ScrollView>

      {!iPaid && !isPaid(ME) ? (
        <Button label={t.settleUp} onPress={() => router.push({ pathname: '/settle', params: { group: g.id, to: e.paidBy } })} />
      ) : null}

      {toast ? (
        <View style={st.toastWrap}>
          <TopToast
            photo={people[toast].photo}
            title={t.reminderSent(people[toast][lang])}
            sub={t.nudge(money(shares[toast] ?? 0, lang))}
            action={t.undo}
            onAction={undo}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 16, borderRadius: 999 },
  mine: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F4F4F4', borderRadius: 20, padding: 12, marginTop: 6 },
  toastWrap: { position: 'absolute', top: 8, left: 16, right: 16, zIndex: 40 },
});
