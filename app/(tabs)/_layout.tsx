import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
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
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: Colors.textPrimary,
            tabBarInactiveTintColor: Colors.textSecondary,
            tabBarButton: HapticTab,
            tabBarStyle: {
              backgroundColor: Colors.background,
              borderTopColor: Colors.border,
            },
            sceneStyle: { backgroundColor: Colors.background },
          }}>
          <Tabs.Screen
            name="index"
            options={{
              title: 'Markets',
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="show-chart" size={size} color={color} />
              ),
            }}
          />

          <Tabs.Screen
            name="trade"
            options={{
              title: 'Trade',
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="swap-horiz" size={size} color={color} />
              ),
            }}
          />

          <Tabs.Screen
            name="positions"
            options={{
              title: 'Positions',
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="list-alt" size={size} color={color} />
              ),
            }}
          />

          <Tabs.Screen
            name="account"
            options={{
              title: 'Account',
              tabBarIcon: ({ color, size }) => (
                <MaterialIcons name="person-outline" size={size} color={color} />
              ),
            }}
          />
        </Tabs>
      </PortfolioProvider>
    </MarketsProvider>
  );
}
