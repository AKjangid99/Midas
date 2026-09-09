// Physical devices and Android emulators can't reach the host's `localhost`:
// set EXPO_PUBLIC_API_URL / EXPO_PUBLIC_WS_URL to the LAN IP (or 10.0.2.2 on
// the Android emulator).
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
export const WS_URL = process.env.EXPO_PUBLIC_WS_URL ?? 'ws://localhost:8080';
