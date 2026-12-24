// Add expense (split bill): who, what, how much, and how to split it
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { AmountPill, Avatar, Button, Card, Chip, Screen, Segmented, SplitBar, T, TopBar } from '../components/ui';
import { AddPeopleSheet, MembersPill } from '../components/People';
import { Icon } from '../components/Icon';
import { money, useLang } from '../lib/i18n';
import { ME, PersonId, people, splitByUnits, splitEqually, useStore } from '../lib/store';
import { colors, fonts, personColors } from '../lib/theme';

type Mode = 'equal' | 'amounts' | 'shares';
const toFils = (s: string) => Math.round(parseFloat(s.replace(',', '.').replace(/[^\d.]/g, '')) * 1000) || 0;

export default function AddExpense() {
  const params = useLocalSearchParams<{ group?: string }>();
  const router = useRouter();
  const { t, lang, isRTL } = useLang();
  const store = useStore();

  const [groupId, setGroupId] = useState(params.group ?? store.groups[0].id);
  const group = store.groups.find((g) => g.id === groupId)!;
  const [title, setTitle] = useState('');
  const [amountText, setAmountText] = useState('');
  const [paidBy, setPaidBy] = useState<PersonId>(ME);
  const [among, setAmong] = useState<PersonId[]>(group.members);
  const [mode, setMode] = useState<Mode>('equal');
  const [amounts, setAmounts] = useState<Partial<Record<PersonId, string>>>({});
  const [units, setUnits] = useState<Partial<Record<PersonId, number>>>({});
  const [sheet, setSheet] = useState(false);
  const [receipt, setReceipt] = useState<string | undefined>();

  const total = toFils(amountText);
  const name = (p: PersonId) => (p === ME ? t.you : people[p][lang]);
  const colorOf = (p: PersonId) => personColors[group.members.indexOf(p) % personColors.length];
  const unitOf = (p: PersonId) => units[p] ?? 1;

  const pickGroup = (id: string) => {
    const g = store.groups.find((x) => x.id === id)!;
    setGroupId(id);
    setAmong(g.members);
    setAmounts({});
    setUnits({});
    if (!g.members.includes(paidBy)) setPaidBy(ME);
  };
  const toggle = (p: PersonId) => setAmong((xs) => (xs.includes(p) ? xs.filter((x) => x !== p) : [...xs, p]));

  // what each person owes, in fils
  const shares = useMemo<Record<string, number>>(() => {
    if (mode === 'equal') return splitEqually(total, among);
    if (mode === 'shares') return splitByUnits(total, Object.fromEntries(among.map((p) => [p, units[p] ?? 1])));
    return Object.fromEntries(among.map((p) => [p, toFils(amounts[p] ?? '')]));
  }, [mode, total, among, amounts, units]);

  const assigned = Object.values(shares).reduce((a, v) => a + v, 0);
  const left = total - assigned;
  const totalUnits = among.reduce((a, p) => a + unitOf(p), 0);
  const valid = title.trim().length > 0 && total > 0 && among.length > 0 && left === 0;

  const pickReceipt = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!res.canceled) setReceipt(res.assets[0].uri); // TODO: upload to Supabase Storage
  };

  const save = () => {
    store.addExpense({
      groupId,
      title: title.trim(),
      amount: total,
      paidBy,
      splitAmong: among,
      mode,
      shares: mode === 'equal' ? undefined : shares,
      units: mode === 'shares' ? Object.fromEntries(among.map((p) => [p, unitOf(p)])) : undefined,
      receipt,
    });
    router.back();
  };

  const summary =
    mode === 'equal' ? (
      <T w={600}>{money(among.length ? shares[among[0]] : 0, lang)}</T>
    ) : mode === 'amounts' ? (
      <T w={600} color={left === 0 ? colors.green : colors.accent}>{left === 0 ? t.allAssigned : money(Math.abs(left), lang)}</T>
    ) : (
      <T w={600}>{t.totalShares(totalUnits)}</T>
    );
  const summaryLabel =
    mode === 'equal' ? t.eachPays : mode === 'amounts' ? (left < 0 ? t.tooMuch : t.leftToAssign) : t.totalSharesLabel;

  return (
    <Screen>
      <TopBar title={t.addExpense} />
      <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* group */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {store.groups.map((g) => (
            <Pressable
              key={g.id}
              onPress={() => pickGroup(g.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: g.id === groupId }}
              style={[st.chip, g.id === groupId && st.chipOn]}
            >
              <T size={14} color={g.id === groupId ? '#FFFFFF' : colors.ink}>{g.emoji} {g.name[lang]}</T>
            </Pressable>
          ))}
        </ScrollView>

        {/* split with */}
        <Card>
          <View style={st.head}>
            <T w={600}>{t.splitWith}</T>
            <T size={13} color={colors.muted}>{t.peopleN(among.length)}</T>
          </View>
          <View style={{ marginTop: 12 }}>
            <MembersPill ids={among} onAdd={() => setSheet(!sheet)} open={sheet} />
          </View>
        </Card>

        {/* what + total */}
        <Card>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={t.forWhat}
            placeholderTextColor={colors.muted}
            style={[st.title, { textAlign: isRTL ? 'right' : 'left' }]}
            accessibilityLabel={t.forWhat}
          />
          <T size={12} color={colors.muted}>{t.todayPaidBy(name(paidBy))}</T>
          <View style={{ marginTop: 14 }}>
            <T size={14} color={colors.muted}>{t.amount}</T>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'flex-end', gap: 6, direction: 'ltr' }}>
              <T w={500} size={18} color={colors.muted}>JD</T>
              <TextInput
                value={amountText}
                onChangeText={setAmountText}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor="#C4C4C4"
                selectionColor={colors.accent}
                style={st.total}
                accessibilityLabel={t.amount}
              />
            </View>
          </View>
        </Card>

        {/* paid by */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
          <T size={13} color={colors.muted} style={{ width: '100%' }}>{t.whoPaid}</T>
          {among.map((p) => (
            <Pressable
              key={p}
              onPress={() => setPaidBy(p)}
              accessibilityRole="radio"
              accessibilityState={{ selected: paidBy === p }}
              style={[st.personChip, isRTL ? { paddingLeft: 14 } : { paddingRight: 14 }, paidBy === p && st.chipOn]}
            >
              <Avatar src={people[p].photo} size={28} />
              <T size={14} color={paidBy === p ? '#FFFFFF' : colors.ink}>{name(p)}</T>
            </Pressable>
          ))}
        </View>

        {/* split mode */}
        <View style={{ marginTop: 6 }}>
          <Segmented<Mode>
            value={mode}
            onChange={setMode}
            options={[
              { key: 'equal', label: t.equally },
              { key: 'amounts', label: t.amounts },
              { key: 'shares', label: t.shares },
            ]}
          />
        </View>

        <Card>
          <View style={[st.head, { marginBottom: 12 }]}>
            <T size={14} color={colors.muted}>{summaryLabel}</T>
            {summary}
          </View>
          <SplitBar parts={among.map((p) => ({ label: name(p), color: colorOf(p), value: total ? shares[p] ?? 0 : 1 }))} />
        </Card>

        {/* people */}
        <View style={{ gap: 2 }}>
          {among.map((p) => {
            const v = shares[p] ?? 0;
            const pct = total ? Math.round((v / total) * 100) : 0;
            return (
              <View key={p} style={st.row}>
                <Avatar src={people[p].photo} size={44} />
                <View style={{ flex: 1 }}>
                  <T w={600}>{name(p)}</T>
                  <T size={12} color={colors.muted}>
                    {mode === 'shares' ? t.sharesSub(unitOf(p), money(v, lang)) : t.pctOfBill(pct)}
                  </T>
                </View>
                {p === paidBy ? <Chip label={t.covered} icon="lock" /> : null}
                {mode === 'shares' ? (
                  <View style={st.stepper}>
                    <Pressable
                      onPress={() => setUnits({ ...units, [p]: Math.max(1, unitOf(p) - 1) })}
                      accessibilityRole="button"
                      accessibilityLabel="−"
                      style={st.step}
                    >
                      <Icon name="minus" size={14} color={colors.ink} stroke={2} />
                    </Pressable>
                    <T w={600} style={{ minWidth: 28, textAlign: 'center' }}>×{unitOf(p)}</T>
                    <Pressable onPress={() => setUnits({ ...units, [p]: unitOf(p) + 1 })} accessibilityRole="button" accessibilityLabel="+" style={st.step}>
                      <Icon name="plus" size={14} color={colors.ink} stroke={2} />
                    </Pressable>
                  </View>
                ) : mode === 'amounts' ? (
                  <AmountPill text={amounts[p] ?? ''} onChangeText={(x) => setAmounts({ ...amounts, [p]: x })} label={name(p)} />
                ) : (
                  <AmountPill fils={v} muted={p === paidBy} />
                )}
              </View>
            );
          })}
        </View>

        {/* receipt */}
        <Pressable onPress={pickReceipt} accessibilityRole="button" style={st.receipt}>
          <Icon name={receipt ? 'check' : 'camera'} size={20} color={colors.ink} />
          <T style={{ flex: 1 }}>{receipt ? t.receiptAdded : t.addReceipt}</T>
          <T size={12} color={colors.muted}>{t.optional}</T>
        </Pressable>
      </ScrollView>

      <Button label={t.saveExpense} disabled={!valid} onPress={save} />

      {sheet ? <AddPeopleSheet candidates={group.members} picked={among} onToggle={toggle} onClose={() => setSheet(false)} /> : null}
    </Screen>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { height: 40, paddingHorizontal: 14, borderRadius: 999, backgroundColor: colors.surface, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink },
  personChip: { height: 40, paddingHorizontal: 6, borderRadius: 999, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontFamily: fonts[600], fontSize: 18, color: colors.ink, padding: 0, marginBottom: 2, outlineStyle: 'none' as any },
  total: { fontFamily: fonts[600], fontSize: 36, color: colors.ink, padding: 0, width: 180, textAlign: 'right', outlineStyle: 'none' as any },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.surface, borderRadius: 999, padding: 4, direction: 'ltr' },
  step: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  receipt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CFCFCF',
    borderRadius: 16,
    padding: 16,
    marginTop: 4,
  },
});
