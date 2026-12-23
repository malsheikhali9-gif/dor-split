# دَور · Dor

تطبيق لتقسيم المصاريف بين الأصحاب (آيفون وأندرويد)، مبني بـ Expo وReact Native وTypeScript.
دَور بيسجّل وبيحسب بس. الدفع بيصير برا التطبيق بكليك، فما في مصاري بتمر من التطبيق.
Split shared costs with friends. Dor only records and calculates; people settle up with CliQ outside the app.

> نسخة 0.1. الداتا تجريبية بملف `src/lib/store.tsx` لحد ما نربط قاعدة البيانات (Supabase).
> كل المبالغ محفوظة بالفلس (1 دينار = 1000 فلس) عشان التقسيم ما يضيّع ولا فلس.

---

## تشغيل التطبيق على موبايلك · Run it on your phone

1. نزّل **Node.js** (نسخة LTS) و **VS Code** على الكمبيوتر.
2. نزّل تطبيق **Expo Go** على موبايلك.
3. افتح مجلد المشروع بـ VS Code، وبالتيرمينال اكتب:

```bash
npm install
npx expo start
```

4. امسح الـ QR code بكاميرا الآيفون أو من Expo Go على الأندرويد.
5. عدّل أي ملف واحفظه، وبيتحدّث على الموبايل فوراً.

اختصارات بالتيرمينال بعد `npx expo start`:
- `a` يفتح على موبايل أندرويد وهمي (بدها Android Studio)
- `i` يفتح على آيفون وهمي (بده ماك وXcode)
- `w` يفتح بالبراوزر
- `r` يعيد تحميل التطبيق

إذا الموبايل ما اتصل: تأكد إنهم على نفس الواي فاي، أو شغّل `npx expo start --tunnel`.

---

## وين أعدّل؟ · Where to edit

| بدك تغيّر | الملف |
|---|---|
| الألوان، الزوايا، المسافات، الخط | `src/lib/theme.ts` |
| كل النصوص بالعربي والإنجليزي | `src/lib/i18n.tsx` |
| الداتا التجريبية والحسابات (مين مدين لمين) | `src/lib/store.tsx` |
| الأزرار والعناصر المشتركة | `src/components/ui.tsx` |
| الأيقونات | `src/components/Icon.tsx` |
| الشاشات | `src/app/` (كل ملف = شاشة) |

الشاشات الموجودة:

| الشاشة | الملف |
|---|---|
| الترحيب | `src/app/index.tsx` |
| رقم الموبايل ورمز SMS | `src/app/signup.tsx`، `src/app/otp.tsx` |
| الرئيسية | `src/app/(tabs)/home.tsx` |
| المجموعات | `src/app/(tabs)/groups.tsx` |
| الحركات | `src/app/(tabs)/activity.tsx` |
| حسابي واللغة | `src/app/(tabs)/profile.tsx` |
| تفاصيل المجموعة | `src/app/group/[id].tsx` |
| أضف مصروف | `src/app/add-expense.tsx` |
| سدّ الحساب | `src/app/settle.tsx` |
| انسجلت الدفعة | `src/app/recorded.tsx` |
| مجموعة جديدة | `src/app/new-group.tsx` |

**قاعدة:** أي نص جديد بتضيفه لازم ينضاف بالعربي والإنجليزي بملف `i18n.tsx`.
**Rule:** every new string goes in both English and Arabic in `i18n.tsx`.

ملاحظات للتجربة:
- رقم الموبايل لازم يبلّش بـ 77 أو 78 أو 79 (9 أرقام). أي رمز من 4 أرقام بيدخّلك، إلا `0000`.
- أضف مصروف، وبتشوف الأرصدة بتتحدّث فوراً. سدّ حسابك مع رنا بمجموعة نتفلكس، وبتصير المجموعة "مسدّدة".
- الداتا بترجع لأولها لما تسكّر التطبيق، لحد ما نربط Supabase.

---

## البيلد والرفع على المتاجر · Build and submit

```bash
npm install -g eas-cli
eas login
eas build --profile preview --platform android   # APK للتجربة على موبايلك
eas build --profile production --platform all    # نسخة المتاجر
eas submit --platform all                         # TestFlight + Google Play
```

قبل أول بيلد للمتاجر: غيّر `bundleIdentifier` و `package` بملف `app.json` إذا بدك اسم غير `com.dor.app`.

---

## الخطوات الجاية · Next

1. Supabase: تسجيل الدخول برمز SMS، الجداول، تخزين الفواتير.
2. رابط دعوة للمجموعة (بينبعت على واتساب).
3. الإشعارات والتذكير.
4. أيقونة التطبيق وشاشة البداية.
5. لاحقاً: الجمعية كميزة دفتر وتذكير بس.
