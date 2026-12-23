import { PilotProvider } from '@/components/pilot/store';
import type { ColorValue } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { colors } from '@/constants/theme';
import { isPilot } from '@/lib/pilot/mode';

export const unstable_settings = { initialRouteName: 'ask-uncovr' };

function tab(title: string, name: ComponentProps<typeof Ionicons>['name']) {
  return {
    title,
    tabBarIcon: ({ color, size }: { color: ColorValue; size: number }) => (
      <Ionicons name={name} color={typeof color === 'string' ? color : colors.gold} size={size} />
    ),
  };
}

export default function MainLayout() {
  return isPilot ? (
    <PilotProvider>
      <MainTabs />
    </PilotProvider>
  ) : (
    <MainTabs />
  );
}

function MainTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.warmOffWhite,
        tabBarStyle: {
          backgroundColor: colors.secondaryBlack,
          borderTopColor: colors.secondaryBlack,
        },
      }}
    >
      <Tabs.Screen name="ask-uncovr" options={tab('Ask UNCOVR', 'sparkles-outline')} />
      <Tabs.Screen name="benefits-wallet" options={tab('Benefits', 'shield-checkmark-outline')} />
      <Tabs.Screen name="my-cards" options={tab('My Wallet', 'wallet-outline')} />
      <Tabs.Screen name="history" options={isPilot ? tab('History', 'time-outline') : { href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}
