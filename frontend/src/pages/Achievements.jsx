import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Medal from '../components/Medal';
import Trail from '../components/Trail';
import { useTitle } from '../hooks';

export default function Achievements() {
  const { t } = useTranslation();
  const { user, progress } = useAuth();
  useTitle(t('achievements.title'));
  return (
    <>
      <h1 className="mb-6">{t('achievements.title')}</h1>
      <Trail {...progress} initial={user.username[0].toUpperCase()} />
      <h2 className="mt-8 mb-4 text-xl">{t('achievements.badges')}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {progress.badges.map(b => (
          <li key={b.id} className="card flex flex-col items-center text-center">
            <Medal id={b.id} earned={b.earned} />
            <h3 className="mt-3 font-semibold">{t(`achievements.names.${b.id}`)}</h3>
            <p className="mb-4 text-sm text-soft">{t(`achievements.texts.${b.id}`)}</p>
            <div className="mt-auto w-full">
              <div className="h-2.5 overflow-hidden rounded-full bg-paper"><div className={`h-full rounded-full ${b.earned ? 'bg-leaf-dark' : 'bg-primary'}`} style={{ width: `${(b.value / b.goal) * 100}%` }} /></div>
              <p className="mt-2 text-sm font-medium">{b.earned ? t('achievements.earned') : `${b.value} / ${b.goal}`}</p>
            </div>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 mb-4 text-xl">{t('achievements.earn')}</h2>
      <dl className="card grid gap-4 sm:grid-cols-3">
        {[['workout', 20], ['meal', 10], ['week', 50]].map(([key, xp]) => <div key={key} className="flex items-baseline justify-between gap-3 sm:block"><dt className="text-soft">{t(`achievements.${key}`)}</dt><dd className="number text-2xl text-primary">+{xp} XP</dd></div>)}
      </dl>
    </>
  );
}
