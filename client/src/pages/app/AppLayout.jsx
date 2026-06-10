import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Trophy,
  Swords,
  Library,
  PlusSquare,
  Users,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/stores/useAuth';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

// Nav items gated by role.
const NAV = {
  common: [{ to: '/app', icon: LayoutDashboard, key: 'dashboard', end: true }],
  student: [
    { to: '/app/topics', icon: BookOpen, key: 'topics' },
    { to: '/app/stats', icon: BarChart3, key: 'stats' },
    { to: '/app/leaderboard', icon: Trophy, key: 'leaderboard' },
    { to: '/app/battle', icon: Swords, key: 'battle' },
  ],
  teacher: [
    { to: '/app/teacher/questions', icon: Library, key: 'questions' },
    { to: '/app/teacher/tests/new', icon: PlusSquare, key: 'newTest' },
    { to: '/app/teacher/classes', icon: Users, key: 'classes' },
    { to: '/app/teacher/analytics', icon: BarChart3, key: 'analytics' },
  ],
  admin: [{ to: '/app/admin', icon: Users, key: 'admin' }],
};

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="navLogo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-2)" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="14.5" fill="none" stroke="url(#navLogo)" strokeWidth="2.5" />
        <path d="M16 8 L23 22 L9 22 Z" fill="url(#navLogo)" />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">MatemEasy</span>
    </div>
  );
}

export function AppLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);

  const items = [...NAV.common, ...(NAV[user?.role] ?? [])];

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  const navContent = (
    <>
      <nav className="flex-1 space-y-1">
        {items.map(({ to, icon: Icon, key, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setDrawer(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-accent-soft text-accent shadow-sm'
                  : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
              )
            }
          >
            <Icon size={18} strokeWidth={1.5} />
            {t(`nav.${key}`)}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 border-t border-border pt-4">
        <div className="mb-2 px-3 text-sm">
          <p className="font-medium text-text-primary">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="font-mono text-xs text-text-tertiary">
            Lv.{user?.level} · {user?.xp} XP
          </p>
        </div>
        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={onLogout}>
          <LogOut size={16} />
          {t('nav.logout')}
        </Button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden w-72 flex-col border-r border-border bg-bg-secondary/60 p-5 md:flex">
        <div className="mb-9 px-2">
          <Logo />
        </div>
        {navContent}
      </aside>

      {/* Mobile drawer + overlay */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-bg-secondary p-5 md:hidden"
            >
              <div className="mb-9 flex items-center justify-between px-2">
                <Logo />
                <button onClick={() => setDrawer(false)} className="text-text-tertiary">
                  <X size={22} />
                </button>
              </div>
              {navContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-bg-primary/80 px-4 py-3 backdrop-blur-md md:hidden">
          <button onClick={() => setDrawer(true)} aria-label="Menu" className="text-text-primary">
            <Menu size={24} />
          </button>
          <Logo />
          <span className="w-6" />
        </header>

        <main id="main" className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
