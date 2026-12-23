// Settle up: pay a friend with CliQ outside the app, then record it.
// Dor never moves money. It only keeps the record.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, InfoRow, Spacer, T, TopBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { money, useLang } from '../lib/i18n';
import { ME, PersonId, people, useStore } from '../lib/store';
import { colors, radius } from '../lib/theme';

export default function Settle() {
  const params = useLocalSearchParams<{ group: string; to: PersonId }>();
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const store = useStore();
  const g = store.groups.find((x) => x.id === params.group) ?? store.groups[0];
  const to = (params.to ?? 'sara') as PersonId;
  const debt = store.transfers(g.id).find((x) => x.from === ME && x.to === to)?.amount ?? 0;
  const p = people[to];
  const [copied, setCopied] = useState(false);
  const [receipt, setReceipt] = useState<string | undefined>();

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
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1, direction: isRTL ? 'rtl' : 'ltr' }}>
        <View style={st.hero}>
          <TopBar title={t.settleWith(p[lang])} dark />
          <View style={{ alignItems: 'center' }}>
            <Avatar src={p.photo} size={64} />
            <T size={13} color={colors.darkMuted} style={{ marginTop: 8, textAlign: 'center' }}>{t.youPay}</T>
            <T w={500} size={48} color="#FFFFFF" style={{ lineHeight: 56, textAlign: 'center' }}>{money(debt, lang)}</T>
            <T size={12} color={colors.darkMuted} style={{ textAlign: 'center' }}>{g.emoji} {g.name[lang]}</T>
          </View>
        </View>

        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 }}>
          <View style={{ gap: 8 }}>
            <InfoRow
              label={t.cliqAlias}
              sub={p.cliq}
              right={
                <Pressable onPress={copy} hitSlop={10} accessibilityRole="button" accessibilityLabel={t.cliqAlias}>
                  {copied ? <T size={13} color={colors.muted}>{t.copied}</T> : <Icon name="copy" size={18} color={colors.ink} />}
                </Pressable>
              }
            />
            <Pressable onPress={pickReceipt} accessibilityRole="button" style={st.receipt}>
              <Icon name={receipt ? 'check' : 'camera'} size={20} color={colors.ink} />
              <T style={{ flex: 1 }}>{receipt ? t.receiptAdded : t.addReceipt}</T>
              <T size={12} color={colors.muted}>{t.optional}</T>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, alignItems: 'flex-start' }}>
            <Icon name="info" size={16} color={colors.muted} />
            <T size={12} color={colors.muted} style={{ flex: 1 }}>{t.settleHint}</T>
          </View>
          <Spacer />
          <Button label={t.recordPayment} disabled={debt <= 0} onPress={record} />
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
  receipt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CFCFCF',
    borderRadius: radius.tile,
    padding: 16,
  },
});
