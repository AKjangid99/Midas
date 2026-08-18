import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import 'react-native-reanimated';

// import { AuthProvider, useAuth } from '@/contexts/auth';
import { Colors } from '@/theme/theme';

// The trading palette is dark-only, so pin the navigation chrome to dark too.
// Otherwise the white nav background shows through behind white text.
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

// function RootNavigator() {
//   const { session, isLoading } = useAuth();

//   // Avoid flashing the login screen while the stored session is read back.
//   if (isLoading) {
//     return (
//       <View style={styles.loading}>
//         <ActivityIndicator />
//       </View>
//     );
//   }

//   return (
//     <Stack>
//       <Stack.Protected guard={!!session}>
//         <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
//       </Stack.Protected>

//       <Stack.Protected guard={!session}>
//         <Stack.Screen name="login" options={{ headerShown: false }} />
//       </Stack.Protected>
//     </Stack>
//   );
// }

export default function RootLayout() {
  return (
    // <AuthProvider>
    <ThemeProvider value={NavTheme}>
      {/* <RootNavigator /> */}
      <Stack screenOptions={{ contentStyle: { backgroundColor: Colors.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} /> */}
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
    // </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
