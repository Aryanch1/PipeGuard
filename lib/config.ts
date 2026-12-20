import Constants from 'expo-constants';
/**
 * PipeGuard runtime config. The Python serverless backend (api/coach.py
 * and api/health.py on Vercel) calls Gemini server side with the
 * GEMINI_API_KEY environment variable. On web the app calls the
 * same-origin /api/coach; native builds can set EXPO_PUBLIC_API_URL to
 * the deployed origin. Without a key or a reachable endpoint the app
 * uses its on-device demo coach and labels the result DEMO. The Gemini
 * key lives server-side only, never in app code.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const appName: string = Constants.expoConfig?.name ?? 'PipeGuard';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
