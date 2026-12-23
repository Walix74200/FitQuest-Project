import { useTranslation } from 'react-i18next';
import { Flag, Footprints } from 'lucide-react';
import { useFormat } from '../hooks';

// Le chemin d'un niveau : dix cailloux de 10 XP, puis le drapeau.
const x = i => 3.5 + i * 9;
const y = i => 58 + 20 * Math.sin(i * 0.95 + 0.3);
const line = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${x(i / 10).toFixed(2)} ${y(i / 10).toFixed(2)}`).join('');

const Line = ({ className, style }) => (
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full ${className}`} style={style} aria-hidden="true">
    <path d={line} fill="none" stroke="currentColor" strokeWidth="4" vectorEffect="non-scaling-stroke" />
  </svg>
);

export default function Trail({ level, xpInLevel, xp, initial, children }) {
  const { t } = useTranslation();
  const format = useFormat();
  const at = xpInLevel / 10;
  return (
    <section className="relative isolate flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-night p-5 text-white sm:p-6">
      <svg viewBox="0 0 800 260" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full" aria-hidden="true">
        <path d="M0 150 90 80l70 60 110-110 95 100 85-70 120 110 80-80 150 120v60H0z" fill="#22408f" />
        <path d="m270 30 40 42-22 4-16 18-14-14-20 6z" fill="#8fb0f5" /><path d="m90 80 28 24-18 2-12 12-20-18z" fill="#6c90e0" />
        <path d="M0 205c120-60 230-40 360-5s300 30 440-35v95H0z" fill="#1d3a86" />
      </svg>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-2xl font-bold">{t('common.level', { level })}</h2>
        <p className="number text-leaf">{t('trail.total', { xp: format.number(xp) })}</p>
      </div>
      <div className="relative mt-3 h-32" role="img" aria-label={t('trail.label', { level, xp: xpInLevel })}>
        <Line className="text-white/25" />
        <Line className="text-leaf transition-[clip-path] duration-700" style={{ clipPath: `inset(0 ${100 - x(at)}% 0 0)` }} />
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`absolute size-4 -translate-1/2 rounded-full border-3 transition-colors duration-700 ${i <= at ? 'border-leaf bg-leaf' : 'border-[#7d95d6] bg-night'}`} style={{ left: `${x(i)}%`, top: `${y(i)}%` }} />
        ))}
        <span className="absolute -translate-x-1 -translate-y-full" style={{ left: `${x(10)}%`, top: `${y(10) + 6}%` }}>
          <span className="number absolute -top-6 left-1/2 -translate-x-1/2 text-sm">{level + 1}</span>
          <Flag className="size-7 fill-leaf text-leaf" />
        </span>
        <span className="number absolute grid size-9 -translate-x-1/2 -translate-y-[130%] place-items-center rounded-full bg-white text-primary shadow-lg transition-all duration-700 after:absolute after:-bottom-1.5 after:border-x-6 after:border-t-8 after:border-x-transparent after:border-t-white" style={{ left: `${x(at)}%`, top: `${y(at)}%` }}>
          {initial ?? <Footprints className="size-5" />}
        </span>
      </div>
      <p className="mt-2 text-white/85">{t('trail.left', { xp: 100 - xpInLevel, level: level + 1 })}. {t('trail.step')}</p>
      {children}
    </section>
  );
}
