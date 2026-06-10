import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { gamificationApi } from '@/services/gamification';
import { AchievementBadge } from '@/components/AchievementBadge';
import { PageHeader } from '@/components/PageHeader';

export function Achievements() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const [items, setItems] = useState([]);

  useEffect(() => {
    gamificationApi.achievements().then((r) => setItems(r.achievements));
  }, []);

  const unlocked = items.filter((a) => a.unlocked).length;

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <PageHeader title={t('achievements.title')} subtitle={`${unlocked} / ${items.length}`} />
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((a) => (
          <AchievementBadge key={a.code} achievement={a} lang={lang} />
        ))}
      </div>
    </div>
  );
}
