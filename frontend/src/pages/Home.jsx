import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Medal from '../components/Medal';
import Trail from '../components/Trail';
import { Logo } from '../components/Navbar';
import { LanguageSwitcher } from '../components/small';
import { useTitle } from '../hooks';

const BADGES = ['first-workout', 'ten-workouts', 'week-streak', 'fifty-workouts'];

export default function Home() {
  const { t } = useTranslation();
  const [xp, setXp] = useState(40);
  useTitle();
  return (
    <>
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6"><Logo /><LanguageSwitcher /></header>
      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid items-center gap-10 py-8 lg:grid-cols-[5fr_6fr] lg:py-14">
          <div>
            <h1 className="text-4xl leading-tight sm:text-5xl">{t('home.title')}</h1>
            <p className="mt-4 max-w-md text-lg text-soft">{t('home.intro')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="btn-main">{t('home.start')}</Link>
              <Link to="/login" className="btn-line">{t('home.login')}</Link>
            </div>
          </div>
          <Trail level={Math.floor(xp / 100) + 1} xpInLevel={xp % 100} xp={xp}>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="w-full text-sm">{t('home.tryIt')}</span>
              <button type="button" className="btn-go" onClick={() => setXp(xp + 20)}>{t('home.addWorkout')}</button>
              <button type="button" className="btn-go" onClick={() => setXp(xp + 10)}>{t('home.addMeal')}</button>
              <button type="button" className="min-h-11 px-2 text-sm underline underline-offset-4" onClick={() => setXp(0)}>{t('home.reset')}</button>
            </div>
          </Trail>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <section className="card md:col-span-2">
            <h2 className="text-xl">{t('home.badgesTitle')}</h2>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {BADGES.map(id => <li key={id} className="flex items-center gap-4"><Medal id={id} earned /><p><b className="font-heading font-semibold">{t(`achievements.names.${id}`)}</b><br /><span className="text-soft">{t(`achievements.texts.${id}`)}</span></p></li>)}
            </ul>
          </section>
          <section className="card"><h2 className="text-xl">{t('home.streakTitle')}</h2><p className="mt-2 text-soft">{t('home.streakText')}</p></section>
          <section className="card"><h2 className="text-xl">{t('home.honestTitle')}</h2><p className="mt-2 text-soft">{t('home.honestText')}</p></section>
        </div>
      </main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-soft">{t('home.footer')}</footer>
    </>
  );
}
