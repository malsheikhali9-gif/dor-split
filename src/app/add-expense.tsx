// Add expense: what, how much, who paid, split equally between who
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Avatar, Button, Screen, T, TopBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { money, useLang } from '../lib/i18n';
import { ME, PersonId, people, splitEqually, useStore } from '../lib/store';
import { colors, fonts, radius } from '../lib/theme';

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
  const [receipt, setReceipt] = useState<string | undefined>();

  const pickGroup = (id: string) => {
    const g = store.groups.find((x) => x.id === id)!;
    setGroupId(id);
    setAmong(g.members);
    if (!g.members.includes(paidBy)) setPaidBy(ME);
  };

  // "12.5" → 12500 fils
  const fils = Math.round(parseFloat(amountText.replace(',', '.').replace(/[^\d.]/g, '')) * 1000) || 0;
  const each = among.length ? splitEqually(fils, among)[among[among.length - 1]] : 0;
  const valid = title.trim().length > 0 && fils > 0 && among.length > 0;
  const name = (p: PersonId) => (p === ME ? t.you : people[p][lang]);

  const toggle = (p: PersonId) => setAmong((xs) => (xs.includes(p) ? xs.filter((x) => x !== p) : [...xs, p]));

  const pickReceipt = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!res.canceled) setReceipt(res.assets[0].uri); // TODO: upload to Supabase Storage
  };

  const save = () => {
    store.addExpense({ groupId, title: title.trim(), amount: fils, paidBy, splitAmong: among, receipt });
    router.back();
  };

  return (
    <Screen>
      <TopBar title={t.addExpense} />
      <ScrollView contentContainerStyle={{ gap: 18, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* group */}
        <View>
          <T size={13} color={colors.muted} style={st.label}>{t.group}</T>
          <View style={st.chips}>
            {store.groups.map((g) => (
              <Pressable
                key={g.id}
                onPress={() => pickGroup(g.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: g.id === groupId }}
                style={[st.chip, g.id === groupId && st.chipOn]}
              >
                <T size={14} color={g.id === groupId ? '#FFFFFF' : colors.ink}>
                  {g.emoji} {g.name[lang]}
                </T>
              </Pressable>
            ))}
          </View>
        </View>

        {/* what + amount */}
        <View style={st.field}>
          <T size={12} color={colors.muted}>{t.forWhat}</T>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={t.forWhatHint}
            placeholderTextColor={colors.muted}
            style={[st.input, { textAlign: isRTL ? 'right' : 'left' }]}
            accessibilityLabel={t.forWhat}
          />
        </View>
        <View style={st.field}>
          <T size={12} color={colors.muted}>{t.amount}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, direction: 'ltr' }}>
            <T w={500} size={28}>JD</T>
            <TextInput
              value={amountText}
              onChangeText={setAmountText}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.muted}
              style={[st.input, { fontSize: 28, fontFamily: fonts[500] }]}
              accessibilityLabel={t.amount}
            />
          </View>
        </View>

        {/* paid by */}
        <View>
          <T size={13} color={colors.muted} style={st.label}>{t.whoPaid}</T>
          <View style={st.chips}>
            {group.members.map((p) => (
              <Pressable
                key={p}
                onPress={() => setPaidBy(p)}
                accessibilityRole="radio"
                accessibilityState={{ selected: paidBy === p }}
                style={[st.personChip, paidBy === p && st.chipOn]}
              >
                <Avatar src={people[p].photo} size={26} />
                <T size={14} color={paidBy === p ? '#FFFFFF' : colors.ink}>{name(p)}</T>
              </Pressable>
            ))}
          </View>
        </View>

        {/* split between */}
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <T size={13} color={colors.muted}>{t.splitBetween}</T>
            {fils > 0 && among.length > 0 ? <T size={13} color={colors.muted}>{t.each(money(each, lang))}</T> : null}
          </View>
          <View style={{ gap: 8 }}>
            {group.members.map((p) => {
              const on = among.includes(p);
              return (
                <Pressable
                  key={p}
                  onPress={() => toggle(p)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  style={st.row}
                >
                  <Avatar src={people[p].photo} size={36} />
                  <T style={{ flex: 1 }}>{name(p)}</T>
                  <View style={[st.box, on && { backgroundColor: colors.ink, borderColor: colors.ink }]}>
                    {on ? <Icon name="check" size={14} color="#FFFFFF" stroke={2.4} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* receipt */}
        <Pressable onPress={pickReceipt} accessibilityRole="button" style={st.receipt}>
          <Icon name={receipt ? 'check' : 'camera'} size={20} color={colors.ink} />
          <T style={{ flex: 1 }}>{receipt ? t.receiptAdded : t.addReceipt}</T>
          <T size={12} color={colors.muted}>{t.optional}</T>
        </Pressable>
      </ScrollView>

      <Button label={t.saveExpense} disabled={!valid} onPress={save} />
    </Screen>
  );
}

const st = StyleSheet.create({
  label: { marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 40, paddingHorizontal: 14, borderRadius: 999, backgroundColor: colors.surface, justifyContent: 'center' },
  personChip: {
    height: 40,
    paddingHorizontal: 8,
    paddingEnd: 14,
    borderRadius: 999,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipOn: { backgroundColor: colors.ink },
  field: { backgroundColor: colors.surface, borderRadius: radius.field, paddingHorizontal: 16, paddingVertical: 12 },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts[400],
    fontSize: 17,
    color: colors.ink,
    paddingVertical: 4,
    outlineStyle: 'none' as any, // web only
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
    padding: 10,
    paddingHorizontal: 12,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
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
