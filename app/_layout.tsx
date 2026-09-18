import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  useFonts,
} from '@expo-google-fonts/geist';
import { GeistMono_400Regular, GeistMono_500Medium } from '@expo-google-fonts/geist-mono';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Appearance, Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import ToastHost from '@/components/ui/toast';
import { AuthProvider, useAuth } from '@/contexts/auth';
import { ToastProvider } from '@/contexts/toast';
import { Colors } from '@/theme/theme';

if (Platform.OS !== 'web') {
  Appearance.setColorScheme('dark');
}


const NavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.background,
    card: Colors.background,
    border: Colors.border,
    text: Colors.textPrimary,
    primary: Colors.accent,
  },
};

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootNavigator() {
  const { session, isLoading } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    GeistMono_400Regular,
    GeistMono_500Medium,
  });

  // A font that fails to load falls back to the system face rather than
  // blocking the app.
  if (isLoading || (!fontsLoaded && !fontError)) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.textSecondary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: Colors.background } }}>
      {/* Guests can browse everything; trading and account screens ask them to sign in. */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      {/* Once signed in, the guard removes this and the user lands back where they were. */}
      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" options={{ headerShown: false, presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ToastProvider>
        <GestureHandlerRootView style={styles.root}>
          <ThemeProvider value={NavTheme}>
            <RootNavigator />
            <ToastHost />
            <StatusBar style="light" />
          </ThemeProvider>
        </GestureHandlerRootView>
      </ToastProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
});
