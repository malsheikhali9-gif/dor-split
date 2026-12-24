import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { getLocales } from 'expo-localization';

// Every string in the app, in English and Arabic.
// Add a new key to both languages.
const en = {
  appName: 'dor',
  logIn: 'Log in',
  welcomeTitle1: 'Split it.',
  welcomeTitle2: 'Stay friends.',
  welcomeBody: 'Track shared costs for trips, home and nights out. Dor shows who owes who, and you settle up with CliQ.',
  getStarted: 'Get started',
  haveAccount: 'I have an account',

  step1of4: '1 of 4',
  phoneTitle: "What's your number?",
  phoneBody: "We'll text you a code to check it's you.",
  mobileNumber: 'Mobile number',
  agreeTerms: 'I agree to the Terms and Privacy Policy',
  sendCode: 'Send code',
  otpTitle: 'Enter the code',
  otpBody: (phone: string) => `Sent by SMS to ${phone}`,
  resendIn: 'Resend code in',
  verify: 'Verify',
  wrongCode: "That code isn't right. Try again.",

  goodMorning: 'Good morning',
  overallOwed: "Overall, you're owed",
  overallOwe: 'Overall, you owe',
  allSettled: "You're all settled up",
  youOweSum: (a: string) => `You owe ${a}`,
  owedSum: (a: string) => `Owed to you ${a}`,
  owedLabel: 'Owed to you',
  oweLabel: 'You owe',
  addExpense: 'Add expense',
  settleUp: 'Settle up',
  newGroup: 'New group',
  invite: 'Invite',
  inviteCopied: 'Invite link copied',
  balances: 'Balances',
  owesYou: 'owes you',
  youOwe: 'you owe',
  nothingOwed: 'Nobody owes anything. Nice.',
  groups: 'Groups',
  viewAll: 'View all',
  members: (n: number) => `${n} members`,
  settled: 'Settled up',
  youAreOwed: (a: string) => `You're owed ${a}`,
  youOweA: (a: string) => `You owe ${a}`,

  home: 'Home',
  activity: 'Activity',
  profile: 'Profile',

  whoOwesWho: 'Who owes who',
  expenses: 'Expenses',
  noExpenses: 'No expenses yet. Add the first one.',
  paidBy: (name: string) => `Paid by ${name}`,
  youLent: (a: string) => `you lent ${a}`,
  youBorrowed: (a: string) => `you borrowed ${a}`,
  notInvolved: 'not involved',
  pays: 'pays',

  forWhat: 'What was it for?',
  forWhatHint: 'Dinner, fuel, tickets…',
  amount: 'Amount',
  group: 'Group',
  whoPaid: 'Paid by',
  you: 'You',
  splitBetween: 'Split equally between',
  each: (a: string) => `${a} each`,
  addReceipt: 'Add receipt',
  receiptAdded: 'Receipt added',
  optional: 'Optional',
  saveExpense: 'Save expense',

  settleWith: (name: string) => `Settle up with ${name}`,
  youPay: 'You pay',
  cliqAlias: 'CliQ alias',
  copied: 'Copied',
  settleHint: 'Send it from your bank app with CliQ, then tap Record payment. Dor only keeps the record.',
  recordPayment: 'Record payment',
  recorded: 'Payment recorded',
  recordedBody: (name: string, group: string) => `We told ${name}. Your balance in ${group} is updated.`,
  done: 'Done',

  groupName: 'Group name',
  groupNameHint: 'Dead Sea weekend',
  addFriends: 'Add friends',
  createGroup: 'Create group',

  today: 'Today',
  yesterday: 'Yesterday',
  daysAgo: (n: number) => `${n} days ago`,
  paidTo: (a: string, b: string) => `${a} paid ${b}`,
  paidYou: (a: string) => `${a} paid you`,
  youPaid: (b: string) => `You paid ${b}`,
  aPaysB: (a: string, b: string) => `${a} pays ${b}`,
  paysYou: (a: string) => `${a} pays you`,
  youPayB: (b: string) => `You pay ${b}`,

  language: 'Language',
  english: 'English',
  arabic: 'العربية',
  logOut: 'Log out',
  back: 'Back',
  notifications: 'Notifications',
  remove: 'Remove',

  // split screen
  splitWith: 'Split with',
  peopleN: (n: number) => `${n} people`,
  equally: 'Equally',
  amounts: 'Amounts',
  shares: 'Shares',
  eachPays: 'Each person pays',
  leftToAssign: 'Left to assign',
  tooMuch: 'Over the total by',
  allAssigned: 'All assigned',
  totalShares: (n: number) => `${n} shares`,
  totalSharesLabel: 'Total shares',
  pctOfBill: (p: number) => `${p}% of bill`,
  sharesSub: (n: number, a: string) => `${n} ${n === 1 ? 'share' : 'shares'} · ${a}`,
  covered: 'Covered',
  addPeople: 'Add people',
  searchContacts: 'Search contacts',
  add: 'Add',
  edit: 'Edit',
  todayPaidBy: (name: string) => `Today · Paid by ${name}`,
  close: 'Close',
  moreOptions: 'More options',

  // request (what I owe)
  requested: (name: string) => `${name} requested`,
  yourShareIn: (group: string) => `Your share in ${group}`,
  splitWays: (n: number) => `Split ${n} ways`,
  groupLabel: 'Group',
  totalBill: 'Group total',
  yourShare: 'Your share',
  alreadyPaid: (names: string) => `${names} already paid`,
  remindLater: 'Remind me later',
  viewExpenses: 'View expenses',
  messageTo: (name: string) => `Message ${name}`,
  reportProblem: 'Report a problem',
  decline: 'Decline request',
  remindLaterDone: "We'll remind you tomorrow",

  // expense detail (what others owe me)
  collected: 'Collected',
  nOfMPaid: (n: number, m: number) => `${n} of ${m} paid`,
  ofTotal: (a: string) => `of ${a}`,
  waitingOn: (names: string) => `Waiting on ${names}`,
  everyonePaid: 'Everyone paid',
  paidStatus: 'Paid',
  pendingStatus: 'Pending',
  remindBtn: 'Remind',
  sentBtn: 'Sent',
  reminderSent: (name: string) => `Reminder sent to ${name}`,
  nudge: (a: string) => `They'll get a nudge to pay ${a}`,
  undo: 'Undo',
  yourShareCovered: 'Your share · covered',
  paidByX: (name: string) => `Paid by ${name}`,
  peopleOweYou: (n: number) => `${n} ${n === 1 ? 'person owes' : 'people owe'} you`,
  youOweN: (n: number) => `You owe ${n} ${n === 1 ? 'person' : 'people'}`,
  and: 'and',
};

type Dict = typeof en;

const ar: Dict = {
  appName: 'دَور',
  logIn: 'دخول',
  welcomeTitle1: 'قسّموها.',
  welcomeTitle2: 'وضلّوا أصحاب.',
  welcomeBody: 'سجّلوا مصاريف السفرات والبيت والطلعات. دَور بيحسب مين إله ومين عليه، وبتسدّوا بكليك.',
  getStarted: 'يلا نبلّش',
  haveAccount: 'عندي حساب',

  step1of4: '1 من 4',
  phoneTitle: 'شو رقمك؟',
  phoneBody: 'رح نبعتلك رمز نتأكد إنه إنت.',
  mobileNumber: 'رقم الموبايل',
  agreeTerms: 'موافق على الشروط وسياسة الخصوصية',
  sendCode: 'ابعت الرمز',
  otpTitle: 'دخّل الرمز',
  otpBody: (phone) => `انبعت SMS على ${phone}`,
  resendIn: 'إعادة الإرسال بعد',
  verify: 'تحقق',
  wrongCode: 'الرمز مش صح. جرّب كمان مرة.',

  goodMorning: 'صباح الخير',
  overallOwed: 'إلك بالمجمل',
  overallOwe: 'عليك بالمجمل',
  allSettled: 'ما عليك ولا إلك إشي',
  youOweSum: (a) => `عليك ${a}`,
  owedSum: (a) => `إلك ${a}`,
  owedLabel: 'إلك',
  oweLabel: 'عليك',
  addExpense: 'أضف مصروف',
  settleUp: 'سدّ حساب',
  newGroup: 'مجموعة جديدة',
  invite: 'ادعُ',
  inviteCopied: 'انتسخ رابط الدعوة',
  balances: 'الحسابات',
  owesYou: 'إلك عنده',
  youOwe: 'إله عندك',
  nothingOwed: 'ما حدا عليه إشي. حلو.',
  groups: 'المجموعات',
  viewAll: 'الكل',
  members: (n) => `${n} أعضاء`,
  settled: 'الحساب مسدّد',
  youAreOwed: (a) => `إلك ${a}`,
  youOweA: (a) => `عليك ${a}`,

  home: 'الرئيسية',
  activity: 'الحركات',
  profile: 'حسابي',

  whoOwesWho: 'مين عليه لمين',
  expenses: 'المصاريف',
  noExpenses: 'ما في مصاريف لسا. أضف أول واحد.',
  paidBy: (name) => `الدافع: ${name}`,
  youLent: (a) => `إلك ${a}`,
  youBorrowed: (a) => `عليك ${a}`,
  notInvolved: 'مش مشارك',
  pays: 'بيدفع لـ',

  forWhat: 'على شو؟',
  forWhatHint: 'عشا، بنزين، تذاكر…',
  amount: 'المبلغ',
  group: 'المجموعة',
  whoPaid: 'مين دفع',
  you: 'إنت',
  splitBetween: 'بالتساوي بين',
  each: (a) => `${a} لكل واحد`,
  addReceipt: 'أضف الفاتورة',
  receiptAdded: 'انضافت الفاتورة',
  optional: 'اختياري',
  saveExpense: 'احفظ المصروف',

  settleWith: (name) => `سدّ حسابك مع ${name}`,
  youPay: 'بتدفع',
  cliqAlias: 'اسم كليك',
  copied: 'انسخ',
  settleHint: 'حوّل من تطبيق البنك عن طريق كليك، وبعدين اكبس سجّل الدفعة. دَور بيسجّلها بس.',
  recordPayment: 'سجّل الدفعة',
  recorded: 'انسجلت الدفعة',
  recordedBody: (name, group) => `خبّرنا ${name}. حسابك بـ${group} اتحدّث.`,
  done: 'تمام',

  groupName: 'اسم المجموعة',
  groupNameHint: 'ويكند البحر الميت',
  addFriends: 'أضف أصحابك',
  createGroup: 'أنشئ المجموعة',

  today: 'اليوم',
  yesterday: 'مبارح',
  daysAgo: (n) => `قبل ${n} أيام`,
  paidTo: (a, b) => `${a} دفع لـ${b}`,
  paidYou: (a) => `${a} دفعلك`,
  youPaid: (b) => `دفعت لـ${b}`,
  aPaysB: (a, b) => `${a} بيدفع لـ${b}`,
  paysYou: (a) => `${a} بيدفعلك`,
  youPayB: (b) => `بتدفع لـ${b}`,

  language: 'اللغة',
  english: 'English',
  arabic: 'العربية',
  logOut: 'تسجيل الخروج',
  back: 'رجوع',
  notifications: 'التنبيهات',
  remove: 'شيل',

  splitWith: 'التقسيم مع',
  peopleN: (n) => `${n} أشخاص`,
  equally: 'بالتساوي',
  amounts: 'مبالغ',
  shares: 'حصص',
  eachPays: 'كل واحد بيدفع',
  leftToAssign: 'متبقّي للتوزيع',
  tooMuch: 'زايد عن المجموع',
  allAssigned: 'انوزّع كله',
  totalShares: (n) => `${n} حصص`,
  totalSharesLabel: 'مجموع الحصص',
  pctOfBill: (p) => `${p}% من الفاتورة`,
  sharesSub: (n, a) => `${n} ${n === 1 ? 'حصة' : 'حصص'} · ${a}`,
  covered: 'مغطّى',
  addPeople: 'أضف أشخاص',
  searchContacts: 'دوّر بجهات الاتصال',
  add: 'أضف',
  edit: 'عدّل',
  todayPaidBy: (name) => `اليوم · الدافع: ${name}`,
  close: 'سكّر',
  moreOptions: 'خيارات أكتر',

  requested: (name) => `طلب من ${name}`,
  yourShareIn: (group) => `حصتك بـ${group}`,
  splitWays: (n) => `مقسومة على ${n}`,
  groupLabel: 'المجموعة',
  totalBill: 'مجموع المجموعة',
  yourShare: 'حصتك',
  alreadyPaid: (names) => `${names} دفعوا`,
  remindLater: 'ذكّرني بعدين',
  viewExpenses: 'شوف المصاريف',
  messageTo: (name) => `راسل ${name}`,
  reportProblem: 'بلّغ عن مشكلة',
  decline: 'ارفض الطلب',
  remindLaterDone: 'رح نذكّرك بكرا',

  collected: 'انجمع',
  nOfMPaid: (n, m) => `${n} من ${m} دفعوا`,
  ofTotal: (a) => `من أصل ${a}`,
  waitingOn: (names) => `بانتظار ${names}`,
  everyonePaid: 'الكل دفع',
  paidStatus: 'دفع',
  pendingStatus: 'بانتظار',
  remindBtn: 'ذكّر',
  sentBtn: 'انبعت',
  reminderSent: (name) => `انبعت تذكير لـ${name}`,
  nudge: (a) => `رح يوصله تنبيه يدفع ${a}`,
  undo: 'تراجع',
  yourShareCovered: 'حصتك · مغطّاة',
  paidByX: (name) => `الدافع: ${name}`,
  peopleOweYou: (n) => `${n} ${n === 1 ? 'شخص عليه' : 'أشخاص عليهم'} إلك`,
  youOweN: (n) => `عليك لـ${n} ${n === 1 ? 'شخص' : 'أشخاص'}`,
  and: 'و',
};

export type Lang = 'en' | 'ar';
const dicts: Record<Lang, Dict> = { en, ar };

type Ctx = { lang: Lang; isRTL: boolean; t: Dict; setLang: (l: Lang) => void };
const LangContext = createContext<Ctx | null>(null);

function deviceLang(): Lang {
  try {
    return getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(deviceLang);
  const value = useMemo(() => ({ lang, isRTL: lang === 'ar', t: dicts[lang], setLang }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}

// Amounts are stored in fils (1 JD = 1000 fils).
// Shown with 2 decimals, or 3 when the last fils digit matters.
export function money(fils: number, lang: Lang, signed = false) {
  const sign = signed ? (fils < 0 ? '−' : '+') : '';
  const abs = Math.abs(fils);
  const n = (abs / 1000).toFixed(abs % 10 === 0 ? 2 : 3);
  // \u2066…\u2069 keeps "+50.00" in the right order inside Arabic text
  return lang === 'ar' ? `\u2066${sign}${n}\u2069 د.أ` : `${sign}JD ${n}`;
}

// Number and currency apart, for big amounts with a small grey currency.
export function moneyParts(fils: number, lang: Lang) {
  const abs = Math.abs(fils);
  return { num: (abs / 1000).toFixed(abs % 10 === 0 ? 2 : 3), cur: lang === 'ar' ? 'د.أ' : 'JD' };
}

// "Sara, Layan and Ahmad"
export function joinNames(names: string[], and: string) {
  if (names.length <= 1) return names.join('');
  const sep = and === 'و' ? '، ' : ', ';
  return `${names.slice(0, -1).join(sep)} ${and}${and === 'و' ? '' : ' '}${names[names.length - 1]}`;
}

// Keeps phone numbers and codes left-to-right inside Arabic text.
export const ltr = (s: string) => `\u2066${s}\u2069`;

// Text that is either typed by a user (one string) or sample text in both languages.
export const tx = (v: string | { en: string; ar: string }, lang: Lang) => (typeof v === 'string' ? v : v[lang]);
