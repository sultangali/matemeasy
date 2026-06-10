import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Search, LayoutDashboard, BookOpen, BarChart3, Trophy, Swords, Library } from 'lucide-react';
import { useAuth } from '@/stores/useAuth';
import { cn } from '@/lib/utils';

const COMMANDS = [
  { to: '/app', icon: LayoutDashboard, label: 'Dashboard / Басты бет', roles: ['student', 'teacher', 'parent', 'admin'] },
  { to: '/app/topics', icon: BookOpen, label: 'Темы / Тақырыптар', roles: ['student'] },
  { to: '/app/stats', icon: BarChart3, label: 'Статистика', roles: ['student'] },
  { to: '/app/leaderboard', icon: Trophy, label: 'Рейтинг / Leaderboard', roles: ['student'] },
  { to: '/app/battle', icon: Swords, label: 'Math Battle', roles: ['student'] },
  { to: '/app/achievements', icon: Trophy, label: 'Достижения', roles: ['student'] },
  { to: '/app/teacher/questions', icon: Library, label: 'Банк вопросов', roles: ['teacher', 'admin'] },
  { to: '/app/teacher/tests/new', icon: Library, label: 'Новый тест', roles: ['teacher', 'admin'] },
  { to: '/app/teacher/analytics', icon: BarChart3, label: 'Аналитика', roles: ['teacher', 'admin'] },
];

/** Linear/Vercel-style ⌘K command palette. */
export function CommandPalette() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const items = useMemo(() => {
    const role = user?.role ?? 'student';
    return COMMANDS.filter((c) => c.roles.includes(role)).filter((c) =>
      c.label.toLowerCase().includes(query.toLowerCase()),
    );
  }, [query, user]);

  const choose = (item) => {
    navigate(item.to);
    setOpen(false);
    setQuery('');
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-32 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      >
        <motion.div
          initial={{ scale: 0.96, y: -8 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-bg-elevated shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 border-b border-border px-4">
            <Search size={18} className="text-text-tertiary" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, items.length - 1));
                if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0));
                if (e.key === 'Enter' && items[active]) choose(items[active]);
              }}
              placeholder="Команда или страница…"
              className="h-12 flex-1 bg-transparent text-text-primary focus:outline-none"
            />
          </div>
          <ul className="max-h-80 overflow-y-auto p-2">
            {items.map((item, i) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <button
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm',
                      i === active ? 'bg-accent/10 text-accent' : 'text-text-secondary',
                    )}
                  >
                    <Icon size={16} />
                    {item.label}
                  </button>
                </li>
              );
            })}
            {!items.length && <li className="px-3 py-6 text-center text-sm text-text-tertiary">Ничего не найдено</li>}
          </ul>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
