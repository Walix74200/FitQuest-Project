import { readFileSync, readdirSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import i18n from '../src/i18n';
import fr from '../src/i18n/fr';
import en from '../src/i18n/en';
import { addDays, localDay } from '../src/days';
import App from '../src/App';

const badge = (id, goal, value) => ({ id, goal, value, earned: value >= goal });
const progress = (xp, more = {}) => ({
  xp, level: Math.floor(xp / 100) + 1, xpInLevel: xp % 100, streak: 0, bestStreak: 0, activeToday: false, workouts: 0, meals: 0, minutes: 0, burned: 0,
  badges: [badge('first-workout', 1, 0), badge('ten-workouts', 10, 0), badge('fifty-workouts', 50, 0), badge('week-streak', 7, 0)], ...more,
});
const user = { username: 'Camille', email: 'camille@exemple.fr', calorieGoal: 2000 };
const workout = { _id: 'w1', name: 'Course', type: 'cardio', day: localDay(), duration: 30, caloriesBurned: 300, exercises: [{ exercise: 'squat', sets: 4, reps: 8 }] };
const exercises = [{ id: 'squat', muscle: 'legs', difficulty: 'beginner', fr: { name: 'Squat', text: '' }, en: { name: 'Squat', text: '' } }, { id: 'lateral-raise', muscle: 'shoulders', difficulty: 'beginner', fr: { name: 'Élévations latérales', text: '' }, en: { name: 'Lateral raise', text: '' } }];

let calls, answers;
const open = path => { window.history.replaceState(null, '', path); return render(<App />); };
const asked = (method, path) => calls.filter(c => c.method === method && c.url.pathname === `/api${path}`);

beforeEach(async () => {
  calls = [];
  answers = {
    'GET /auth/me': () => [200, { user, progress: progress(80) }],
    'GET /workouts': () => [200, { workouts: [workout], count: 1, minutes: 30, burned: 300, pages: 1 }],
    'GET /exercises': () => [200, { exercises }],
    'GET /dashboard': () => [200, { days: Array.from({ length: 7 }, (_, i) => ({ day: addDays(localDay(), i - 6), workouts: 0, minutes: 0, burned: 0, eaten: 0 })) }],
  };
  vi.stubGlobal('fetch', async (path, { method, headers, body }) => {
    const url = new URL(path, 'http://ici');
    calls.push({ method, url, headers, body: body && JSON.parse(body) });
    const answer = answers[`${method} ${url.pathname.replace('/api', '')}`];
    if (!answer) throw new TypeError('réseau coupé');
    const [status, data] = answer(calls.at(-1));
    return { ok: status < 400, status, json: async () => data };
  });
  window.scrollTo = () => {};
  localStorage.clear();
  localStorage.setItem('token', 'jeton');
  await i18n.changeLanguage('fr');
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const flat = (object, path = '') => Object.entries(object).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${path}${k}.`) : [[path + k, v]]));

test('le français et l’anglais ont les mêmes textes et les mêmes variables', () => {
  const holes = text => [...text.matchAll(/{{(\w+)}}/g)].map(m => m[1]).sort().join();
  const [a, b] = [fr, en].map(texts => Object.fromEntries(flat(texts).map(([k, v]) => [k, holes(v)])));
  expect(b).toEqual(a);
});

test('chaque texte demandé par une page existe', () => {
  const files = ['App.jsx', 'hooks.js', ...['pages', 'components', 'context'].flatMap(d => readdirSync(`src/${d}`).map(f => `${d}/${f}`))];
  const known = flat(fr).map(([k]) => k.replace(/_(one|other)$/, ''));
  const missing = files.flatMap(f => [...readFileSync(`src/${f}`, 'utf8').matchAll(/\bt\('([\w.-]+)'/g)].map(m => m[1])).filter(k => !known.includes(k));
  expect(missing).toEqual([]);
});

test('le jour est celui de la personne, même juste après minuit', () => {
  expect(localDay(new Date(2026, 6, 14, 0, 30))).toBe('2026-07-14');
  expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
  expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
});

test('les filtres partent bien au serveur', async () => {
  open('/workouts');
  await screen.findByText('Course');
  expect(calls.every(c => c.headers['x-local-day'] === localDay())).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Yoga' }));
  await waitFor(() => expect(asked('GET', '/workouts').at(-1).url.searchParams.get('type')).toBe('yoga'));
  fireEvent.change(screen.getByLabelText('Période'), { target: { value: 'last7' } });
  await waitFor(() => expect(Object.fromEntries(asked('GET', '/workouts').at(-1).url.searchParams)).toEqual({ type: 'yoga', from: addDays(localDay(), -6), to: localDay(), page: '1' }));
  fireEvent.change(screen.getByLabelText('Chercher par nom'), { target: { value: 'lac' } });
  await waitFor(() => expect(asked('GET', '/workouts').at(-1).url.searchParams.get('search')).toBe('lac'));
  fireEvent.click(screen.getByRole('button', { name: 'Effacer les filtres' }));
  await waitFor(() => expect(Object.fromEntries(asked('GET', '/workouts').at(-1).url.searchParams)).toEqual({ page: '1' }));
});

test('ajouter une séance fait monter de niveau et le fête une fois', async () => {
  answers['POST /workouts'] = () => [201, { workout, progress: progress(100, { streak: 1, activeToday: true, badges: [badge('first-workout', 1, 1), ...progress(0).badges.slice(1)] }) }];
  open('/exercises');
  fireEvent.change(await screen.findByLabelText('Chercher un exercice'), { target: { value: 'elevation' } });
  const links = await screen.findAllByRole('link', { name: /Ajouter à une séance/ });
  expect(links).toHaveLength(1);
  fireEvent.click(links[0]);
  fireEvent.change(await screen.findByLabelText('Nom'), { target: { value: 'Épaules' } });
  fireEvent.change(screen.getByLabelText('Durée (minutes)'), { target: { value: '40' } });
  expect(document.querySelector('.confetti')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
  await screen.findByText('Niveau 2 atteint !');
  await screen.findByText('Badge débloqué : Premier pas');
  expect(document.querySelectorAll('.confetti')).toHaveLength(1);
  const party = document.querySelector('.confetti');
  expect(asked('POST', '/workouts')[0].body).toEqual({ name: 'Épaules', type: 'strength', day: localDay(), duration: '40', caloriesBurned: '', exercises: [{ exercise: 'lateral-raise', sets: 3, reps: 10 }] });
  // Une autre séance, sans nouveau niveau ni badge : pas de nouvelle fête.
  fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une séance' }));
  fireEvent.change(await screen.findByLabelText('Nom'), { target: { value: 'Encore' } });
  fireEvent.change(screen.getByLabelText('Durée (minutes)'), { target: { value: '10' } });
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
  await waitFor(() => expect(asked('POST', '/workouts')).toHaveLength(2));
  await screen.findByRole('button', { name: 'Ajouter une séance' });
  expect(document.querySelector('.confetti')).toBe(party);
});

test('supprimer demande confirmation', async () => {
  answers['DELETE /workouts/w1'] = () => [200, { progress: progress(60) }];
  open('/workouts');
  const row = (await screen.findByText('Course')).closest('li');
  expect(await within(row).findByText('Squat 4 × 8')).toBeTruthy();
  fireEvent.click(within(row).getByRole('button', { name: 'Supprimer : Course' }));
  expect(asked('DELETE', '/workouts/w1')).toHaveLength(0);
  fireEvent.click(within(row).getByRole('button', { name: 'Supprimer' }));
  await waitFor(() => expect(asked('DELETE', '/workouts/w1')).toHaveLength(1));
});

test('un serveur en panne ne déconnecte pas, une connexion expirée si', async () => {
  const me = answers['GET /auth/me'];
  delete answers['GET /auth/me'];
  open('/');
  const retry = await screen.findByRole('button', { name: 'Réessayer' });
  expect(localStorage.getItem('token')).toBe('jeton');
  answers['GET /auth/me'] = me;
  fireEvent.click(retry);
  await screen.findByText('Bonjour Camille');

  answers['GET /workouts'] = () => [401, { error: 'session' }];
  fireEvent.click(screen.getAllByRole('link', { name: 'Séances' })[0]);
  await screen.findByRole('heading', { name: 'Connexion' });
  expect(localStorage.getItem('token')).toBeNull();
});

test('la bibliothèque d’exercices se recharge après une panne', async () => {
  vi.resetModules();
  const { default: Fresh } = await import('../src/App');
  const list = answers['GET /exercises'];
  delete answers['GET /exercises'];
  window.history.replaceState(null, '', '/exercises');
  render(<Fresh />);
  const retry = await screen.findByRole('button', { name: 'Réessayer' });
  answers['GET /exercises'] = list;
  fireEvent.click(retry);
  await screen.findByText('2 exercices');
  expect(screen.queryByRole('button', { name: 'Réessayer' })).toBeNull();
});

test('une erreur du serveur s’affiche dans la langue choisie', async () => {
  localStorage.clear();
  answers['POST /auth/register'] = () => [409, { error: 'username-taken' }];
  open('/register');
  for (const [label, value] of [['Nom', 'Camille'], ['Adresse e-mail', 'c@exemple.fr'], [/Mot de passe/, 'mot-de-passe']]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
  expect((await screen.findByRole('alert')).textContent).toBe('Ce nom est déjà pris.');
  await act(() => i18n.changeLanguage('en'));
  fireEvent.click(screen.getByRole('button', { name: 'Create my account' }));
  await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('This name is already taken.'));
});

test('l’accueil se joue sans compte', () => {
  localStorage.clear();
  open('/');
  const level = () => screen.getByRole('img').getAttribute('aria-label');
  expect(level()).toBe('Niveau 1, 40 XP sur 100');
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Une séance, +20' }));
  expect(level()).toBe('Niveau 2, 0 XP sur 100');
  expect(calls).toHaveLength(0);
});
