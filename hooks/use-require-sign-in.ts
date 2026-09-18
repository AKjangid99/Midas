import { router } from 'expo-router';
import { useCallback } from 'react';

import { useAuth } from '@/contexts/auth';


export function useRequireSignIn() {
    const { session } = useAuth();

    return useCallback(
        (action: () => void) => {
            if (session) {
                action();
            } else {
                router.push('/login');
            }
        },
        [session]
    );
}
