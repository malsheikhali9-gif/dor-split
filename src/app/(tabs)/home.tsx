// Home: overall balance, quick actions, who owes who, groups
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, IconName } from '../../components/Icon';
import { Avatar, AvatarStack, BigMoney, Card, IconButton, Progress, SectionHead, T, TopToast } from '../../components/ui';
import { GroupRow } from '../../components/GroupRow';
import { money, useLang } from '../../lib/i18n';
import { ME, people, useStore } from '../../lib/store';
import { colors, radius } from '../../lib/theme';

export default function Home() {
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const store = useStore();
  const [toast, setToast] = useState('');
  const me = people[ME];

  const rows = store.myBalances();
  const owedRows = rows.filter((r) => r.amount > 0);
  const oweRows = rows.filter((r) => r.amount < 0);
  const owed = owedRows.reduce((a, r) => a + r.amount, 0);
  const owe = -oweRows.reduce((a, r) => a + r.amount, 0);
  const net = owed - owe;
  const debtors = [...new Set(owedRows.map((r) => r.person))];

  const invite = async () => {
    await Clipboard.setStringAsync('https://dor.app/join/aqaba');
    setToast(t.inviteCopied);
    setTimeout(() => setToast(''), 1800);
  };

  const firstDebt = oweRows[0];
  const actions: { icon: IconName; label: string; go: () => void }[] = [
    { icon: 'plus', label: t.addExpense, go: () => router.push('/add-expense') },
    {
      icon: 'pay',
      label: t.settleUp,
      go: () =>
        firstDebt
          ? router.push({ pathname: '/settle', params: { group: firstDebt.groupId, to: firstDebt.person } })
          : router.push('/groups'),
    },
    { icon: 'users', label: t.newGroup, go: () => router.push('/new-group') },
    { icon: 'share', label: t.invite, go: invite },
  ];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, direction: isRTL ? 'rtl' : 'ltr' }}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={st.top}>
          <Avatar src={me.photo} size={44} />
          <View style={{ flex: 1 }}>
            <T size={12} color={colors.muted}>{t.goodMorning}</T>
            <T w={600} size={16}>{me[lang]}</T>
          </View>
          <IconButton name="bell" label={t.notifications} />
        </View>

        {/* Balance card */}
        <Card style={{ paddingBottom: 18 }}>
          <View style={st.cardHead}>
            <T size={14} color={colors.muted}>
              {net === 0 ? t.allSettled : net > 0 ? t.overallOwed : t.overallOwe}
            </T>
            {debtors.length > 0 ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <AvatarStack srcs={debtors.map((p) => people[p].photo)} size={22} ring={colors.surface} />
                <T w={600} size={13} color={colors.green}>{t.peopleOweYou(debtors.length)}</T>
              </View>
            ) : null}
          </View>
          <View style={{ marginTop: 6 }}>
            <BigMoney fils={Math.abs(net)} size={46} />
          </View>
          <View style={{ marginTop: 14 }}>
            <Progress value={owed + owe ? owed / (owed + owe) : 0} color={colors.ink} />
          </View>
          <View style={[st.cardHead, { marginTop: 12 }]}>
            <T size={13} color={colors.muted}>{t.owedSum(money(owed, lang))}</T>
            <T size={13} color={owe ? colors.accent : colors.muted}>{t.youOweSum(money(owe, lang))}</T>
          </View>
        </Card>

        {/* Quick actions */}
        <View style={st.actions}>
          {actions.map((a) => (
            <Pressable key={a.label} onPress={a.go} accessibilityRole="button" style={st.action}>
              <View style={st.actionCircle}>
                <Icon name={a.icon} size={20} color="#FFFFFF" />
              </View>
              <T size={12} color="#FFFFFF" style={{ textAlign: 'center' }} numberOfLines={1}>{a.label}</T>
            </Pressable>
          ))}
        </View>

        {/* Balances with people */}
        <View style={{ marginTop: 24 }}>
          <SectionHead title={t.balances} />
          {rows.length === 0 ? (
            <T color={colors.muted}>{t.nothingOwed}</T>
          ) : (
            <View style={{ gap: 4 }}>
              {rows.slice(0, 5).map((r) => {
                const p = people[r.person];
                const g = store.groups.find((x) => x.id === r.groupId)!;
                const mine = r.amount < 0;
                return (
                  <Pressable
                    key={r.person + r.groupId}
                    accessibilityRole="button"
                    onPress={() =>
                      mine
                        ? router.push({ pathname: '/settle', params: { group: r.groupId, to: r.person } })
                        : router.push({ pathname: '/group/[id]', params: { id: r.groupId } })
                    }
                    style={st.person}
                  >
                    <Avatar src={p.photo} size={44} />
                    <View style={{ flex: 1 }}>
                      <T w={600}>{p[lang]}</T>
                      <T size={12} color={mine ? colors.accent : colors.green}>
                        {mine ? t.youOwe : t.owesYou} · <T size={12} color={colors.muted}>{g.name[lang]}</T>
                      </T>
                    </View>
                    <View style={st.pill}>
                      <T w={600} size={15}>{money(Math.abs(r.amount), lang)}</T>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Groups */}
        <View style={{ marginTop: 20 }}>
          <SectionHead title={t.groups} action={t.viewAll} onAction={() => router.push('/groups')} />
          <View style={{ gap: 8 }}>
            {store.groups.slice(0, 3).map((g) => (
              <GroupRow key={g.id} group={g} />
            ))}
          </View>
        </View>
      </ScrollView>

      {toast ? (
        <View style={st.toastWrap} pointerEvents="none">
          <TopToast title={toast} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 8, paddingBottom: 16 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.ink,
    marginTop: 10,
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  action: { flex: 1, alignItems: 'center', gap: 8 },
  actionCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.darkCircle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  pill: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    height: 40,
    justifyContent: 'center',
  },
  toastWrap: { position: 'absolute', top: 56, left: 16, right: 16 },
});
