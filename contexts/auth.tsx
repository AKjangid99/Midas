// import { createContext, use, type PropsWithChildren } from 'react';

// import { useStorageState } from '@/hooks/use-storage-state';

// const SESSION_KEY = 'perps.session';

// type AuthContextValue = {
//   signIn: (email: string, password: string) => Promise<void>;
//   signOut: () => void;
//   /** The signed-in user's email, or null when signed out. */
//   session: string | null;
//   /** True while the persisted session is being read back from storage. */
//   isLoading: boolean;
// };

// const AuthContext = createContext<AuthContextValue>({
//   signIn: async () => {},
//   signOut: () => {},
//   session: null,
//   isLoading: false,
// });

// export function useAuth() {
//   const value = use(AuthContext);
//   if (!value) {
//     throw new Error('useAuth must be used within an <AuthProvider />');
//   }
//   return value;
// }

// export function AuthProvider({ children }: PropsWithChildren) {
//   const [[isLoading, session], setSession] = useStorageState(SESSION_KEY);

//   return (
//     <AuthContext
//       value={{
//         session,
//         isLoading,
//         signIn: async (email: string, password: string) => {
//           // TODO: replace with a real call to the auth API. Any non-empty
//           // password is accepted until that endpoint exists.
//           await new Promise((resolve) => setTimeout(resolve, 600));
//           if (!password) {
//             throw new Error('Incorrect email or password.');
//           }
//           setSession(email);
//         },
//         signOut: () => setSession(null),
//       }}>
//       {children}
//     </AuthContext>
//   );
// }
