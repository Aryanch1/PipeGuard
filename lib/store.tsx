import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { LOCATION_LABEL, type HistoryEntry, type HomeInput, type SavedHome } from './types';

const HISTORY_KEY = 'pipeguard:history:v1';
const HOMES_KEY = 'pipeguard:homes:v1';
const HISTORY_LIMIT = 40;
const HOMES_LIMIT = 30;

/** Fresh selections every visit: a typical cold night to start from. */
export function defaultInput(): HomeInput {
  return {
    homeName: '', lowTempF: 18, hoursBelow: 8, location: 'exterior',
    insulation: 'some', heating: 'steady', occupancy: 'home', drip: 'none',
    shutoffKnown: false,
  };
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; savedHomes: SavedHome[];
  input: HomeInput; checked: string[];
  reuseNote: string | null; reuseTick: number;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  setInput: (patch: Partial<HomeInput>) => void; toggleChecked: (item: string) => void;
  resetCheck: () => void;
  saveHome: () => SavedHome; deleteHome: (id: string) => void; loadHome: (home: HomeInput, title: string) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], input?: HomeInput | null) => void;
  reuseHistory: (entry: HistoryEntry) => boolean;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [savedHomes, setSavedHomes] = useState<SavedHome[]>([]);
  // Check selections live in memory only: every visit starts fresh, history and saved homes persist.
  const [input, setInputState] = useState<HomeInput>(() => defaultInput());
  const [checked, setChecked] = useState<string[]>([]);
  const [reuseNote, setReuseNote] = useState<string | null>(null);
  const [reuseTick, setReuseTick] = useState(0);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, rRaw] = await Promise.all([AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(HOMES_KEY)]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    setSavedHomes(loadJson<SavedHome[]>(rRaw) ?? []);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HOMES_KEY, JSON.stringify(savedHomes)).catch(() => undefined); }, [savedHomes]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const setInput = useCallback((patch: Partial<HomeInput>) => {
    setInputState((prev) => ({ ...prev, ...patch }));
    if (patch.location) setChecked([]);
  }, []);
  const toggleChecked = useCallback((item: string) => {
    setChecked((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  }, []);
  const resetCheck = useCallback(() => { setInputState(defaultInput()); setChecked([]); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], snap: HomeInput | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail: snap ? JSON.stringify(snap) : null }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const saveHome = useCallback((): SavedHome => {
    const home: SavedHome = { ...input, homeName: input.homeName.trim() || LOCATION_LABEL[input.location] + ' pipes', id: uid('h'), savedAt: Date.now() };
    setSavedHomes((prev) => [home, ...prev].slice(0, HOMES_LIMIT));
    return home;
  }, [input]);
  const deleteHome = useCallback((id: string) => { setSavedHomes((prev) => prev.filter((h) => h.id !== id)); }, []);
  const loadHome = useCallback((home: HomeInput, title: string) => {
    setInputState({
      homeName: home.homeName, lowTempF: home.lowTempF, hoursBelow: home.hoursBelow,
      location: home.location, insulation: home.insulation, heating: home.heating,
      occupancy: home.occupancy, drip: home.drip, shutoffKnown: home.shutoffKnown,
    });
    setChecked([]);
    setReuseNote(title);
    setReuseTick((t) => t + 1);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const reuseHistory = useCallback((entry: HistoryEntry): boolean => {
    const snap = loadJson<HomeInput>(entry.detail);
    if (!snap) return false;
    loadHome(snap, entry.title);
    return true;
  }, [loadHome]);
  const value: AppState = useMemo(() => ({ history, savedHomes, input, checked, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleChecked, resetCheck, saveHome, deleteHome, loadHome, recordHistory, reuseHistory, clearHistory }), [history, savedHomes, input, checked, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleChecked, resetCheck, saveHome, deleteHome, loadHome, recordHistory, reuseHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
