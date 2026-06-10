import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthLayout } from './AuthLayout';
import { Field } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { api } from '@/services/api';

export function Forgot() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    await api.post('/auth/forgot-password', { email });
    setSent(true);
  };

  return (
    <AuthLayout title={t('auth.resetTitle')} subtitle={t('auth.loginSubtitle')}>
      {sent ? (
        <p className="rounded-lg border border-success/20 bg-success/10 p-4 text-sm text-success">
          {t('auth.resetSent')}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field
            label={t('auth.email')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" size="lg" className="w-full">
            {t('auth.sendReset')}
          </Button>
        </form>
      )}
      <p className="mt-6 text-sm text-text-secondary">
        <Link to="/auth/login" className="font-medium text-accent hover:underline">
          {t('auth.signIn')}
        </Link>
      </p>
    </AuthLayout>
  );
}
