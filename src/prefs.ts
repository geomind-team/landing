import { useSyncExternalStore } from 'react';

/**
 * The visitor's page preferences: theme (system, light or dark) and motion (on or off).
 * They live on <html> as data-theme and data-motion, so CSS reads them directly, and in
 * localStorage, so they survive a reload. Storage may be unavailable; the page works without it.
 */
export type Theme = 'system' | 'light' | 'dark';
export type Motion = 'on' | 'off';

const listeners = new Set<() => void>();
const root = () => document.documentElement;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: keep the in-page value only */
  }
}

export function initPrefs() {
  const theme = read('gm-theme');
  if (theme === 'light' || theme === 'dark') root().dataset.theme = theme;
  if (read('gm-motion') === 'off') root().dataset.motion = 'off';
  window
    .matchMedia('(prefers-reduced-motion: reduce)')
    .addEventListener('change', () => listeners.forEach((l) => l()));
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', () => listeners.forEach((l) => l()));
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};
const emit = () => listeners.forEach((l) => l());

export const getTheme = (): Theme => (root().dataset.theme as Theme | undefined) ?? 'system';
export const getMotion = (): Motion => (root().dataset.motion === 'off' ? 'off' : 'on');

/** The theme that is actually shown, after the system setting is applied. */
export const shownTheme = (): 'light' | 'dark' => {
  const t = getTheme();
  if (t !== 'system') return t;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

type StartVT = (cb: () => void) => { ready: Promise<void> };

/** Switch the theme; where the browser can, a circle of the new theme grows from (x, y). */
export function setTheme(theme: Theme, x = window.innerWidth - 60, y = 30) {
  const apply = () => {
    if (theme === 'system') delete root().dataset.theme;
    else root().dataset.theme = theme;
    write('gm-theme', theme);
    emit();
  };
  const start = (document as Document & { startViewTransition?: StartVT }).startViewTransition;
  if (!start || getMotion() === 'off' || reducedBySystem()) return apply();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = start.call(document, apply);
  vt.ready
    .then(() =>
      root().animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: 650,
          easing: 'cubic-bezier(.65,0,.35,1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    .catch(() => {});
}

export function setMotion(motion: Motion) {
  if (motion === 'off') root().dataset.motion = 'off';
  else delete root().dataset.motion;
  write('gm-motion', motion);
  document.querySelectorAll('svg').forEach((s) => {
    if (motion === 'off') s.pauseAnimations?.();
  });
  emit();
}

const reducedBySystem = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'system');
}
export function useShownTheme(): 'light' | 'dark' {
  return useSyncExternalStore(subscribe, shownTheme, () => 'light');
}
export function useMotionPref(): Motion {
  return useSyncExternalStore(subscribe, getMotion, () => 'on');
}
/** True when the system asks for less motion or the visitor switched motion off here. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => reducedBySystem() || getMotion() === 'off',
    () => false,
  );
}
