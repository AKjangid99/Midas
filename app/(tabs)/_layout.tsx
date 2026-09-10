import { Tabs } from 'expo-router';
import React from 'react';

import TabBar from '@/components/tabBar';
import { MarketsProvider } from '@/contexts/markets';
import { PortfolioProvider } from '@/contexts/portfolio';
import { Colors } from '@/theme/theme';

export const unstable_settings = {
  anchor: 'index',
};

export default function TabLayout() {
  return (
    <MarketsProvider>
      <PortfolioProvider>
        <Tabs
          tabBar={(props) => <TabBar {...props} />}
          screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: Colors.background },
          }}>
          {/* Icons live in components/tabBar.tsx, keyed by route name. */}
          <Tabs.Screen name="index" options={{ title: 'Markets' }} />
          <Tabs.Screen name="trade" options={{ title: 'Trade' }} />
          <Tabs.Screen name="positions" options={{ title: 'Portfolio' }} />
          <Tabs.Screen name="account" options={{ title: 'Account' }} />
        </Tabs>
      </PortfolioProvider>
    </MarketsProvider>
  );
}
