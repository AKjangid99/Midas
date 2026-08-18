// import { useState } from 'react';
// import {
//   ActivityIndicator,
//   KeyboardAvoidingView,
//   Platform,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   View,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// import { useAuth } from '@/contexts/auth';
// import { Colors } from '@/constants/theme';
// import { useColorScheme } from '@/hooks/use-color-scheme';

// const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// export default function LoginScreen() {
//   const colorScheme = useColorScheme() ?? 'light';
//   const theme = Colors[colorScheme];
//   const { signIn } = useAuth();

//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   async function handleSubmit() {
//     const nextErrors: typeof errors = {};
//     if (!EMAIL_PATTERN.test(email.trim())) {
//       nextErrors.email = 'Enter a valid email address.';
//     }
//     if (password.length < 8) {
//       nextErrors.password = 'Password must be at least 8 characters.';
//     }
//     setErrors(nextErrors);
//     if (Object.keys(nextErrors).length > 0) {
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       await signIn(email.trim(), password);
//       // No navigation here: the root layout's guard swaps to the tabs once
//       // the session is set.
//     } catch (e) {
//       setErrors({ form: e instanceof Error ? e.message : 'Something went wrong. Try again.' });
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   return (
//     <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
//       <KeyboardAvoidingView
//         style={styles.flex}
//         behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//         <ScrollView
//           contentContainerStyle={styles.scrollContent}
//           keyboardShouldPersistTaps="handled">
//           <View style={styles.header}>
//             <Text style={[styles.brand, { color: theme.text }]}>PERPS</Text>
//             <Text style={[styles.subtitle, { color: theme.icon }]}>Sign in to continue</Text>
//           </View>

//           <View style={styles.field}>
//             <Text style={[styles.label, { color: theme.text }]}>Email</Text>
//             <TextInput
//               value={email}
//               onChangeText={(value) => {
//                 setEmail(value);
//                 setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
//               }}
//               placeholder="you@example.com"
//               placeholderTextColor={theme.icon}
//               autoCapitalize="none"
//               autoComplete="email"
//               autoCorrect={false}
//               keyboardType="email-address"
//               inputMode="email"
//               textContentType="emailAddress"
//               editable={!isSubmitting}
//               style={[
//                 styles.input,
//                 { color: theme.text, borderColor: errors.email ? '#e5484d' : theme.icon },
//               ]}
//             />
//             {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
//           </View>

//           <View style={styles.field}>
//             <Text style={[styles.label, { color: theme.text }]}>Password</Text>
//             <View
//               style={[
//                 styles.input,
//                 styles.passwordRow,
//                 { borderColor: errors.password ? '#e5484d' : theme.icon },
//               ]}>
//               <TextInput
//                 value={password}
//                 onChangeText={(value) => {
//                   setPassword(value);
//                   setErrors((prev) => ({ ...prev, password: undefined, form: undefined }));
//                 }}
//                 placeholder="••••••••"
//                 placeholderTextColor={theme.icon}
//                 autoCapitalize="none"
//                 autoComplete="current-password"
//                 secureTextEntry={!showPassword}
//                 textContentType="password"
//                 editable={!isSubmitting}
//                 onSubmitEditing={handleSubmit}
//                 returnKeyType="go"
//                 style={[styles.flex, styles.passwordInput, { color: theme.text }]}
//               />
//               <Pressable
//                 onPress={() => setShowPassword((prev) => !prev)}
//                 hitSlop={8}
//                 accessibilityRole="button"
//                 accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
//                 <Text style={[styles.toggleText, { color: theme.tint }]}>
//                   {showPassword ? 'Hide' : 'Show'}
//                 </Text>
//               </Pressable>
//             </View>
//             {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
//           </View>

//           {errors.form ? <Text style={[styles.errorText, styles.formError]}>{errors.form}</Text> : null}

//           <Pressable
//             onPress={handleSubmit}
//             disabled={isSubmitting}
//             accessibilityRole="button"
//             style={({ pressed }) => [
//               styles.button,
//               { backgroundColor: theme.tint, opacity: isSubmitting || pressed ? 0.7 : 1 },
//             ]}>
//             {isSubmitting ? (
//               <ActivityIndicator color={theme.background} />
//             ) : (
//               <Text style={[styles.buttonText, { color: theme.background }]}>Sign in</Text>
//             )}
//           </Pressable>

//           <Pressable
//             onPress={() => setErrors({ form: 'Password reset is not available yet.' })}
//             hitSlop={8}
//             accessibilityRole="button"
//             style={styles.forgot}>
//             <Text style={[styles.forgotText, { color: theme.tint }]}>Forgot password?</Text>
//           </Pressable>
//         </ScrollView>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//   },
//   flex: {
//     flex: 1,
//   },
//   scrollContent: {
//     flexGrow: 1,
//     justifyContent: 'center',
//     padding: 24,
//     gap: 16,
//     maxWidth: 420,
//     width: '100%',
//     alignSelf: 'center',
//   },
//   header: {
//     marginBottom: 16,
//     gap: 6,
//   },
//   brand: {
//     fontSize: 34,
//     fontWeight: '800',
//     letterSpacing: 2,
//   },
//   subtitle: {
//     fontSize: 16,
//   },
//   field: {
//     gap: 6,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   input: {
//     borderWidth: StyleSheet.hairlineWidth * 2,
//     borderRadius: 10,
//     paddingHorizontal: 14,
//     height: 48,
//     fontSize: 16,
//   },
//   passwordRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   passwordInput: {
//     height: '100%',
//     fontSize: 16,
//   },
//   toggleText: {
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   errorText: {
//     color: '#e5484d',
//     fontSize: 13,
//   },
//   formError: {
//     textAlign: 'center',
//   },
//   button: {
//     height: 50,
//     borderRadius: 10,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginTop: 8,
//   },
//   buttonText: {
//     fontSize: 16,
//     fontWeight: '700',
//   },
//   forgot: {
//     alignSelf: 'center',
//     paddingVertical: 8,
//   },
//   forgotText: {
//     fontSize: 14,
//     fontWeight: '600',
//   },
// });

// Placeholder so expo-router has the default export every route file requires.
// Replace with the real screen when auth is wired up.
import { Text, View } from 'react-native';

export default function LoginScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
      <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>Login</Text>
    </View>
  );
}
