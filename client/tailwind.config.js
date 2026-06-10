/**
 * MatemEasy — "Warm Editorial" design system.
 * Colours map to CSS variables (see src/styles/themes.css) so light / dark /
 * high-contrast switch via classes on <html> without changing markup.
 */
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          elevated: 'var(--bg-elevated)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
        },
        border: {
          DEFAULT: 'var(--border)',
          strong: 'var(--border-strong)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          soft: 'var(--accent-soft)',
          2: 'var(--accent-2)',
          fg: 'var(--accent-fg)',
        },
        success: { DEFAULT: 'var(--success)', soft: 'var(--success-soft)' },
        warning: { DEFAULT: 'var(--warning)', soft: 'var(--warning-soft)' },
        error: { DEFAULT: 'var(--error)', soft: 'var(--error-soft)' },
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Fraunces', 'Georgia', 'serif'],
        sans: ['"Manrope Variable"', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // Slightly larger, more confident editorial scale.
        xs: ['0.78rem', { lineHeight: '1.1rem' }],
        sm: ['0.9rem', { lineHeight: '1.35rem' }],
        base: ['1.02rem', { lineHeight: '1.65rem' }],
        lg: ['1.16rem', { lineHeight: '1.7rem' }],
        xl: ['1.35rem', { lineHeight: '1.8rem' }],
        '2xl': ['1.7rem', { lineHeight: '2.1rem' }],
        '3xl': ['2.1rem', { lineHeight: '2.4rem', letterSpacing: '-0.01em' }],
        '4xl': ['2.7rem', { lineHeight: '2.95rem', letterSpacing: '-0.02em' }],
        '5xl': ['3.5rem', { lineHeight: '3.6rem', letterSpacing: '-0.025em' }],
        '6xl': ['4.5rem', { lineHeight: '4.6rem', letterSpacing: '-0.03em' }],
      },
      spacing: {
        13: '3.25rem',
        15: '3.75rem',
        18: '4.5rem',
        88: '22rem',
        128: '32rem',
      },
      borderRadius: {
        sm: '8px', // badges, inputs
        DEFAULT: '14px', // chips
        md: '16px',
        lg: '22px', // buttons
        xl: '28px', // cards
        '2xl': '36px', // large containers
        '3xl': '44px',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        accent: 'var(--shadow-accent)',
      },
      backgroundImage: {
        mesh: 'var(--mesh)',
        'accent-gradient': 'linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        pop: {
          '0%': { transform: 'scale(0.8)' },
          '60%': { transform: 'scale(1.12)' },
          '100%': { transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        shake: 'shake 0.25s ease-in-out',
        pop: 'pop 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
