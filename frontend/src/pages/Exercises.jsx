import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Empty, Field } from '../components/small';
import { useErrorText, useExercises, useTitle } from '../hooks';

const MUSCLES = ['', 'chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio'];
const LEVELS = ['', 'beginner', 'intermediate', 'advanced'];
const COLORS = { beginner: 'bg-green-100 text-green-900', intermediate: 'bg-amber-100 text-amber-900', advanced: 'bg-red-100 text-red-900', all: 'bg-blue-100 text-blue-900' };
// « epaule » doit trouver « Épaules ».
const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function Exercises() {
  const { t } = useTranslation();
  const { list: exercises, error, load } = useExercises();
  const errorText = useErrorText();
  const [muscle, setMuscle] = useState('');
  const [level, setLevel] = useState('');
  const [search, setSearch] = useState('');
  useTitle(t('exercises.title'));
  const wanted = plain(search.trim());
  const shown = exercises.filter(e => (!muscle || e.muscle === muscle) && (!level || e.difficulty === level || e.difficulty === 'all')
    && plain(`${e.fr.name} ${e.en.name} ${t(`exercises.muscles.${e.muscle}`)}`).includes(wanted));
  return (
    <>
      <h1 className="mb-6">{t('exercises.title')}</h1>
      <div className="mb-4 grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field label={t('exercises.search')} type="search" value={search} onChange={e => setSearch(e.target.value)} />
        <Field label={t('exercises.difficulty')} as="select" value={level} onChange={e => setLevel(e.target.value)}>{LEVELS.map(l => <option key={l} value={l}>{t(l ? `exercises.levels.${l}` : 'exercises.allLevels')}</option>)}</Field>
      </div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t('exercises.muscle')}>
        {MUSCLES.map(m => <button key={m} type="button" className="chip" aria-pressed={muscle === m} onClick={() => setMuscle(m)}>{t(m ? `exercises.muscles.${m}` : 'exercises.all')}</button>)}
      </div>
      <p className="mb-3 text-soft" role="status">{exercises.length > 0 && t('exercises.count', { count: shown.length })}</p>
      {error && <Empty title={errorText(error)}><button type="button" className="btn-main" onClick={load}>{t('common.retry')}</button></Empty>}
      {exercises.length > 0 && !shown.length && <Empty title={t('exercises.nothing')} />}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(e => (
          <li key={e.id} className="card flex flex-col items-start">
            <h2>{e.name}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-soft">{t(`exercises.muscles.${e.muscle}`)} <span className={`rounded-full px-2.5 py-0.5 font-medium ${COLORS[e.difficulty]}`}>{t(`exercises.levels.${e.difficulty}`)}</span></p>
            <p className="my-3">{e.text}</p>
            <Link to="/workouts" state={{ add: true, exercise: e.id }} className="link mt-auto" aria-label={t('common.about', { what: t('exercises.use'), name: e.name })}>{t('exercises.use')}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
