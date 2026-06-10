import { create } from 'zustand';

const STORAGE_KEY = 'matemeasy-theme';
const MODES = ['light', 'dark', 'contrast']; // cycle order

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem(STORAGE_KEY);
  if (MODES.includes(stored)) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark' || theme === 'contrast');
  root.classList.toggle('contrast', theme === 'contrast');
  localStorage.setItem(STORAGE_KEY, theme);
}

export const useTheme = create((set, get) => ({
  theme: getInitialTheme(),
  // Cycle light → dark → high-contrast.
  toggle: () => {
    const idx = MODES.indexOf(get().theme);
    const next = MODES[(idx + 1) % MODES.length];
    applyTheme(next);
    set({ theme: next });
  },
  setTheme: (theme) => {
    applyTheme(theme);
    set({ theme });
  },
}));
