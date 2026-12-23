import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Dumbbell, Flame, House, Salad, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LINKS = [['/', 'dashboard', House], ['/workouts', 'workouts', Dumbbell], ['/nutrition', 'nutrition', Salad], ['/achievements', 'achievements', Trophy], ['/exercises', 'exercises', BookOpen]];

export const Logo = () => <Link to="/" className="font-heading text-2xl font-bold text-primary">Fit<span className="text-leaf-dark">Quest</span></Link>;

export default function Navbar() {
  const { user, progress } = useAuth();
  const { t } = useTranslation();
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          {/* En haut sur ordinateur, en bas sous le pouce sur téléphone. */}
          <nav aria-label={t('nav.label')} className="fixed inset-x-0 bottom-0 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:static md:flex md:gap-1 md:border-0 md:pb-0">
            {LINKS.map(([to, key, Icon]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium md:min-h-10 md:rounded-xl md:px-4 md:text-sm ${isActive ? 'text-primary md:bg-primary/10' : 'text-soft hover:text-primary'}`}>
                <Icon className="size-5 md:hidden" aria-hidden="true" />{t(`nav.${key}`)}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className={`number inline-flex items-center gap-1 ${progress.streak ? 'text-ember' : 'text-soft'}`} title={t('streak.title')}>
              <Flame className={`size-5 ${progress.activeToday ? 'fill-ember' : ''}`} aria-hidden="true" /><span className="sr-only">{t('common.about', { what: t('streak.title'), name: '' })}</span>{progress.streak}
            </span>
            <Link to="/profile" aria-label={t('nav.profile')} title={t('nav.profile')} className="number grid size-11 place-items-center rounded-full bg-primary text-white hover:bg-primary-dark">{user.username[0].toUpperCase()}</Link>
          </div>
        </div>
      </header>
    </>
  );
}
