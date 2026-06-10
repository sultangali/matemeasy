import * as Icons from 'lucide-react';
import { cn } from '@/lib/utils';

const RARITY = {
  common: 'from-text-tertiary/20 to-text-tertiary/5 text-text-secondary',
  rare: 'from-accent/30 to-accent/5 text-accent',
  epic: 'from-warning/40 to-warning/10 text-warning',
};

/** 3D-ish achievement badge that tilts on hover. */
export function AchievementBadge({ achievement, lang = 'ru' }) {
  const Icon = Icons[achievement.icon] ?? Icons.Award;
  const locked = !achievement.unlocked;

  return (
    <div
      className={cn(
        'group relative flex flex-col items-center rounded-lg border border-border p-4 text-center transition-transform duration-200',
        locked ? 'opacity-50 grayscale' : 'hover:-translate-y-1 hover:rotate-1',
      )}
    >
      <div
        className={cn(
          'mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br shadow-md',
          RARITY[achievement.rarity] ?? RARITY.common,
        )}
      >
        <Icon size={28} strokeWidth={1.5} />
      </div>
      <p className="text-sm font-medium">{achievement.title?.[lang] || achievement.title?.kk}</p>
      <p className="mt-1 text-xs text-text-tertiary">{achievement.desc?.[lang] || achievement.desc?.kk}</p>
      {!locked && (
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-success" title="Unlocked" />
      )}
    </div>
  );
}
