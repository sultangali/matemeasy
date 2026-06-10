import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthLayout } from './AuthLayout';
import { Field } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/stores/useAuth';

export function Login() {
  const { t } = useTranslation();
  const login = useAuth((s) => s.login);
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(form);
      navigate(location.state?.from ?? '/app', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field
          label={t('auth.email')}
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={onChange}
          required
        />
        <Field
          label={t('auth.password')}
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={onChange}
          required
        />
        {error && <p className="text-sm text-error">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {t('auth.signIn')}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm text-text-secondary">
        <Link to="/auth/forgot" className="hover:text-accent">
          {t('auth.forgotPassword')}
        </Link>
        <span>
          {t('auth.noAccount')}{' '}
          <Link to="/auth/register" className="font-medium text-accent hover:underline">
            {t('auth.signUp')}
          </Link>
        </span>
      </div>
    </AuthLayout>
  );
}
