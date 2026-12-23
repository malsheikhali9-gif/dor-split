// Bottom navigation: black pill, active tab is a white pill with its label.
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../../components/Icon';
import { T } from '../../components/ui';
import { useLang } from '../../lib/i18n';
import { colors } from '../../lib/theme';

const tabs: { name: string; icon: IconName; label: 'home' | 'groups' | 'activity' | 'profile' }[] = [
  { name: 'home', icon: 'home', label: 'home' },
  { name: 'groups', icon: 'users', label: 'groups' },
  { name: 'activity', icon: 'chart', label: 'activity' },
  { name: 'profile', icon: 'user', label: 'profile' },
];

function TabBar({ state, navigation }: { state: { index: number; routes: { name: string; key: string }[] }; navigation: any }) {
  const { t, isRTL } = useLang();
  const insets = useSafeAreaInsets();
  return (
    <View style={[st.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={[st.bar, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {state.routes.map((route, i) => {
          const tab = tabs.find((x) => x.name === route.name);
          if (!tab) return null;
          const active = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t[tab.label]}
              onPress={() => navigation.navigate(route.name)}
              style={[st.item, active ? st.active : st.idle]}
            >
              <Icon name={tab.icon} size={20} color={active ? colors.ink : '#FFFFFF'} />
              {active ? (
                <T w={500} size={14}>
                  {t[tab.label]}
                </T>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(p) => <TabBar {...(p as any)} />}>
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

const st = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.ink,
    borderRadius: 999,
    padding: 6,
  },
  item: { height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  active: { backgroundColor: '#FFFFFF', paddingHorizontal: 18 },
  idle: { width: 48, backgroundColor: colors.darkCircle },
});
