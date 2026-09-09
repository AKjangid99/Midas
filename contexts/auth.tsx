import { createContext, use, useCallback, useLayoutEffect, useMemo, type PropsWithChildren } from 'react';

import { useStorageState } from '@/hooks/use-storage-state';
import * as api from '@/lib/api';
import type { Session } from '@/lib/api';

const SESSION_KEY = 'perps.session';

type AuthContextValue = {
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  /** null when signed out. */
  session: Session | null;
  /** True while the persisted session is being read back from storage. */
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth must be used within an <AuthProvider />');
  return value;
}

function parseSession(raw: string | null): Session | null {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    return parsed?.token ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [[isLoading, raw], setRaw] = useStorageState(SESSION_KEY);

  const session = useMemo(() => parseSession(raw), [raw]);

  const signOut = useCallback(() => setRaw(null), [setRaw]);

  // Layout effects run before any child's useEffect, so the token is in place
  // before the screens behind the auth guard make their first request.
  useLayoutEffect(() => {
    api.setToken(session?.token ?? null);
    api.setUnauthorizedHandler(signOut);
  }, [session, signOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isLoading,
      signOut,
      signIn: async (username, password) => {
        setRaw(JSON.stringify(await api.signIn(username, password)));
      },
      signUp: async (username, password) => {
        setRaw(JSON.stringify(await api.signUp(username, password)));
      },
    }),
    [session, isLoading, signOut, setRaw]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
