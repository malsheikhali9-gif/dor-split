// Shared building blocks for every screen.
import { ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { colors, fonts, radius, space, Weight } from '../lib/theme';
import { moneyParts, useLang } from '../lib/i18n';
import { Icon, IconName } from './Icon';

/* ---------- Text ---------- */

export function T({
  w = 400,
  size = 15,
  color = colors.ink,
  style,
  ...rest
}: TextProps & { w?: Weight; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const { isRTL } = useLang();
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: fonts[w],
          fontSize: size,
          lineHeight: Math.round(size * (isRTL ? 1.5 : 1.3)),
          color,
          textAlign: isRTL ? 'right' : 'left',
          writingDirection: isRTL ? 'rtl' : 'ltr',
        },
        style,
      ]}
    />
  );
}

/* ---------- Screen ---------- */

// Root of every screen: white page, safe areas, and the page direction (LTR / RTL).
export function Screen({
  children,
  dark = false,
  pad = true,
  style,
}: {
  children: ReactNode;
  dark?: boolean;
  pad?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { isRTL } = useLang();
  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: dark ? colors.dark : colors.bg }}
    >
      <View
        style={[
          { flex: 1, direction: isRTL ? 'rtl' : 'ltr' },
          pad && { paddingHorizontal: space.page, paddingBottom: 12 },
          style,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

/* ---------- Buttons ---------- */

export function Button({
  label,
  onPress,
  kind = 'primary',
  loading = false,
  disabled = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  kind?: 'primary' | 'secondary' | 'ghost' | 'light';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = {
    primary: colors.ink,
    secondary: colors.surface,
    ghost: 'transparent',
    light: '#FFFFFF',
  }[kind];
  const fg = kind === 'primary' ? '#FFFFFF' : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.35 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <T w={500} size={16} color={fg} style={{ textAlign: 'center' }}>
          {label}
        </T>
      )}
    </Pressable>
  );
}

// Round icon button (back, bell…)
export function IconButton({
  name,
  onPress,
  label,
  dark = false,
}: {
  name: IconName;
  onPress?: () => void;
  label: string;
  dark?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        s.iconBtn,
        { backgroundColor: dark ? colors.darkSurface : colors.surface, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Icon name={name} size={20} color={dark ? colors.darkInk : colors.ink} />
    </Pressable>
  );
}

/* ---------- Top bar ---------- */

export function TopBar({
  title,
  sub,
  right,
  dark = false,
  close = false,
  onMore,
}: {
  title?: string;
  sub?: string;
  right?: ReactNode;
  dark?: boolean;
  close?: boolean; // ✕ instead of ‹ (for screens opened on top)
  onMore?: () => void; // shows a ⋯ button on the other side
}) {
  const router = useRouter();
  const { lang } = useLang();
  return (
    <View style={s.top}>
      <IconButton
        name={close ? 'close' : 'back'}
        dark={dark}
        label={lang === 'ar' ? (close ? 'سكّر' : 'رجوع') : close ? 'Close' : 'Back'}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
      />
      <View style={{ flex: 1, alignItems: 'center' }}>
        {title ? (
          <T w={500} size={16} color={dark ? colors.darkInk : colors.ink} style={{ textAlign: 'center' }}>
            {title}
          </T>
        ) : null}
        {sub ? (
          <T size={12} color={dark ? colors.darkMuted : colors.muted} style={{ textAlign: 'center' }}>
            {sub}
          </T>
        ) : null}
      </View>
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>
        {onMore ? <IconButton name="dots" dark={dark} label={lang === 'ar' ? 'خيارات أكتر' : 'More options'} onPress={onMore} /> : right}
      </View>
    </View>
  );
}

/* ---------- Rows ---------- */

export function InfoRow({
  label,
  value,
  sub,
  right,
}: {
  label: string;
  value?: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <T size={15}>{label}</T>
        {sub ? (
          <T size={12} color={colors.muted}>
            {sub}
          </T>
        ) : null}
      </View>
      {value ? <T size={15}>{value}</T> : null}
      {right}
    </View>
  );
}

/* ---------- People ---------- */

export function Avatar({ src, size = 40, ring }: { src: number; size?: number; ring?: string }) {
  return (
    <Image
      source={src}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: ring ? 2 : 0,
        borderColor: ring,
      }}
    />
  );
}

// Overlapping faces (group members)
export function AvatarStack({ srcs, size = 28, ring = '#FFFFFF' }: { srcs: number[]; size?: number; ring?: string }) {
  const { isRTL } = useLang();
  return (
    <View style={{ flexDirection: 'row' }}>
      {srcs.slice(0, 4).map((src, i) => (
        <View key={i} style={{ [isRTL ? 'marginRight' : 'marginLeft']: i === 0 ? 0 : -size / 3 }}>
          <Avatar src={src} size={size} ring={ring} />
        </View>
      ))}
    </View>
  );
}

export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
      <T w={500} size={17}>{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <T size={13} color={colors.muted}>{action}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------- Cards and money ---------- */

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

// Big amount with a small grey currency: "JD 46.60" / "46.60 د.أ"
export function BigMoney({
  fils,
  size = 44,
  color = colors.ink,
  center = false,
}: {
  fils: number;
  size?: number;
  color?: string;
  center?: boolean;
}) {
  const { lang } = useLang();
  const { num, cur } = moneyParts(fils, lang);
  const curEl = (
    <T w={500} size={Math.round(size * 0.42)} color={colors.muted} style={{ lineHeight: Math.round(size * 0.9) }}>
      {cur}
    </T>
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 4,
        direction: 'ltr',
        alignSelf: center ? 'center' : undefined,
        justifyContent: center ? 'center' : undefined,
      }}
    >
      {lang === 'en' ? curEl : null}
      <T w={600} size={size} color={color} style={{ lineHeight: Math.round(size * 1.15), letterSpacing: -0.5 }}>
        {num}
      </T>
      {lang === 'ar' ? curEl : null}
    </View>
  );
}

// Label on one side, value on the other
export function KV({ label, value, strong = false }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 }}>
      <T size={14} color={colors.muted}>{label}</T>
      {typeof value === 'string' ? <T size={14} w={strong ? 600 : 400}>{value}</T> : value}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 10 }} />;
}

/* ---------- Segmented control ---------- */

export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <View style={s.seg} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.key)}
            style={[s.segItem, on && s.segOn]}
          >
            <T w={on ? 600 : 400} size={14} color={on ? colors.ink : colors.muted} style={{ textAlign: 'center' }}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Split bar ---------- */

// One coloured part per person, and a legend with dots.
export function SplitBar({ parts }: { parts: { label: string; color: string; value: number }[] }) {
  const total = parts.reduce((a, p) => a + Math.max(p.value, 0), 0) || 1;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 4, height: 10 }}>
        {parts.map((p, i) => (
          <View
            key={i}
            style={{ flex: Math.max(p.value, 0) / total || 0.0001, backgroundColor: p.color, borderRadius: 5, minWidth: p.value > 0 ? 6 : 0 }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4 }}>
        {parts.map((p, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.color }} />
            <T size={13} color={colors.muted}>{p.label}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

export function Progress({ value, color = colors.accent }: { value: number; color?: string }) {
  return (
    <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.track, flexDirection: 'row', overflow: 'hidden' }}>
      <View style={{ width: `${Math.min(Math.max(value, 0), 1) * 100}%`, backgroundColor: color, borderRadius: 5 }} />
    </View>
  );
}

/* ---------- Small pills ---------- */

// Grey pill that holds an amount. Pass onChangeText to make it editable (orange ring while typing).
export function AmountPill({
  fils,
  text,
  onChangeText,
  muted = false,
  label,
}: {
  fils?: number;
  text?: string;
  onChangeText?: (t: string) => void;
  muted?: boolean;
  label?: string;
}) {
  const { lang } = useLang();
  const [focus, setFocus] = useState(false);
  const cur = lang === 'ar' ? 'د.أ' : 'JD';
  const shown = fils !== undefined ? moneyParts(fils, lang).num : text ?? '';
  return (
    <View style={[s.amountPill, focus && { borderColor: colors.accent, backgroundColor: '#FFFFFF' }]}>
      <T size={13} color={colors.muted}>{cur}</T>
      {onChangeText ? (
        <TextInput
          value={text}
          onChangeText={onChangeText}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor={colors.muted}
          accessibilityLabel={label}
          selectionColor={colors.accent}
          style={s.amountInput}
        />
      ) : (
        <T w={600} size={16} color={muted ? colors.muted : colors.ink}>{shown}</T>
      )}
    </View>
  );
}

export function Chip({ label, icon, color = colors.muted, bg = colors.surface }: { label: string; icon?: IconName; color?: string; bg?: string }) {
  return (
    <View style={[s.chip, { backgroundColor: bg }]}>
      {icon ? <Icon name={icon} size={12} color={color} stroke={2} /> : null}
      <T size={12} color={color}>{label}</T>
    </View>
  );
}

// Small round badge on a face (paid ✓ / waiting ◷)
export function FaceBadge({ src, size = 44, badge }: { src: number; size?: number; badge?: 'paid' | 'pending' | 'request' }) {
  const bg = badge === 'paid' ? colors.green : badge === 'pending' ? colors.pending : colors.accent;
  const icon: IconName = badge === 'paid' ? 'check' : badge === 'pending' ? 'clock' : 'file';
  const b = Math.round(size * 0.4);
  return (
    <View style={{ width: size, height: size }}>
      <Avatar src={src} size={size} ring="#FFFFFF" />
      {badge ? (
        <View style={[s.badge, { width: b, height: b, borderRadius: b / 2, backgroundColor: bg }]}>
          <Icon name={icon} size={Math.round(b * 0.55)} color="#FFFFFF" stroke={2.4} />
        </View>
      ) : null}
    </View>
  );
}

/* ---------- Toast (top) and menu ---------- */

export function TopToast({
  photo,
  title,
  sub,
  action,
  onAction,
}: {
  photo?: number;
  title: string;
  sub?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={s.toast} accessibilityLiveRegion="polite">
      {photo ? <Avatar src={photo} size={36} /> : null}
      <View style={{ flex: 1 }}>
        <T w={600} size={14}>{title}</T>
        {sub ? <T size={12} color={colors.muted}>{sub}</T> : null}
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <T w={600} size={14} color={colors.accent}>{action}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

export type MenuItem = { icon: IconName; label: string; danger?: boolean; onPress: () => void };

// Floating menu under the ⋯ button. Tap outside to close.
export function Menu({ items, onClose }: { items: MenuItem[]; onClose: () => void }) {
  const { isRTL } = useLang();
  return (
    <Pressable style={[StyleSheet.absoluteFill, { zIndex: 20 }]} onPress={onClose} accessibilityLabel="Close menu">
      <View style={[s.menu, isRTL ? { left: 20 } : { right: 20 }]}>
        {items.map((it, i) => (
          <View key={it.label}>
            {it.danger && i > 0 ? <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 4 }} /> : null}
            <Pressable
              accessibilityRole="menuitem"
              onPress={() => {
                onClose();
                it.onPress();
              }}
              style={({ pressed }) => [s.menuItem, pressed && { backgroundColor: colors.surface }]}
            >
              <Icon name={it.icon} size={18} color={it.danger ? colors.red : colors.ink} />
              <T size={15} color={it.danger ? colors.red : colors.ink}>{it.label}</T>
            </Pressable>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

export function Spacer() {
  return <View style={{ flex: 1 }} />;
}

export const s = StyleSheet.create({
  btn: {
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 8,
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 56,
  },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 16 },
  seg: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 999, padding: 4 },
  segItem: { flex: 1, height: 40, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: '#FFFFFF' },
  amountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surface,
    direction: 'ltr',
    minWidth: 92,
    justifyContent: 'flex-end',
  },
  amountInput: {
    fontFamily: fonts[600],
    fontSize: 16,
    color: colors.ink,
    width: 64,
    textAlign: 'right',
    padding: 0,
    outlineStyle: 'none' as any, // web only
  },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 26, paddingHorizontal: 10, borderRadius: 999 },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.glass,
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  menu: {
    position: 'absolute',
    top: 64,
    minWidth: 230,
    backgroundColor: colors.glass,
    borderRadius: 20,
    padding: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, height: 46, borderRadius: 14 },
});
