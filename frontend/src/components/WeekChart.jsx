import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormat } from '../hooks';

// Un pas « rond » qui donne au plus quatre lignes.
const stepFor = max => {
  const rough = Math.max(max, 1) / 4, power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 2.5, 5, 10].map(m => m * power).find(s => s >= rough);
};

export default function WeekChart({ title, days, series, goal }) {
  const { t } = useTranslation();
  const format = useFormat();
  const [active, setActive] = useState(days.length - 1);
  const biggest = Math.max(...days.flatMap(d => series.map(s => d[s.key])), goal ?? 0);
  const step = stepFor(biggest), top = Math.max(1, Math.ceil(biggest / step)) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const shown = days[active];
  return (
    <section className="card">
      <h2>{title}</h2>
      {/* La légende donne aussi les valeurs du jour survolé ou touché. */}
      <div className="mt-2 flex min-h-12 flex-wrap items-baseline gap-x-5 text-sm text-soft" aria-hidden="true">
        <span className="font-medium text-ink">{format.day(shown.day)}</span>
        {series.map(s => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <i className="size-3 rounded-[3px]" style={{ background: s.color }} />{s.label} <b className="number text-ink">{format.number(shown[s.key])}</b>
          </span>
        ))}
        {goal && <span className="inline-flex items-center gap-1.5"><i className="w-4 border-t-2 border-dashed border-ink" />{t('dashboard.goal', { value: format.number(goal) })}</span>}
      </div>
      <div className="mt-3 flex gap-2" aria-hidden="true">
        <div className="relative h-44 w-9 text-right text-xs text-soft">
          {ticks.map(v => <span key={v} className="absolute right-0 translate-y-1/2 tabular-nums" style={{ bottom: `${(v / top) * 100}%` }}>{format.number(v)}</span>)}
        </div>
        <div className="relative h-44 flex-1" onPointerLeave={() => setActive(days.length - 1)}>
          {ticks.map(v => <span key={v} className={`absolute inset-x-0 border-t ${v ? 'border-line' : 'border-soft/60'}`} style={{ bottom: `${(v / top) * 100}%` }} />)}
          <div className="absolute inset-0 grid grid-cols-7">
            {days.map((d, i) => (
              <div key={d.day} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)} className={`flex items-end justify-center gap-0.5 rounded-t-lg px-1 ${i === active ? 'bg-primary/7' : ''}`}>
                {series.map(s => <span key={s.key} className="w-full max-w-5 rounded-t-sm transition-[height] duration-500" style={{ height: `${(d[s.key] / top) * 100}%`, background: s.color }} />)}
              </div>
            ))}
          </div>
          {goal && <span className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-ink" style={{ bottom: `${(goal / top) * 100}%` }} />}
        </div>
      </div>
      <div className="mt-2 ml-11 grid grid-cols-7 text-center text-xs text-soft" aria-hidden="true">
        {days.map((d, i) => <span key={d.day} className={i === active ? 'font-medium text-ink' : ''}>{format.weekday(d.day)}</span>)}
      </div>
      <div className="sr-only"><table>
        <caption>{title}</caption>
        <thead><tr><th scope="col">{t('dashboard.day')}</th>{series.map(s => <th scope="col" key={s.key}>{s.label}</th>)}</tr></thead>
        <tbody>{days.map(d => <tr key={d.day}><th scope="row">{format.day(d.day)}</th>{series.map(s => <td key={s.key}>{d[s.key]}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
  );
}
