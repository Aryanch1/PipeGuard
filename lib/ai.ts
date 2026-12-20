import { Platform } from 'react-native';
import { backendUrl } from './config';
import { demoAnswer, demoCoach } from './demoCoach';
import type { CoachKind, CoachResult, HomeInput } from './types';
/**
 * Live route: Python serverless backend POST /api/coach (Gemini
 * gemini-3.5-flash-lite server side). Web calls the same origin;
 * native uses EXPO_PUBLIC_API_URL when set. Any failure or a missing
 * key falls back to the labelled DEMO on-device engine.
 */
async function postCoach(body: Record<string, unknown>): Promise<{ message?: string; tips?: string[]; source?: string } | null> {
  const base = backendUrl || (Platform.OS === 'web' ? '' : null);
  if (base === null) return null;
  try {
    const res = await fetch(base + '/api/coach', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    return (await res.json()) as { message?: string; tips?: string[]; source?: string };
  } catch {
    return null;
  }
}
export async function coachMessage(kind: CoachKind, input: HomeInput, note: string): Promise<CoachResult> {
  const data = await postCoach({ kind, ...input, note });
  if (data?.message) {
    return { message: data.message, tips: data.tips ?? [], source: data.source === 'live' ? 'live' : 'demo' };
  }
  return demoCoach(kind, input, note);
}
export async function coachAnswer(question: string, input: HomeInput): Promise<{ text: string; source: 'live' | 'demo' }> {
  const data = await postCoach({ kind: 'plan', ...input, note: question });
  if (data?.message && data.source === 'live') return { text: data.message, source: 'live' };
  return { text: demoAnswer(question, input), source: 'demo' };
}
