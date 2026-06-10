import { useTranslation } from 'react-i18next';
import { Moon, Sun, Languages } from 'lucide-react';
import { useTheme } from '@/stores/useTheme';
import { SUPPORTED_LOCALES } from '@/i18n';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const LOCALE_LABELS = { kk: 'ҚАЗ', ru: 'РУС', en: 'ENG' };

export function Header() {
  const { t, i18n } = useTranslation();
  const { theme, toggle } = useTheme();

  const cycleLocale = () => {
    const idx = SUPPORTED_LOCALES.indexOf(i18n.resolvedLanguage);
    const next = SUPPORTED_LOCALES[(idx + 1) % SUPPORTED_LOCALES.length];
    i18n.changeLanguage(next);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/70 bg-bg-primary/80 px-6 py-4 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        {/* Geometric mark — a triangle nested in a circle. */}
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--accent-2)" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="none" stroke="url(#logoGrad)" strokeWidth="2.5" />
          <path d="M16 8 L23 22 L9 22 Z" fill="url(#logoGrad)" />
        </svg>
        <span className="font-display text-xl font-semibold tracking-tight">{t('common.appName')}</span>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={cycleLocale} aria-label={t('common.language')}>
          <Languages size={16} />
          <span className={cn('font-mono text-xs')}>
            {LOCALE_LABELS[i18n.resolvedLanguage] ?? 'ҚАЗ'}
          </span>
        </Button>
        <Button variant="ghost" size="sm" onClick={toggle} aria-label={t('common.theme')}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
      </div>
    </header>
  );
}
