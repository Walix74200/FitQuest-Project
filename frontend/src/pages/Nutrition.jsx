import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { createMeal, deleteMeal, getMealHistory, getMeals, updateCalorieGoal } from '../api';
import { useAuth } from '../context/AuthContext';
import { DeleteButton, Empty, Field, Pages } from '../components/small';
import { addDays, localDay } from '../days';
import { useErrorText, useFormat, useTitle } from '../hooks';

const TYPES = ['breakfast', 'lunch', 'snack', 'dinner'];
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
// Le type le plus probable à cette heure-ci.
const typeNow = () => { const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snack' : 'dinner'; };

function Goal({ total }) {
  const { t } = useTranslation();
  const { user, setUser } = useAuth();
  const format = useFormat();
  const errorText = useErrorText();
  const [draft, setDraft] = useState(null);
  const goal = user.calorieGoal, share = total / goal;
  // À 10 % près, l'objectif est atteint : personne ne mange à la calorie près.
  const state = share < 0.9 ? 'left' : share <= 1.1 ? 'reached' : 'over';
  const color = { left: 'bg-primary', reached: 'bg-leaf-dark', over: 'bg-ember' }[state];
  const save = async e => {
    e.preventDefault();
    try {
      setUser((await updateCalorieGoal(draft)).user);
      setDraft(null);
      toast.success(t('nutrition.goalSaved'));
    } catch (error) { toast.error(errorText(error)); }
  };
  return (
    <section className="card mb-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2>{t('nutrition.goal')}</h2>
        {draft === null && <button type="button" className="link text-sm" onClick={() => setDraft(goal)}>{t('nutrition.editGoal')}</button>}
      </div>
      <p className="mt-1"><b className="number text-3xl">{format.number(total)}</b> <span className="text-soft">/ {t('common.kcal', { value: format.number(goal) })}</span></p>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-paper"><div className={`h-full rounded-full transition-[width] duration-500 ${color}`} style={{ width: `${Math.min(share, 1) * 100}%` }} /></div>
      <p className="mt-2 font-medium">{t(`nutrition.${state}`, { value: format.number(Math.abs(goal - total)) })}</p>
      {draft !== null && (
        <form onSubmit={save} className="mt-4 flex flex-wrap items-end gap-3">
          <Field className="w-52" label={t('nutrition.goalLabel')} type="number" inputMode="numeric" min="500" max="10000" step="1" required autoFocus value={draft} onChange={e => setDraft(e.target.value)} />
          <button type="submit" className="btn-main">{t('common.save')}</button>
          <button type="button" className="btn-line" onClick={() => setDraft(null)}>{t('common.cancel')}</button>
        </form>
      )}
    </section>
  );
}

function MealForm({ day, onSaved, onCancel }) {
  const { t } = useTranslation();
  const { advance } = useAuth();
  const errorText = useErrorText();
  const [form, setForm] = useState({ name: '', mealType: typeNow(), calories: '', protein: '', carbs: '' });
  const [saving, setSaving] = useState(false);
  const set = key => e => setForm(old => ({ ...old, [key]: e.target.value }));
  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const { progress } = await createMeal({ ...form, day });
      toast.success(t('nutrition.added'));
      advance(progress);
      onSaved();
    } catch (error) {
      toast.error(errorText(error));
      setSaving(false);
    }
  };
  return (
    <form onSubmit={submit} className="card mb-6 grid animate-rise gap-4 sm:grid-cols-3">
      <h2 className="sm:col-span-3">{t('nutrition.new')}</h2>
      <Field className="sm:col-span-3" label={t('nutrition.name')} placeholder={t('nutrition.namePlaceholder')} autoFocus required maxLength={80} value={form.name} onChange={set('name')} />
      <fieldset className="sm:col-span-3">
        <legend className="label">{t('nutrition.type')}</legend>
        <div className="flex flex-wrap gap-2">{TYPES.map(type => <button key={type} type="button" className="chip" aria-pressed={form.mealType === type} onClick={() => setForm(old => ({ ...old, mealType: type }))}>{t(`nutrition.types.${type}`)}</button>)}</div>
      </fieldset>
      <Field label={t('nutrition.calories')} type="number" inputMode="numeric" required min="0" max="10000" value={form.calories} onChange={set('calories')} />
      <Field label={t('nutrition.protein')} help={t('workouts.optional')} type="number" inputMode="numeric" min="0" max="1000" value={form.protein} onChange={set('protein')} />
      <Field label={t('nutrition.carbs')} help={t('workouts.optional')} type="number" inputMode="numeric" min="0" max="1000" value={form.carbs} onChange={set('carbs')} />
      <div className="flex flex-wrap gap-3 sm:col-span-3">
        <button type="submit" className="btn-main" disabled={saving}>{t(saving ? 'common.saving' : 'common.save')}</button>
        <button type="button" className="btn-line" onClick={onCancel}>{t('common.cancel')}</button>
      </div>
    </form>
  );
}

function Day({ day, setDay, adding, setAdding }) {
  const { t } = useTranslation();
  const { advance } = useAuth();
  const format = useFormat();
  const errorText = useErrorText();
  const [result, setResult] = useState({}); // le jour demandé et ses repas
  const load = useCallback(() => {
    let live = true;
    getMeals(day).then(({ meals }) => { if (live) setResult({ day, meals }); }).catch(error => { if (live) setResult({ day, error }); });
    return () => { live = false; };
  }, [day]);
  useEffect(load, [load]);
  const remove = async id => {
    try {
      const { progress } = await deleteMeal(id);
      toast.success(t('nutrition.deleted'));
      advance(progress);
    } catch (error) { toast.error(errorText(error)); }
    load();
  };
  const { meals = [], error } = result, ready = result.day === day;
  const macros = row => [t('common.kcal', { value: format.number(row.calories) }), row.protein > 0 && t('nutrition.proteinShort', { value: row.protein }), row.carbs > 0 && t('nutrition.carbsShort', { value: row.carbs })].filter(Boolean).join(', ');
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-2 sm:justify-start">
        <button type="button" className="btn-line px-3!" aria-label={t('nutrition.previousDay')} onClick={() => setDay(addDays(day, -1))}><ChevronLeft className="size-5" /></button>
        <p className="min-w-52 text-center font-heading font-semibold" aria-live="polite">{format.day(day)}</p>
        <button type="button" className="btn-line px-3!" aria-label={t('nutrition.nextDay')} disabled={day >= localDay()} onClick={() => setDay(addDays(day, 1))}><ChevronRight className="size-5" /></button>
      </div>
      {adding && <MealForm day={day} onCancel={() => setAdding(false)} onSaved={() => { setAdding(false); load(); }} />}
      {error ? <Empty title={errorText(error)}><button type="button" className="btn-main" onClick={load}>{t('common.retry')}</button></Empty> : (
        <div className={ready ? '' : 'opacity-60'}>
          <Goal total={sum(meals, 'calories')} />
          {ready && meals.length === 0 && <Empty title={t('nutrition.empty')} text={t('nutrition.emptyText')} />}
          <div className="grid items-start gap-4 md:grid-cols-2">
            {TYPES.filter(type => meals.some(m => m.mealType === type)).map(type => (
              <section key={type} className="card">
                <h2>{t(`nutrition.types.${type}`)}</h2>
                <ul className="divide-y divide-line">
                  {meals.filter(m => m.mealType === type).map(m => (
                    <li key={m._id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                      <p className="min-w-0"><b className="font-medium wrap-anywhere">{m.name}</b><br /><span className="text-sm text-soft">{macros(m)}</span></p>
                      <span className="text-sm"><DeleteButton name={m.name} onDelete={() => remove(m._id)} /></span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function History({ open }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const format = useFormat();
  const errorText = useErrorText();
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let live = true;
    getMealHistory(page).then(d => { if (live) { setData(d); setError(null); } }).catch(e => { if (live) setError(e); });
    return () => { live = false; };
  }, [page]);
  if (error) return <Empty title={errorText(error)} />;
  if (!data) return null;
  if (!data.days.length) return <Empty title={t('nutrition.noHistory')} text={t('nutrition.emptyText')} />;
  return (
    <>
      <ul className="grid gap-3">
        {data.days.map(d => (
          <li key={d.day}>
            <button type="button" onClick={() => open(d.day)} className="card flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 p-4! text-left hover:border-primary">
              <span><b className="font-heading font-semibold">{format.day(d.day)}</b><br /><span className="text-sm text-soft">{t('nutrition.meals', { count: d.meals })}, {t('nutrition.proteinShort', { value: d.protein })}, {t('nutrition.carbsShort', { value: d.carbs })}</span></span>
              <span className="flex w-full items-center gap-3 sm:w-72"><span className="h-2.5 flex-1 overflow-hidden rounded-full bg-paper"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(1, d.calories / user.calorieGoal) * 100}%` }} /></span><b className="number w-24 text-right">{t('common.kcal', { value: format.number(d.calories) })}</b></span>
            </button>
          </li>
        ))}
      </ul>
      <Pages page={page} pages={data.pages} onChange={setPage} />
    </>
  );
}

export default function Nutrition() {
  const { t } = useTranslation();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState('day');
  const [day, setDay] = useState(localDay);
  const [adding, setAdding] = useState(Boolean(state?.add));
  useTitle(t('nutrition.title'));
  useEffect(() => { if (state?.add) navigate('.', { replace: true }); }, [state, navigate]);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1>{t('nutrition.title')}</h1>
        {!(adding && tab === 'day') && <button type="button" className="btn-main" onClick={() => { setTab('day'); setAdding(true); }}>{t('nutrition.add')}</button>}
      </div>
      <div className="mb-6 flex gap-2">
        {['day', 'history'].map(key => <button key={key} type="button" className="chip" aria-pressed={tab === key} onClick={() => setTab(key)}>{t(`nutrition.${key}`)}</button>)}
      </div>
      {tab === 'day' ? <Day day={day} setDay={setDay} adding={adding} setAdding={setAdding} /> : <History open={d => { setDay(d); setAdding(false); setTab('day'); }} />}
    </>
  );
}
