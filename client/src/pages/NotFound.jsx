import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MathRenderer } from '@/components/math/MathRenderer';
import { Button } from '@/components/ui/Button';

/** 404 with mathematical humour (plan §2.8.5). */
export function NotFound() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <div className="dot-grid mesh-bg flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="font-display text-5xl">
        <MathRenderer>{'$\\lim\\limits_{x \\to 404} \\text{Page} = \\varnothing$'}</MathRenderer>
      </div>
      <p className="mt-6 text-text-secondary">{t('notFound')}</p>
      <Button className="mt-8" onClick={() => navigate('/')}>
        {t('toHome')}
      </Button>
    </div>
  );
}
