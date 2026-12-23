// Home: overall balance, quick actions, who owes who, groups
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, IconName } from '../../components/Icon';
import { Avatar, IconButton, SectionHead, T } from '../../components/ui';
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
  const owed = rows.filter((r) => r.amount > 0).reduce((a, r) => a + r.amount, 0);
  const owe = -rows.filter((r) => r.amount < 0).reduce((a, r) => a + r.amount, 0);
  const net = owed - owe;

  const invite = async () => {
    await Clipboard.setStringAsync('https://dor.app/join/aqaba');
    setToast(t.inviteCopied);
    setTimeout(() => setToast(''), 1800);
  };

  const firstDebt = rows.find((r) => r.amount < 0);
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
        contentContainerStyle={{ paddingBottom: 120, direction: isRTL ? 'rtl' : 'ltr' }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={st.hero}>
          <View style={st.heroTop}>
            <Avatar src={me.photo} size={44} />
            <View style={{ flex: 1 }}>
              <T size={12} color={colors.darkMuted}>{t.goodMorning}</T>
              <T w={500} size={16} color="#FFFFFF">{me[lang]}</T>
            </View>
            <IconButton name="bell" dark label={t.notifications} />
          </View>

          <T size={13} color={colors.darkMuted}>
            {net === 0 ? t.allSettled : net > 0 ? t.overallOwed : t.overallOwe}
          </T>
          <T w={500} size={48} color="#FFFFFF" style={{ lineHeight: 58, marginTop: 2 }}>
            {money(Math.abs(net), lang)}
          </T>
          <View style={{ flexDirection: 'row', gap: 14, marginTop: 4, paddingBottom: 46 }}>
            <T size={12} color={colors.darkMuted}>{t.owedSum(money(owed, lang))}</T>
            <T size={12} color={colors.darkMuted}>{t.youOweSum(money(owe, lang))}</T>
          </View>

          {/* corner notch with "Add expense" */}
          <View
            style={[
              st.notch,
              isRTL
                ? { left: 0, borderTopRightRadius: 30, paddingRight: 8 }
                : { right: 0, borderTopLeftRadius: 30, paddingLeft: 8 },
            ]}
          >
            <Pressable
              onPress={() => router.push('/add-expense')}
              style={[st.addBtn, isRTL ? { paddingRight: 6, paddingLeft: 16 } : { paddingLeft: 6, paddingRight: 16 }]}
              accessibilityRole="button"
            >
              <View style={st.plus}>
                <Icon name="plus" size={16} color={colors.ink} stroke={2} />
              </View>
              <T w={500} size={14} color="#FFFFFF">{t.addExpense}</T>
            </Pressable>
          </View>
        </View>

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
        <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
          <SectionHead title={t.balances} />
          {rows.length === 0 ? (
            <T color={colors.muted}>{t.nothingOwed}</T>
          ) : (
            <View style={{ gap: 8 }}>
              {rows.slice(0, 4).map((r) => {
                const p = people[r.person];
                const g = store.groups.find((x) => x.id === r.groupId)!;
                return (
                  <Pressable
                    key={r.person + r.groupId}
                    accessibilityRole="button"
                    onPress={() =>
                      r.amount < 0
                        ? router.push({ pathname: '/settle', params: { group: r.groupId, to: r.person } })
                        : router.push({ pathname: '/group/[id]', params: { id: r.groupId } })
                    }
                    style={st.row}
                  >
                    <Avatar src={p.photo} size={40} />
                    <View style={{ flex: 1 }}>
                      <T w={500}>{p[lang]}</T>
                      <T size={12} color={colors.muted}>{g.name[lang]}</T>
                    </View>
                    <View style={{ alignItems: isRTL ? 'flex-start' : 'flex-end' }}>
                      <T size={11} color={colors.muted}>{r.amount > 0 ? t.owesYou : t.youOwe}</T>
                      <T w={500} color={r.amount > 0 ? colors.ink : colors.red}>{money(Math.abs(r.amount), lang)}</T>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Groups */}
        <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
          <SectionHead title={t.groups} action={t.viewAll} onAction={() => router.push('/groups')} />
          <View style={{ gap: 8 }}>
            {store.groups.slice(0, 3).map((g) => (
              <GroupRow key={g.id} group={g} />
            ))}
          </View>
        </View>
      </ScrollView>

      {toast ? (
        <View style={st.toast} pointerEvents="none">
          <T size={13} color="#FFFFFF" style={{ textAlign: 'center' }}>{toast}</T>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  hero: {
    backgroundColor: colors.dark,
    marginHorizontal: 8,
    borderRadius: radius.hero,
    padding: 18,
    paddingBottom: 22,
    overflow: 'hidden',
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 },
  notch: { position: 'absolute', bottom: 0, backgroundColor: colors.bg, paddingTop: 8 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.ink,
    borderRadius: 999,
    height: 48,
  },
  plus: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.ink,
    marginHorizontal: 20,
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
    padding: 12,
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: colors.ink,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
});
