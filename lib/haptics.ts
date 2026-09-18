import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Web has no haptics engine, and a failed haptic should never surface as an error.
const supported = Platform.OS !== 'web';

/** Light tap, for buttons and toggles. */
export function tapFeedback() {
    if (supported) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
}

/** Selection tick, for tabs, chips and stepping through values. */
export function selectionFeedback() {
    if (supported) Haptics.selectionAsync().catch(() => { });
}


export function successFeedback() {
    if (supported) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => { });
}

export function errorFeedback() {
    if (supported) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => { });
}
