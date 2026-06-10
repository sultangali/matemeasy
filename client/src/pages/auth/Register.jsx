import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthLayout } from './AuthLayout';
import { Field } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/stores/useAuth';
import { cn } from '@/lib/utils';

const ROLES = ['student', 'teacher', 'parent'];

export function Register() {
  const { t, i18n } = useTranslation();
  const registerUser = useAuth((s) => s.register);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'student',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await registerUser({ ...form, locale: i18n.resolvedLanguage });
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.details ? Object.values(err.details).flat().join(', ') : err.message);
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = { student: 'roleStudent', teacher: 'roleTeacher', parent: 'roleParent' };

  return (
    <AuthLayout title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('auth.firstName')} name="firstName" value={form.firstName} onChange={onChange} required />
          <Field label={t('auth.lastName')} name="lastName" value={form.lastName} onChange={onChange} required />
        </div>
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
          autoComplete="new-password"
          value={form.password}
          onChange={onChange}
          required
        />

        <div>
          <span className="mb-2 block text-sm text-text-secondary">{t('auth.role')}</span>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setForm((f) => ({ ...f, role: r }))}
                className={cn(
                  'rounded border px-2 py-2 text-sm transition-colors',
                  form.role === r
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border text-text-secondary hover:border-accent/40',
                )}
              >
                {t(`auth.${roleLabel[r]}`)}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-error">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {t('auth.signUp')}
        </Button>
      </form>

      <p className="mt-6 text-sm text-text-secondary">
        {t('auth.haveAccount')}{' '}
        <Link to="/auth/login" className="font-medium text-accent hover:underline">
          {t('auth.signIn')}
        </Link>
      </p>
    </AuthLayout>
  );
}
