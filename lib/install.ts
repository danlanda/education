'use client';
/* "הוסף למסך הבית": באנדרואיד/מחשב – חלון התקנה של הדפדפן; באייפון – הוראות קצרות */

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
declare global { interface Window { __bip?: BIP | null; __setManifest?: () => void } }

export const isStandalone = () => typeof window !== 'undefined' &&
  (window.matchMedia('(display-mode: standalone)').matches || !!(navigator as unknown as { standalone?: boolean }).standalone);

export function platform(): 'ios' | 'android' | 'other' {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'other';
}

export const canPrompt = () => typeof window !== 'undefined' && !!window.__bip;

export async function promptInstall(): Promise<boolean> {
  const e = window.__bip;
  if (!e) return false;
  await e.prompt();
  const r = await e.userChoice.catch(() => ({ outcome: 'dismissed' }));
  window.__bip = null;
  return r.outcome === 'accepted';
}

/** המכשיר הזה: של ההורה, או של ילד מסוים. קובע לאן האייקון במסך הבית נפתח */
export function deviceRole(): { role: 'kid' | 'admin' | ''; kid: string } {
  try { return { role: (localStorage.getItem('deviceRole') as 'kid' | 'admin') || '', kid: localStorage.getItem('kidMode') || '' }; } catch { return { role: '', kid: '' }; }
}
export function setDeviceRole(role: 'kid' | 'admin', kid?: string) {
  try { localStorage.setItem('deviceRole', role); if (kid) localStorage.setItem('kidMode', kid); } catch {}
  window.__setManifest?.();
}

/** 🎮 "מי משחק?": בכל כניסה חדשה (לשונית / פתיחה של האפליקציה) בוחרים קודם במסך ההורים מי משחק.
    הבחירה נשמרת רק לכניסה הזו (sessionStorage) – רענון באמצע המשחק לא מחזיר למסך הבחירה, כניסה חדשה כן. */
export const PLAYING_KEY = 'playingNow';
export function playingNow(): string { try { return sessionStorage.getItem(PLAYING_KEY) || ''; } catch { return ''; } }
export function startPlaying(id: string) {
  try { sessionStorage.setItem(PLAYING_KEY, id); localStorage.setItem('kidMode', id); sessionStorage.removeItem('adminUnlocked'); } catch {}
}
