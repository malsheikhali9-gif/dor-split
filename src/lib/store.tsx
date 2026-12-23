// App data and the money maths.
// Sample data lives here until the database (Supabase) is connected.
// All amounts are in fils (1 JD = 1000 fils) so splitting never loses a fils.
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

export type PersonId = 'me' | 'sara' | 'layan' | 'ahmad' | 'rana' | 'yazan' | 'khaled';

export const ME: PersonId = 'me';

export const people: Record<PersonId, { en: string; ar: string; photo: number; cliq: string }> = {
  me: { en: 'Mahmoud Ali', ar: 'محمود علي', photo: require('../../assets/images/people/mahmoud.jpg'), cliq: 'MAHMOUD.ALI' },
  sara: { en: 'Sara', ar: 'سارة', photo: require('../../assets/images/people/sara.jpg'), cliq: 'SARA.KH' },
  layan: { en: 'Layan', ar: 'ليان', photo: require('../../assets/images/people/layan.jpg'), cliq: 'LAYAN.M' },
  ahmad: { en: 'Ahmad', ar: 'أحمد', photo: require('../../assets/images/people/ahmad.jpg'), cliq: 'AHMAD.Z' },
  rana: { en: 'Rana', ar: 'رنا', photo: require('../../assets/images/people/rana.jpg'), cliq: 'RANA.S' },
  yazan: { en: 'Yazan', ar: 'يزن', photo: require('../../assets/images/people/yazan.jpg'), cliq: 'YAZAN.H' },
  khaled: { en: 'Khaled', ar: 'خالد', photo: require('../../assets/images/people/khaled.jpg'), cliq: 'KHALED.A' },
};

export type Group = {
  id: string;
  name: { en: string; ar: string };
  emoji: string;
  members: PersonId[];
};

export type Expense = {
  id: string;
  groupId: string;
  title: string | { en: string; ar: string }; // typed by the user, or sample text in both languages
  amount: number; // fils
  paidBy: PersonId;
  splitAmong: PersonId[];
  // exact fils per person when split by amounts or shares; empty means equal split
  shares?: Partial<Record<PersonId, number>>;
  mode?: 'equal' | 'amounts' | 'shares';
  units?: Partial<Record<PersonId, number>>; // number of shares per person (mode 'shares')
  daysAgo: number;
  receipt?: string;
};

export type Settlement = {
  id: string;
  groupId: string;
  from: PersonId;
  to: PersonId;
  amount: number; // fils
  daysAgo: number;
  receipt?: string;
};

const seedGroups: Group[] = [
  { id: 'aqaba', name: { en: 'Aqaba trip', ar: 'سفرة العقبة' }, emoji: '🏖️', members: ['me', 'sara', 'layan', 'ahmad'] },
  { id: 'flat', name: { en: 'Apartment', ar: 'البيت' }, emoji: '🏠', members: ['me', 'yazan', 'khaled'] },
  { id: 'netflix', name: { en: 'Netflix', ar: 'نتفلكس' }, emoji: '🎬', members: ['me', 'rana', 'layan'] },
];

const seedExpenses: Expense[] = [
  { id: 'e1', groupId: 'aqaba', title: { en: 'Hotel', ar: 'الفندق' }, amount: 240000, paidBy: 'me', splitAmong: ['me', 'sara', 'layan', 'ahmad'], daysAgo: 3 },
  { id: 'e2', groupId: 'aqaba', title: { en: 'Fuel', ar: 'بنزين' }, amount: 60000, paidBy: 'ahmad', splitAmong: ['me', 'sara', 'layan', 'ahmad'], daysAgo: 3 },
  { id: 'e3', groupId: 'aqaba', title: { en: 'Dinner at the beach', ar: 'عشا على البحر' }, amount: 84000, paidBy: 'sara', splitAmong: ['me', 'sara', 'layan', 'ahmad'], daysAgo: 2 },
  { id: 'e7', groupId: 'aqaba', title: { en: 'Boat trip', ar: 'رحلة القارب' }, amount: 72000, paidBy: 'me', splitAmong: ['me', 'sara', 'layan'], daysAgo: 0 },
  { id: 'e4', groupId: 'flat', title: { en: 'Electricity', ar: 'الكهربا' }, amount: 45000, paidBy: 'yazan', splitAmong: ['me', 'yazan', 'khaled'], daysAgo: 1 },
  { id: 'e5', groupId: 'flat', title: { en: 'Internet', ar: 'الإنترنت' }, amount: 30000, paidBy: 'me', splitAmong: ['me', 'yazan', 'khaled'], daysAgo: 6 },
  { id: 'e6', groupId: 'netflix', title: { en: 'Netflix · December', ar: 'نتفلكس · كانون الأول' }, amount: 9000, paidBy: 'rana', splitAmong: ['me', 'rana', 'layan'], daysAgo: 0 },
];

const seedSettlements: Settlement[] = [
  { id: 's1', groupId: 'aqaba', from: 'layan', to: 'me', amount: 30000, daysAgo: 1 },
];

// Who paid the payer back for an expense (sample until the database tracks it per expense).
// key: expense id → people who are done
const seedPaidBack: Record<string, PersonId[]> = { e7: ['layan'], e1: ['layan'] };

/* ---------- maths ---------- */

// Equal split that never loses a fils: the remainder goes 1 fils each to the first people.
export function splitEqually(amount: number, among: PersonId[]): Record<string, number> {
  const out: Record<string, number> = {};
  if (among.length === 0) return out;
  const base = Math.floor(amount / among.length);
  let rest = amount - base * among.length;
  for (const p of among) {
    out[p] = base + (rest > 0 ? 1 : 0);
    if (rest > 0) rest--;
  }
  return out;
}

// What each person's part of an expense is, in fils.
export function expenseShares(e: Expense): Record<string, number> {
  return e.shares ? (e.shares as Record<string, number>) : splitEqually(e.amount, e.splitAmong);
}

// Split an amount by share counts (2 shares pays twice 1 share) without losing a fils.
export function splitByUnits(amount: number, units: Partial<Record<PersonId, number>>): Record<string, number> {
  const entries = Object.entries(units).filter(([, u]) => (u ?? 0) > 0) as [string, number][];
  const total = entries.reduce((a, [, u]) => a + u, 0);
  const out: Record<string, number> = {};
  if (!total) return out;
  let given = 0;
  entries.forEach(([p, u], i) => {
    const v = i === entries.length - 1 ? amount - given : Math.floor((amount * u) / total);
    out[p] = v;
    given += v;
  });
  return out;
}

// Net per person in a group: + means others owe them, − means they owe.
export function groupNets(groupId: string, expenses: Expense[], settlements: Settlement[]) {
  const net: Record<string, number> = {};
  const add = (p: string, v: number) => (net[p] = (net[p] ?? 0) + v);
  for (const e of expenses) {
    if (e.groupId !== groupId) continue;
    add(e.paidBy, e.amount);
    const shares = expenseShares(e);
    for (const p in shares) add(p, -shares[p]);
  }
  for (const s of settlements) {
    if (s.groupId !== groupId) continue;
    add(s.from, s.amount);
    add(s.to, -s.amount);
  }
  return net;
}

// Fewest transfers that clear everyone (greedy: biggest debtor pays biggest creditor).
export type Transfer = { from: PersonId; to: PersonId; amount: number };
export function simplify(net: Record<string, number>): Transfer[] {
  const debtors = Object.entries(net).filter(([, v]) => v < 0).map(([p, v]) => ({ p, v: -v }));
  const creditors = Object.entries(net).filter(([, v]) => v > 0).map(([p, v]) => ({ p, v }));
  debtors.sort((a, b) => b.v - a.v);
  creditors.sort((a, b) => b.v - a.v);
  const out: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const x = Math.min(debtors[i].v, creditors[j].v);
    if (x > 0) out.push({ from: debtors[i].p as PersonId, to: creditors[j].p as PersonId, amount: x });
    debtors[i].v -= x;
    creditors[j].v -= x;
    if (debtors[i].v === 0) i++;
    if (creditors[j].v === 0) j++;
  }
  return out;
}

/* ---------- store ---------- */

type Store = {
  groups: Group[];
  expenses: Expense[];
  settlements: Settlement[];
  addExpense: (e: Omit<Expense, 'id' | 'daysAgo'>) => void;
  addSettlement: (s: Omit<Settlement, 'id' | 'daysAgo'>) => void;
  addGroup: (g: Omit<Group, 'id'>) => string;
  transfers: (groupId: string) => Transfer[];
  // what I owe / am owed, per person, across all groups
  myBalances: () => { person: PersonId; amount: number; groupId: string }[];
  myGroupNet: (groupId: string) => number;
  paidBack: Record<string, PersonId[]>;
};

const StoreContext = createContext<Store | null>(null);
let counter = 100;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState(seedGroups);
  const [expenses, setExpenses] = useState(seedExpenses);
  const [settlements, setSettlements] = useState(seedSettlements);
  const [paidBack] = useState(seedPaidBack);

  const transfers = useCallback(
    (groupId: string) => simplify(groupNets(groupId, expenses, settlements)),
    [expenses, settlements],
  );

  const value = useMemo<Store>(
    () => ({
      groups,
      expenses,
      settlements,
      addExpense: (e) => setExpenses((xs) => [{ ...e, id: `e${counter++}`, daysAgo: 0 }, ...xs]),
      addSettlement: (s) => setSettlements((xs) => [{ ...s, id: `s${counter++}`, daysAgo: 0 }, ...xs]),
      addGroup: (g) => {
        const id = `g${counter++}`;
        setGroups((xs) => [{ ...g, id }, ...xs]);
        return id;
      },
      transfers,
      paidBack,
      myGroupNet: (groupId) => groupNets(groupId, expenses, settlements)[ME] ?? 0,
      myBalances: () => {
        const rows: { person: PersonId; amount: number; groupId: string }[] = [];
        for (const g of groups) {
          for (const tr of transfers(g.id)) {
            if (tr.to === ME) rows.push({ person: tr.from, amount: tr.amount, groupId: g.id });
            if (tr.from === ME) rows.push({ person: tr.to, amount: -tr.amount, groupId: g.id });
          }
        }
        return rows.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
      },
    }),
    [groups, expenses, settlements, transfers, paidBack],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export const phone = '+962 7X XXX 4821';
