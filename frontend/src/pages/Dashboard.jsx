import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Flame } from 'lucide-react';
import { getWeek } from '../api';
import { useAuth } from '../context/AuthContext';
import Medal from '../components/Medal';
import Trail from '../components/Trail';
import WeekChart from '../components/WeekChart';
import { Empty } from '../components/small';
import { useErrorText, useFormat, useTitle } from '../hooks';

const BLUE = '#2563eb', ORANGE = '#ea580c';

function Streak({ days }) {
  const { t } = useTranslation();
  const { progress } = useAuth();
  const format = useFormat();
  const text = progress.activeToday ? 'safe' : progress.streak ? 'risk' : 'none';
  return (
    <section className="card flex flex-col">
      <h2>{t('streak.title')}</h2>
      <p className={`number mt-2 flex items-center gap-2 text-4xl ${progress.streak ? 'text-ember' : 'text-soft'}`}><Flame className={`size-9 ${progress.activeToday ? 'fill-ember' : ''}`} aria-hidden="true" />{t('common.days', { count: progress.streak })}</p>
      <p className="mt-2">{t(`streak.${text}`)}</p>
      <ol className="mt-4 mb-3 grid grid-cols-7 text-center text-xs text-soft">
        {days.map(d => (
          <li key={d.day}><span className={`mx-auto mb-1 grid size-8 place-items-center rounded-full ${d.workouts ? 'bg-ember text-white' : 'border-2 border-dashed border-line'}`}>{d.workouts > 0 && <Flame className="size-4 fill-current" aria-label={t('workouts.count', { count: d.workouts })} />}</span>{format.weekday(d.day)}</li>
        ))}
      </ol>
      <p className="mt-auto text-sm text-soft">{t('streak.best', { days: t('common.days', { count: progress.bestStreak }) })}</p>
    </section>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { user, progress } = useAuth();
  const errorText = useErrorText();
  const [days, setDays] = useState(null);
  const [error, setError] = useState(null);
  useTitle(t('nav.dashboard'));
  const load = () => { setError(null); getWeek().then(data => setDays(data.days)).catch(setError); };
  useEffect(load, []);
  const next = progress.badges.filter(b => !b.earned).sort((a, b) => b.value / b.goal - a.value / a.goal)[0];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 wrap-anywhere">{t('dashboard.hello', { name: user.username })}</h1>
        <div className="flex flex-wrap gap-3">
          <Link to="/workouts" state={{ add: true }} className="btn-main">{t('dashboard.addWorkout')}</Link>
          <Link to="/nutrition" state={{ add: true }} className="btn-line">{t('dashboard.addMeal')}</Link>
        </div>
      </div>
      {error && <Empty title={errorText(error)}><button type="button" className="btn-main" onClick={load}>{t('common.retry')}</button></Empty>}
      {days && (
        <div className="grid animate-rise gap-6 lg:grid-cols-6">
          <div className="min-w-0 lg:col-span-4"><Trail {...progress} initial={user.username[0].toUpperCase()} /></div>
          <div className="min-w-0 lg:col-span-2 *:h-full"><Streak days={days} /></div>
          <div className="min-w-0 lg:col-span-3"><WeekChart title={t('dashboard.calories')} days={days} goal={user.calorieGoal} series={[{ key: 'eaten', label: t('dashboard.eaten'), color: BLUE }, { key: 'burned', label: t('dashboard.burned'), color: ORANGE }]} /></div>
          <div className="min-w-0 lg:col-span-3"><WeekChart title={t('dashboard.minutes')} days={days} series={[{ key: 'minutes', label: t('dashboard.minutesUnit'), color: ORANGE }]} /></div>
          <section className="card flex flex-wrap items-center gap-5 lg:col-span-6">
            {next ? (
              <>
                <Medal id={next.id} />
                <div className="min-w-48 flex-1">
                  <h2>{t('common.about', { what: t('dashboard.next'), name: t(`achievements.names.${next.id}`) })}</h2>
                  <p className="text-soft">{t(`achievements.texts.${next.id}`)}, {next.value} / {next.goal}</p>
                  <div className="mt-2 h-2.5 max-w-md rounded-full bg-paper"><div className="h-full rounded-full bg-primary" style={{ width: `${(next.value / next.goal) * 100}%` }} /></div>
                </div>
              </>
            ) : <h2 className="flex-1">{t('dashboard.allBadges')}</h2>}
            <Link to="/achievements" className="link">{t('dashboard.seeAll')}</Link>
          </section>
        </div>
      )}
    </>
  );
}
