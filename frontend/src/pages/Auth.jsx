import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { login, register } from '../api';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Navbar';
import { Field, LanguageSwitcher } from '../components/small';
import { useErrorText, useTitle } from '../hooks';

export default function Auth({ creating = false }) {
  const { t } = useTranslation();
  const { enter } = useAuth();
  const navigate = useNavigate();
  const errorText = useErrorText();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const title = t(creating ? 'auth.register' : 'auth.login');
  useTitle(title);

  const set = key => e => setForm(old => ({ ...old, [key]: e.target.value }));
  const submit = async e => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const { username, email, password } = form;
      const account = await (creating ? register({ username, email, password }) : login({ email, password }));
      toast.success(t('auth.welcome', { name: account.user.username }));
      enter(account);
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorText(err));
      setSending(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-6 p-4">
      <div className="flex items-center justify-between"><Logo /><LanguageSwitcher /></div>
      <form onSubmit={submit} className="card grid gap-4">
        <h1 className="text-2xl">{title}</h1>
        {creating && <Field label={t('auth.username')} autoComplete="username" required minLength={3} maxLength={30} value={form.username} onChange={set('username')} />}
        <Field label={t('auth.email')} type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        <Field label={t('auth.password')} help={creating ? t('auth.passwordHelp') : undefined} type="password" autoComplete={creating ? 'new-password' : 'current-password'} required minLength={creating ? 8 : undefined} value={form.password} onChange={set('password')} />
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
        <button type="submit" className="btn-main" disabled={sending}>{t(creating ? 'auth.registerBtn' : 'auth.loginBtn')}</button>
      </form>
      <p className="text-center text-soft">
        {t(creating ? 'auth.hasAccount' : 'auth.noAccount')} <Link className="link" to={creating ? '/login' : '/register'}>{t(creating ? 'auth.loginBtn' : 'auth.registerBtn')}</Link>
        <br /><Link className="link mt-2 inline-block" to="/">{t('auth.home')}</Link>
      </p>
    </main>
  );
}
