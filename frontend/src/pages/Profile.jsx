import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { deleteAccount, updatePassword, updateUsername } from '../api';
import { useAuth } from '../context/AuthContext';
import { Field, LanguageSwitcher } from '../components/small';
import { useErrorText, useFormat, useTitle } from '../hooks';

const NO_PASSWORDS = { currentPassword: '', newPassword: '', again: '' };

export default function Profile() {
  const { t } = useTranslation();
  const { user, progress, setUser, logout } = useAuth();
  const format = useFormat();
  const errorText = useErrorText();
  const [username, setUsername] = useState(user.username);
  const [passwords, setPasswords] = useState(NO_PASSWORDS);
  const [last, setLast] = useState('');
  useTitle(t('profile.title'));

  const attempt = action => async e => {
    e.preventDefault();
    try { await action(); } catch (error) { toast.error(errorText(error)); }
  };
  const rename = attempt(async () => {
    const { user: changed } = await updateUsername(username);
    setUser(changed);
    setUsername(changed.username);
    toast.success(t('profile.usernameSaved'));
  });
  const changePassword = attempt(async () => {
    const { currentPassword, newPassword, again } = passwords;
    if (newPassword !== again) return toast.error(t('profile.mismatch'));
    localStorage.setItem('token', (await updatePassword({ currentPassword, newPassword })).token);
    setPasswords(NO_PASSWORDS);
    toast.success(t('profile.passwordSaved'));
  });
  const erase = attempt(async () => {
    await deleteAccount(last);
    toast.success(t('profile.removed'));
    logout();
  });
  const set = key => e => setPasswords(old => ({ ...old, [key]: e.target.value }));

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div><h1>{user.username}</h1><p className="text-soft">{user.email}</p></div>
        <div className="flex flex-wrap items-center gap-3"><LanguageSwitcher /><button type="button" className="btn-line" onClick={logout}>{t('profile.logout')}</button></div>
      </div>
      <dl className="card mb-6 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {['workouts', 'minutes', 'burned', 'meals'].map(key => <div key={key} className="flex flex-col-reverse"><dt className="text-sm text-soft">{t(`profile.${key}`)}</dt><dd className="number text-3xl">{format.number(progress[key])}</dd></div>)}
      </dl>
      <div className="grid items-start gap-6 md:grid-cols-2 md:grid-rows-[auto_1fr]">
        <form onSubmit={rename} className="card grid gap-4">
          <h2>{t('profile.username')}</h2>
          <Field label={t('auth.username')} autoComplete="username" required minLength={3} maxLength={30} value={username} onChange={e => setUsername(e.target.value)} />
          <button type="submit" className="btn-main" disabled={username.trim() === user.username}>{t('common.save')}</button>
        </form>
        <form onSubmit={changePassword} className="card grid gap-4 md:row-span-2">
          <h2>{t('profile.password')}</h2>
          <Field label={t('profile.current')} type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={set('currentPassword')} />
          <Field label={t('profile.next')} help={t('auth.passwordHelp')} type="password" autoComplete="new-password" required minLength={8} value={passwords.newPassword} onChange={set('newPassword')} />
          <Field label={t('profile.confirm')} type="password" autoComplete="new-password" required value={passwords.again} onChange={set('again')} />
          <button type="submit" className="btn-main">{t('common.save')}</button>
        </form>
        <details className="card">
          <summary className="font-heading font-semibold text-red-700">{t('profile.remove')}</summary>
          <form onSubmit={erase} className="mt-4 grid gap-4">
            <p>{t('profile.removeText')}</p>
            <Field label={t('auth.password')} type="password" autoComplete="current-password" required value={last} onChange={e => setLast(e.target.value)} />
            <button type="submit" className="btn bg-red-700 text-white hover:bg-red-800">{t('profile.removeBtn')}</button>
          </form>
        </details>
      </div>
    </>
  );
}
