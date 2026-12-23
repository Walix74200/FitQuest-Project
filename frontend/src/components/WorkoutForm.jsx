import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { saveWorkout } from '../api';
import { localDay } from '../days';
import { useErrorText, useExercises } from '../hooks';
import { useAuth } from '../context/AuthContext';
import { Field, TYPES } from './small';

const MUSCLES = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio'];
const line = exercise => ({ exercise, sets: 3, reps: 10 });

export default function WorkoutForm({ workout, exercise, onSaved, onCancel }) {
  const { t } = useTranslation();
  const { advance } = useAuth();
  const errorText = useErrorText();
  const { list: library } = useExercises();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => workout
    ? { name: workout.name, type: workout.type, day: workout.day, duration: workout.duration, caloriesBurned: workout.caloriesBurned || '', exercises: workout.exercises }
    : { name: '', type: 'strength', day: localDay(), duration: '', caloriesBurned: '', exercises: exercise ? [line(exercise)] : [] });

  const set = key => e => setForm(old => ({ ...old, [key]: e.target.value }));
  const setLine = (i, key) => e => setForm(old => ({ ...old, exercises: old.exercises.map((x, j) => (i === j ? { ...x, [key]: e.target.value } : x)) }));
  const nameOf = id => library.find(e => e.id === id)?.name ?? '…';

  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const { progress } = await saveWorkout(workout?._id, form);
      toast.success(t(workout ? 'workouts.updated' : 'workouts.added'));
      advance(progress);
      onSaved();
    } catch (error) {
      toast.error(errorText(error));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mb-6 grid animate-rise gap-4 sm:grid-cols-6">
      <h2 className="sm:col-span-6">{t(workout ? 'workouts.editTitle' : 'workouts.new')}</h2>
      <Field className="sm:col-span-6" label={t('workouts.name')} placeholder={t('workouts.namePlaceholder')} autoFocus required maxLength={80} value={form.name} onChange={set('name')} />
      <fieldset className="sm:col-span-6">
        <legend className="label">{t('workouts.type')}</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map(type => <button key={type} type="button" className="chip" aria-pressed={form.type === type} onClick={() => setForm(old => ({ ...old, type }))}>{t(`workouts.types.${type}`)}</button>)}
        </div>
      </fieldset>
      <Field className="sm:col-span-2" label={t('workouts.day')} type="date" required max={localDay()} value={form.day} onChange={set('day')} />
      <Field className="sm:col-span-2" label={t('workouts.duration')} type="number" inputMode="numeric" required min="1" max="1440" value={form.duration} onChange={set('duration')} />
      <Field className="sm:col-span-2" label={t('workouts.burned')} help={t('workouts.optional')} type="number" inputMode="numeric" min="0" max="10000" value={form.caloriesBurned} onChange={set('caloriesBurned')} />
      <fieldset className="min-w-0 sm:col-span-6">
        <legend className="label">{t('workouts.exercises')} <span className="font-normal">({t('workouts.optional')})</span></legend>
        <ul className="grid gap-2">
          {form.exercises.map((x, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2 rounded-xl bg-paper p-2 pl-4">
              <span className="min-w-0 grow basis-full font-medium sm:basis-0">{nameOf(x.exercise)}</span>
              <input className="field w-16! text-center" type="number" inputMode="numeric" min="1" max="50" required aria-label={t('workouts.sets', { name: nameOf(x.exercise) })} value={x.sets} onChange={setLine(i, 'sets')} />
              <span aria-hidden="true">{t('workouts.times')}</span>
              <input className="field w-18! text-center" type="number" inputMode="numeric" min="1" max="1000" required aria-label={t('workouts.reps', { name: nameOf(x.exercise) })} value={x.reps} onChange={setLine(i, 'reps')} />
              <button type="button" className="grid size-11 place-items-center rounded-xl text-soft hover:text-red-700" aria-label={t('workouts.removeExercise', { name: nameOf(x.exercise) })} onClick={() => setForm(old => ({ ...old, exercises: old.exercises.filter((_, j) => j !== i) }))}><X className="size-5" /></button>
            </li>
          ))}
        </ul>
        {form.exercises.length < 30 && (
          <select className="field mt-2" value="" aria-label={t('workouts.addExercise')} onChange={e => setForm(old => ({ ...old, exercises: [...old.exercises, line(e.target.value)] }))}>
            <option value="" disabled>{t('workouts.addExercise')}</option>
            {MUSCLES.map(m => <optgroup key={m} label={t(`exercises.muscles.${m}`)}>{library.filter(e => e.muscle === m).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>)}
          </select>
        )}
      </fieldset>
      <div className="flex flex-wrap gap-3 sm:col-span-6">
        <button type="submit" className="btn-main" disabled={saving}>{t(saving ? 'common.saving' : 'common.save')}</button>
        <button type="button" className="btn-line" onClick={onCancel}>{t('common.cancel')}</button>
      </div>
    </form>
  );
}
