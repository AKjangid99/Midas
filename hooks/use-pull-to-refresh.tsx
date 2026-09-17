import { useCallback, useRef, useState } from 'react';
import { Platform, RefreshControl } from 'react-native';

import { Colors } from '@/theme/theme';

const NATIVE_SPINNER_COLOR = Platform.OS === 'ios' ? 'transparent' : Colors.accent;

export function usePullToRefresh(refresh: () => Promise<void>) {
    const [refreshing, setRefreshing] = useState(false);
    const inFlight = useRef(false);

    const onRefresh = useCallback(async () => {
        if (inFlight.current) return;

        inFlight.current = true;
        setRefreshing(true);

        try {
            await refresh();
        } finally {
            inFlight.current = false;
            setRefreshing(false);
        }
    }, [refresh]);

    const refreshControl = (
        <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={NATIVE_SPINNER_COLOR}
            colors={[Colors.accent]}
            progressBackgroundColor={Colors.surfaceElevated}
        />
    );

    return { refreshControl, refreshing };
}
