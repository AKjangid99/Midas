import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import 'react-native-reanimated';

// import { AuthProvider, useAuth } from '@/contexts/auth';
import { useColorScheme } from '@/hooks/use-color-scheme';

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
  const colorScheme = useColorScheme();

  return (
    // <AuthProvider>
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* <RootNavigator /> */}
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} /> */}
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
    // </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
