import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dumbbell, Flower2, HeartPulse, Zap } from 'lucide-react';

export const TYPES = ['strength', 'cardio', 'yoga', 'other'];
const LOOK = { strength: [Dumbbell, 'bg-blue-100 text-blue-800'], cardio: [HeartPulse, 'bg-orange-100 text-orange-800'], yoga: [Flower2, 'bg-teal-100 text-teal-800'], other: [Zap, 'bg-violet-100 text-violet-800'] };
export function TypeIcon({ type }) {
  const [Icon, look] = LOOK[type];
  return <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${look}`} aria-hidden="true"><Icon className="size-6" /></span>;
}

export function Field({ label, help, as: Tag = 'input', className = '', children, ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}{help && <span className="font-normal"> ({help})</span>}</label>
      <Tag id={id} className="field" {...props}>{children}</Tag>
    </div>
  );
}

// Supprimer demande deux clics, au même endroit.
export function DeleteButton({ onDelete, name }) {
  const { t } = useTranslation();
  const [asked, setAsked] = useState(false);
  if (!asked) return <button type="button" className="danger" aria-label={t('common.about', { what: t('common.delete'), name })} onClick={() => setAsked(true)}>{t('common.delete')}</button>;
  return (
    <span className="inline-flex gap-4">
      <button type="button" autoFocus className="rounded-lg bg-red-700 px-3 font-medium text-white" onClick={onDelete}>{t('common.delete')}</button>
      <button type="button" className="link" onClick={() => setAsked(false)}>{t('common.cancel')}</button>
    </span>
  );
}

export function Pages({ page, pages, onChange }) {
  const { t } = useTranslation();
  if (pages < 2) return null;
  return (
    <nav className="mt-5 flex items-center justify-center gap-4" aria-label={t('common.page', { page, pages })}>
      <button type="button" className="btn-line" disabled={page <= 1} onClick={() => onChange(page - 1)}>{t('common.previous')}</button>
      <span className="text-sm text-soft">{t('common.page', { page, pages })}</span>
      <button type="button" className="btn-line" disabled={page >= pages} onClick={() => onChange(page + 1)}>{t('common.next')}</button>
    </nav>
  );
}

export function Empty({ title, text, children }) {
  return <div className="card py-12 text-center"><h2>{title}</h2>{text && <p className="mt-1 text-soft">{text}</p>}{children && <div className="mt-5">{children}</div>}</div>;
}

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const choose = language => { localStorage.setItem('fitquest_lang', language); i18n.changeLanguage(language); };
  return (
    <div className="inline-flex rounded-xl border border-line bg-white p-1" role="group" aria-label={t('nav.language')}>
      {[['fr', 'Français'], ['en', 'English']].map(([code, name]) => (
        <button key={code} type="button" lang={code} title={name} aria-pressed={i18n.language === code} onClick={() => choose(code)} className="min-h-9 rounded-lg px-3 font-heading text-sm font-semibold text-soft uppercase aria-pressed:bg-primary aria-pressed:text-white">{code}</button>
      ))}
    </div>
  );
}

const COLORS = ['#2563eb', '#4ade80', '#ea580c', '#facc15', '#7c3aed'];
export function Confetti() {
  const pieces = Array.from({ length: 36 }, (_, i) => ({ left: `${(i * 37) % 100}%`, background: COLORS[i % 5], animationDelay: `${(i % 9) * 0.09}s` }));
  return <div className="confetti pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">{pieces.map((style, i) => <i key={i} style={style} />)}</div>;
}
