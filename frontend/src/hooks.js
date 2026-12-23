import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getExercises } from './api';
import { addDays, asDate, localDay } from './days';

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} · FitQuest` : 'FitQuest'; }, [title]);
}

// Nombres et dates dans la langue choisie.
export function useFormat() {
  const { t, i18n } = useTranslation();
  return useMemo(() => {
    const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
    const number = new Intl.NumberFormat(locale), long = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }), short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const dayName = day => {
      if (day === localDay()) return t('common.today');
      if (day === addDays(localDay(), -1)) return t('common.yesterday');
      const text = long.format(asDate(day));
      return text[0].toUpperCase() + text.slice(1);
    };
    return { number: n => number.format(n), day: dayName, weekday: day => short.format(asDate(day)).replace('.', '') };
  }, [t, i18n.language]);
}

export function useErrorText() {
  const { t, i18n } = useTranslation();
  return error => {
    const key = error.code === 'invalid' && error.field ? `error.field.${error.field}` : `error.${error.code}`;
    return i18n.exists(key) ? t(key) : t('error.server');
  };
}

let library;
export function useExercises() {
  const { i18n } = useTranslation();
  const [exercises, setExercises] = useState([]);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    setError(null);
    library ??= getExercises().then(data => data.exercises);
    library.then(setExercises, problem => { library = undefined; setError(problem); });
  }, []);
  useEffect(load, [load]);
  const list = useMemo(() => exercises.map(e => ({ ...e, ...e[i18n.language === 'en' ? 'en' : 'fr'] })), [exercises, i18n.language]);
  return { list, error, load };
}
