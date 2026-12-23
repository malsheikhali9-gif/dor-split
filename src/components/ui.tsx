// Shared building blocks for every screen.
import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { colors, fonts, radius, space, Weight } from '../lib/theme';
import { useLang } from '../lib/i18n';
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
}: {
  title?: string;
  sub?: string;
  right?: ReactNode;
  dark?: boolean;
}) {
  const router = useRouter();
  const { lang } = useLang();
  return (
    <View style={s.top}>
      <IconButton
        name="back"
        dark={dark}
        label={lang === 'ar' ? 'رجوع' : 'Back'}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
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
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View>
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
});
