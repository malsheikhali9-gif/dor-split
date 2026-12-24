// What I owe someone (split request). I pay with CliQ outside the app, then record it.
// Dor never moves money. It only keeps the record.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { AvatarStack, BigMoney, Button, Card, Divider, FaceBadge, KV, Menu, Screen, T, TopBar, TopToast } from '../components/ui';
import { Icon } from '../components/Icon';
import { joinNames, money, useLang } from '../lib/i18n';
import { ME, PersonId, people, useStore } from '../lib/store';
import { colors } from '../lib/theme';

export default function Settle() {
  const params = useLocalSearchParams<{ group: string; to: PersonId }>();
  const router = useRouter();
  const { t, lang } = useLang();
  const store = useStore();
  const g = store.groups.find((x) => x.id === params.group) ?? store.groups[0];
  const to = (params.to ?? 'sara') as PersonId;
  const transfers = store.transfers(g.id);
  const debt = transfers.find((x) => x.from === ME && x.to === to)?.amount ?? 0;
  const p = people[to];
  const othersPaid = g.members.filter((m) => m !== ME && m !== to && !transfers.some((x) => x.from === m));
  const groupTotal = store.expenses.filter((e) => e.groupId === g.id).reduce((a, e) => a + e.amount, 0);

  const [copied, setCopied] = useState(false);
  const [receipt, setReceipt] = useState<string | undefined>();
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2000);
  };
  const copy = async () => {
    await Clipboard.setStringAsync(p.cliq);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const pickReceipt = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!res.canceled) setReceipt(res.assets[0].uri); // TODO: upload to Supabase Storage
  };
  const record = () => {
    store.addSettlement({ groupId: g.id, from: ME, to, amount: debt, receipt });
    router.replace({ pathname: '/recorded', params: { group: g.id, to, amount: String(debt) } });
  };

  return (
    <Screen>
      <TopBar close title={t.settleUp} onMore={() => setMenu(true)} />
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', marginTop: 4 }}>
          <FaceBadge src={p.photo} size={84} badge="request" />
          <T size={14} color={colors.muted} style={{ marginTop: 12, textAlign: 'center' }}>{t.requested(p[lang])}</T>
          <View style={{ marginTop: 2 }}>
            <BigMoney fils={debt} size={56} center />
          </View>
          <T w={500} size={15} style={{ textAlign: 'center' }}>{t.yourShareIn(g.name[lang])}</T>
          <T w={600} size={13} color={colors.accent} style={{ textAlign: 'center', marginTop: 2 }}>
            {t.splitWays(g.members.length)}
          </T>
        </View>

        <Card style={{ marginTop: 20 }}>
          <KV label={t.totalBill} value={money(groupTotal, lang)} />
          <KV label={t.groupLabel} value={`${g.emoji} ${g.name[lang]}`} />
          <KV
            label={t.cliqAlias}
            value={
              <Pressable onPress={copy} hitSlop={10} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <T size={14}>{copied ? t.copied : p.cliq}</T>
                <Icon name="copy" size={16} color={colors.ink} />
              </Pressable>
            }
          />
          <Divider />
          <KV label={t.yourShare} value={money(debt, lang)} strong />
          {othersPaid.length ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
              <AvatarStack srcs={othersPaid.map((m) => people[m].photo)} size={24} ring={colors.surface} />
              <T size={13} color={colors.muted}>{t.alreadyPaid(joinNames(othersPaid.map((m) => people[m][lang]), t.and))}</T>
            </View>
          ) : null}
        </Card>

        <Pressable onPress={pickReceipt} accessibilityRole="button" style={st.receipt}>
          <Icon name={receipt ? 'check' : 'camera'} size={20} color={colors.ink} />
          <T style={{ flex: 1 }}>{receipt ? t.receiptAdded : t.addReceipt}</T>
          <T size={12} color={colors.muted}>{t.optional}</T>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, alignItems: 'flex-start' }}>
          <Icon name="info" size={16} color={colors.muted} />
          <T size={12} color={colors.muted} style={{ flex: 1 }}>{t.settleHint}</T>
        </View>
      </ScrollView>

      <Button label={t.recordPayment} disabled={debt <= 0} onPress={record} />

      {toast ? (
        <View style={st.toastWrap} pointerEvents="none">
          <TopToast photo={p.photo} title={toast} />
        </View>
      ) : null}
      {menu ? (
        <Menu
          onClose={() => setMenu(false)}
          items={[
            { icon: 'clock', label: t.remindLater, onPress: () => flash(t.remindLaterDone) },
            { icon: 'file', label: t.viewExpenses, onPress: () => router.push({ pathname: '/group/[id]', params: { id: g.id } }) },
            { icon: 'message', label: t.messageTo(p[lang]), onPress: () => {} },
            { icon: 'flag', label: t.reportProblem, onPress: () => {} },
            { icon: 'xCircle', label: t.decline, danger: true, onPress: () => router.back() },
          ]}
        />
      ) : null}
    </Screen>
  );
}

const st = StyleSheet.create({
  receipt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CFCFCF',
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
  },
  toastWrap: { position: 'absolute', top: 8, left: 16, right: 16, zIndex: 40 },
});
