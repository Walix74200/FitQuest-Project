import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { deleteWorkout, getWorkouts } from '../api';
import { useAuth } from '../context/AuthContext';
import WorkoutForm from '../components/WorkoutForm';
import { DeleteButton, Empty, Field, Pages, TYPES, TypeIcon } from '../components/small';
import { addDays, localDay } from '../days';
import { useErrorText, useExercises, useFormat, useTitle } from '../hooks';

const NONE = { search: '', type: '', period: 'all', from: '', to: '' };
const LAST = { last7: 7, last30: 30 };
const range = ({ period, from, to }) => {
  if (period === 'custom') return { from, to };
  return LAST[period] ? { from: addDays(localDay(), 1 - LAST[period]), to: localDay() } : {};
};

export default function Workouts() {
  const { t } = useTranslation();
  const { advance } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const format = useFormat();
  const errorText = useErrorText();
  const { list: library } = useExercises();
  const [filters, setFilters] = useState(NONE);
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(state?.add ? { exercise: state.exercise } : null); // null, {} pour une nouvelle séance, { workout } pour la modifier
  useTitle(t('workouts.title'));

  // Le lien « Ajouter » ne doit pas rouvrir le formulaire au prochain rechargement.
  useEffect(() => { if (state?.add) navigate('.', { replace: true }); }, [state, navigate]);

  useEffect(() => {
    let live = true;
    const wait = setTimeout(() => {
      getWorkouts({ search: filters.search, type: filters.type, ...range(filters), page })
        .then(result => { if (live) { setData(result); setError(null); } })
        .catch(err => { if (live) setError(err); });
    }, filters.search ? 250 : 0);
    return () => { live = false; clearTimeout(wait); };
  }, [filters, page, version]);

  const filter = change => { setFilters(old => ({ ...old, ...change })); setPage(1); };
  const filtering = filters !== NONE && Object.keys(NONE).some(key => filters[key] !== NONE[key]);
  const reload = () => { setPage(1); setVersion(v => v + 1); };
  const remove = async id => {
    try {
      const { progress } = await deleteWorkout(id);
      toast.success(t('workouts.deleted'));
      advance(progress);
    } catch (err) { toast.error(errorText(err)); }
    reload();
  };
  const nameOf = id => library.find(e => e.id === id)?.name ?? '…';

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1>{t('workouts.title')}</h1>
        {!form && <button type="button" className="btn-main" onClick={() => setForm({})}>{t('workouts.add')}</button>}
      </div>

      {form && <WorkoutForm key={form.workout?._id ?? 'new'} {...form} onCancel={() => setForm(null)} onSaved={() => { setForm(null); reload(); }} />}

      <section className="card mb-6 grid gap-4 md:grid-cols-2" aria-label={t('workouts.filters')}>
        <Field label={t('workouts.search')} type="search" maxLength={80} value={filters.search} onChange={e => filter({ search: e.target.value })} />
        <Field label={t('workouts.period')} as="select" value={filters.period} onChange={e => filter({ period: e.target.value })}>
          {['all', 'last7', 'last30', 'custom'].map(p => <option key={p} value={p}>{t(`workouts.${p}`)}</option>)}
        </Field>
        {filters.period === 'custom' && <>
          <Field label={t('workouts.from')} type="date" value={filters.from} onChange={e => filter({ from: e.target.value })} />
          <Field label={t('workouts.to')} type="date" value={filters.to} onChange={e => filter({ to: e.target.value })} />
        </>}
        <div className="flex flex-wrap items-center gap-2 md:col-span-2">
          {['', ...TYPES].map(type => <button key={type} type="button" className="chip" aria-pressed={filters.type === type} onClick={() => filter({ type })}>{t(type ? `workouts.types.${type}` : 'workouts.allTypes')}</button>)}
          {filtering && <button type="button" className="link ml-2" onClick={() => { setFilters(NONE); setPage(1); }}>{t('workouts.clear')}</button>}
        </div>
      </section>

      {error && <Empty title={errorText(error)}><button type="button" className="btn-main" onClick={reload}>{t('common.retry')}</button></Empty>}
      {!error && data?.count === 0 && (filtering ? <Empty title={t('workouts.nothing')} /> : <Empty title={t('workouts.empty')} text={t('workouts.emptyText')} />)}
      {!error && data?.count > 0 && <>
        <p className="mb-3 text-soft" role="status">{t('workouts.count', { count: data.count })}, {t('common.minutes', { value: format.number(data.minutes) })}, {t('common.kcal', { value: format.number(data.burned) })}</p>
        <ul className="grid gap-3">
          {data.workouts.map(w => (
            <li key={w._id} className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-4!">
              <TypeIcon type={w.type} />
              <div className="min-w-0 flex-1 basis-52">
                <h2 className="text-base wrap-anywhere">{w.name}</h2>
                <p className="text-sm text-soft">{format.day(w.day)}. {t(`workouts.types.${w.type}`)}, {t('common.minutes', { value: w.duration })}{w.caloriesBurned > 0 && `, ${t('common.kcal', { value: format.number(w.caloriesBurned) })}`}</p>
                {w.exercises.length > 0 && <p className="mt-1 text-sm">{w.exercises.map(x => `${nameOf(x.exercise)} ${x.sets} × ${x.reps}`).join(', ')}</p>}
              </div>
              <div className="flex min-h-8 gap-4 text-sm">
                <button type="button" className="link" aria-label={t('common.about', { what: t('common.edit'), name: w.name })} onClick={() => { setForm({ workout: w }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('common.edit')}</button>
                <DeleteButton name={w.name} onDelete={() => remove(w._id)} />
              </div>
            </li>
          ))}
        </ul>
        <Pages page={page} pages={data.pages} onChange={setPage} />
      </>}
    </>
  );
}
