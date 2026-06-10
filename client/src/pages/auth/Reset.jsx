import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthLayout } from './AuthLayout';
import { Field } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { api } from '@/services/api';

export function Reset() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const token = params.get('token');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/auth/reset-password', { token, password });
      navigate('/auth/login', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout title={t('auth.resetTitle')} subtitle={t('auth.resetSubtitle')}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field
          label={t('auth.newPassword')}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-sm text-error">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={!token}>
          {t('auth.resetTitle')}
        </Button>
      </form>
      <p className="mt-6 text-sm text-text-secondary">
        <Link to="/auth/login" className="font-medium text-accent hover:underline">
          {t('auth.signIn')}
        </Link>
      </p>
    </AuthLayout>
  );
}
