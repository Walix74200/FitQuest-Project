const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { addDays } = require('../game');

process.env.JWT_SECRET = 'cle-de-test';
const createApp = require('../app');
const connect = require('../database');
const User = require('../models/User');
const Workout = require('../models/Workout');

const TODAY = new Date().toISOString().slice(0, 10);
let mongo, base, servers = [], people = 0;

const start = async () => {
  const server = createApp().listen(0);
  await new Promise(done => server.once('listening', done));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}/api`;
};
const call = async (method, path, body, token, { today = TODAY, url = base } = {}) => {
  const res = await fetch(url + path, {
    method,
    headers: { 'content-type': 'application/json', 'x-local-day': today, ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: res.status === 204 ? null : await res.json(), headers: res.headers };
};
const PASSWORD = 'mot-de-passe-de-test';
const join = async (extra = {}) => {
  const n = ++people;
  const { status, body } = await call('POST', '/auth/register', { username: `personne${n}`, email: `personne${n}@exemple.fr`, password: PASSWORD, ...extra });
  assert.equal(status, 201);
  return body;
};
const run = (day = TODAY, more = {}) => ({ name: 'Course', type: 'cardio', day, duration: 30, caloriesBurned: 300, ...more });
const apple = (day = TODAY, more = {}) => ({ name: 'Pomme', mealType: 'snack', day, calories: 60, ...more });

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('test'));
  // Une séance de la première version : une heure, pas de jour. 23 h 30 à Londres, c'est déjà le 15 à Paris.
  await mongoose.connection.collection('workouts').insertOne({ user: new mongoose.Types.ObjectId(), name: 'Ancienne', type: 'yoga', duration: 10, caloriesBurned: 0, date: new Date('2026-04-14T23:30:00Z') });
  await mongoose.disconnect();
  await connect(mongo.getUri('test'));
  base = await start();
});
after(async () => {
  for (const server of servers) { server.closeAllConnections(); server.close(); }
  await mongoose.disconnect();
  await mongo.stop();
});

test('les données de la première version reçoivent leur jour', async () => {
  assert.equal((await Workout.findOne({ name: 'Ancienne' })).day, '2026-04-15');
});

test('inscription, connexion et retour sur le compte', async () => {
  const { user, progress, token } = await join({ email: ' Camille@Exemple.FR ' });
  assert.deepEqual([user.email, user.calorieGoal, progress.xp, progress.level], ['camille@exemple.fr', 2000, 0, 1]);
  assert.equal((await call('GET', '/auth/me', null, token)).body.user.username, user.username);
  const back = await call('POST', '/auth/login', { email: 'CAMILLE@exemple.fr', password: PASSWORD });
  assert.equal(back.status, 200);
  assert.ok(!JSON.stringify(back.body).includes('$2'), 'le mot de passe chiffré ne sort jamais');
});

test('les inscriptions impossibles sont refusées avec leur raison', async () => {
  const { user } = await join();
  const attempt = async body => { const r = await call('POST', '/auth/register', { username: 'nouvelle', email: 'nouvelle@exemple.fr', password: PASSWORD, ...body }); return [r.status, r.body.error, r.body.field]; };
  assert.deepEqual(await attempt({ username: user.username }), [409, 'username-taken', undefined]);
  assert.deepEqual(await attempt({ email: user.email }), [409, 'email-taken', undefined]);
  assert.deepEqual(await attempt({ password: 'court' }), [400, 'invalid', 'password']);
  assert.deepEqual(await attempt({ password: 'é'.repeat(40) }), [400, 'invalid', 'password']);
  assert.deepEqual(await attempt({ password: undefined }), [400, 'invalid', 'password']);
  assert.deepEqual(await attempt({ email: 'pas-une-adresse' }), [400, 'invalid', 'email']);
  assert.deepEqual(await attempt({ username: '  a ' }), [400, 'invalid', 'username']);
});

test('un objet à la place d’un texte n’ouvre aucun compte', async () => {
  await join();
  for (const trick of [{ $gt: '' }, { $ne: null }, ['personne1@exemple.fr']]) {
    assert.equal((await call('POST', '/auth/login', { email: trick, password: PASSWORD })).status, 400);
    assert.equal((await call('POST', '/auth/login', { email: 'personne1@exemple.fr', password: trick })).status, 400);
  }
  const { token } = await join();
  assert.equal((await call('GET', '/workouts?search[$ne]=x&type[$ne]=x', null, token)).body.count ?? 0, 0);
});

test('sans connexion valable, rien n’est accessible', async () => {
  for (const [method, path] of [['GET', '/auth/me'], ['GET', '/workouts'], ['POST', '/meals'], ['GET', '/dashboard'], ['DELETE', '/users/me']]) {
    assert.equal((await call(method, path)).status, 401);
    assert.equal((await call(method, path, null, 'faux.jeton.ici')).status, 401);
  }
});

test('dix mots de passe faux, puis il faut attendre', async () => {
  const url = await start();
  const { user } = await join();
  const guess = password => call('POST', '/auth/login', { email: user.email, password }, null, { url });
  assert.equal((await guess(PASSWORD)).status, 200, 'une connexion réussie ne compte pas');
  const answers = [];
  for (let i = 0; i < 11; i++) answers.push((await guess(`faux-${i}`)).status);
  assert.deepEqual(answers, [...Array(10).fill(400), 429]);
});

test('supprimer une séance reprend ses points : impossible de tricher', async () => {
  const { token } = await join();
  for (let i = 0; i < 6; i++) {
    const { body } = await call('POST', '/workouts', run(), token);
    assert.equal(body.progress.xp, 20);
    assert.equal((await call('DELETE', `/workouts/${body.workout._id}`, null, token)).body.progress.xp, 0);
  }
  const { progress } = (await call('GET', '/auth/me', null, token)).body;
  assert.deepEqual([progress.xp, progress.streak, progress.badges.some(b => b.earned)], [0, 0, false]);
});

test('sept jours de suite, puis un oubli', async () => {
  const { token } = await join();
  let last;
  for (let ago = 6; ago >= 0; ago--) last = (await call('POST', '/workouts', run(addDays(TODAY, -ago)), token)).body.progress;
  assert.deepEqual([last.streak, last.xp, last.level, last.activeToday], [7, 190, 2, true]);
  assert.ok(last.badges.find(b => b.id === 'week-streak').earned);
  const middle = (await call('GET', `/workouts?from=${addDays(TODAY, -3)}&to=${addDays(TODAY, -3)}`, null, token)).body.workouts;
  assert.equal(middle.length, 1);
  const after = (await call('DELETE', `/workouts/${middle[0]._id}`, null, token)).body.progress;
  assert.deepEqual([after.streak, after.bestStreak, after.xp], [3, 3, 120]);
});

test('douze repas envoyés en même temps comptent tous', async () => {
  const { token } = await join();
  await Promise.all(Array.from({ length: 12 }, () => call('POST', '/meals', apple(), token)));
  const { progress } = (await call('GET', '/auth/me', null, token)).body;
  assert.deepEqual([progress.meals, progress.xp, progress.level], [12, 120, 2]);
});

test('les filtres des séances', async () => {
  const { token } = await join();
  await call('POST', '/workouts', run(addDays(TODAY, -10), { name: 'Course (longue)' }), token);
  await call('POST', '/workouts', run(addDays(TODAY, -2), { name: 'Yoga', type: 'yoga', caloriesBurned: '' }), token);
  await call('POST', '/workouts', run(TODAY, { name: 'Course' }), token);
  const names = async query => { const { body } = await call('GET', `/workouts?${new URLSearchParams(query)}`, null, token); return body.workouts.map(w => w.name); };
  assert.deepEqual(await names({}), ['Course', 'Yoga', 'Course (longue)']);
  assert.deepEqual(await names({ type: 'yoga' }), ['Yoga']);
  assert.deepEqual(await names({ from: addDays(TODAY, -6), to: TODAY }), ['Course', 'Yoga']);
  assert.deepEqual(await names({ search: 'COURSE' }), ['Course', 'Course (longue)']);
  assert.deepEqual(await names({ search: '(' }), ['Course (longue)']);
  assert.deepEqual(await names({ search: '.*' }), []);
  const { body } = await call('GET', '/workouts?type=cardio', null, token);
  assert.deepEqual([body.count, body.minutes, body.burned, body.pages], [2, 60, 600, 1]);
});

test('les séances arrivent par pages de vingt', async () => {
  const { token } = await join();
  await Promise.all(Array.from({ length: 23 }, (_, i) => call('POST', '/workouts', run(TODAY, { name: `n${i}` }), token)));
  const pages = await Promise.all([1, 2, 3].map(page => call('GET', `/workouts?page=${page}`, null, token)));
  assert.deepEqual(pages.map(p => p.body.workouts.length), [20, 3, 0]);
  assert.equal(new Set(pages.flatMap(p => p.body.workouts.map(w => w._id))).size, 23);
});

test('les valeurs absurdes sont refusées', async () => {
  const { token } = await join();
  const bad = async (path, body) => { const r = await call('POST', path, body, token); assert.equal(r.status, 400); return r.body.field; };
  assert.equal(await bad('/workouts', run(TODAY, { duration: -30 })), 'duration');
  assert.equal(await bad('/workouts', run(TODAY, { duration: 0 })), 'duration');
  assert.equal(await bad('/workouts', run(TODAY, { duration: 'beaucoup' })), 'duration');
  assert.equal(await bad('/workouts', run(TODAY, { caloriesBurned: 1e9 })), 'caloriesBurned');
  assert.equal(await bad('/workouts', run(TODAY, { type: 'sieste' })), 'type');
  assert.equal(await bad('/workouts', run(TODAY, { name: '   ' })), 'name');
  assert.equal(await bad('/workouts', run(addDays(TODAY, 1))), 'day');
  assert.equal(await bad('/workouts', run('2026-02-30')), 'day');
  assert.equal(await bad('/workouts', run(TODAY, { exercises: [{ exercise: 'inconnu', sets: 3, reps: 10 }] })), 'exercises');
  assert.equal(await bad('/meals', apple(TODAY, { calories: -1 })), 'calories');
});

test('modifier une séance, sans pouvoir la donner', async () => {
  const [a, b] = [await join(), await join()];
  const { workout } = (await call('POST', '/workouts', run(), a.token)).body;
  const { _id: other } = await User.findOne({ email: b.user.email });
  const changed = await call('PUT', `/workouts/${workout._id}`, { ...run(TODAY, { name: 'Course en côte', exercises: [{ exercise: 'running', sets: 1, reps: 1 }] }), user: other }, a.token);
  assert.deepEqual([changed.status, changed.body.workout.name, changed.body.workout.exercises.length], [200, 'Course en côte', 1]);
  assert.equal((await call('GET', '/workouts', null, b.token)).body.count, 0);
  assert.equal((await call('PUT', `/workouts/${workout._id}`, run(), b.token)).status, 404);
  assert.equal((await call('DELETE', `/workouts/${workout._id}`, null, b.token)).status, 404);
  assert.equal((await call('DELETE', '/workouts/abc', null, a.token)).status, 404);
});

test('les repas du jour et leur historique', async () => {
  const { token } = await join();
  for (let ago = 0; ago < 9; ago++) await call('POST', '/meals', apple(addDays(TODAY, -ago), { calories: 100 + ago, protein: '', carbs: 12 }), token);
  const { meal } = (await call('POST', '/meals', apple(TODAY, { mealType: 'lunch', calories: 500 }), token)).body;
  assert.equal((await call('GET', `/meals?day=${TODAY}`, null, token)).body.meals.length, 2);
  const [first, second] = await Promise.all([1, 2].map(async page => (await call('GET', `/meals/history?page=${page}`, null, token)).body));
  assert.deepEqual([first.pages, first.days.length, second.days.length], [2, 7, 2]);
  assert.deepEqual(first.days[0], { day: TODAY, meals: 2, calories: 600, protein: 0, carbs: 12 });
  assert.equal((await call('DELETE', `/meals/${meal._id}`, null, token)).body.progress.meals, 9);
});

test('le tableau de bord compte sept jours, aujourd’hui compris', async () => {
  const { token } = await join();
  await call('POST', '/workouts', run(addDays(TODAY, -7)), token);
  await call('POST', '/workouts', run(addDays(TODAY, -6)), token);
  await call('POST', '/workouts', run(), token);
  await call('POST', '/workouts', run(), token);
  await call('POST', '/meals', apple(), token);
  const { days } = (await call('GET', '/dashboard', null, token)).body;
  assert.deepEqual(days.map(d => d.workouts), [1, 0, 0, 0, 0, 0, 2]);
  assert.deepEqual(days[6], { day: TODAY, workouts: 2, minutes: 60, burned: 600, eaten: 60 });
});

test('le jour est celui de la personne, mais pas n’importe lequel', async () => {
  const { token } = await join();
  const local = async today => (await call('GET', '/dashboard', null, token, { today })).body.days[6].day;
  const near = [addDays(TODAY, -1), addDays(TODAY, 1)];
  const accepted = [await local(near[0]), await local(near[1])];
  assert.ok(accepted.some((day, i) => day === near[i]), 'un jour voisin est accepté quand il existe quelque part');
  for (const day of ['2020-01-01', '2100-01-01', 'demain', '']) assert.equal(await local(day), TODAY);
});

test('changer de mot de passe ferme les autres connexions', async () => {
  const { token, user } = await join();
  const change = body => call('PUT', '/users/password', body, token);
  assert.equal((await change({ currentPassword: 'faux', newPassword: 'un-autre-mot' })).body.error, 'wrong-password');
  const { body } = await change({ currentPassword: PASSWORD, newPassword: 'un-autre-mot' });
  assert.equal((await call('GET', '/auth/me', null, token)).status, 401);
  assert.equal((await call('GET', '/auth/me', null, body.token)).status, 200);
  assert.equal((await call('POST', '/auth/login', { email: user.email, password: 'un-autre-mot' })).status, 200);
});

test('pseudo et objectif calorique', async () => {
  const [a, b] = [await join(), await join()];
  assert.equal((await call('PUT', '/users/username', { username: b.user.username }, a.token)).body.error, 'username-taken');
  assert.equal((await call('PUT', '/users/username', { username: ' Nouveau nom ' }, a.token)).body.user.username, 'Nouveau nom');
  assert.equal((await call('PUT', '/users/calorie-goal', { calorieGoal: 2400 }, a.token)).body.user.calorieGoal, 2400);
  assert.equal((await call('PUT', '/users/calorie-goal', { calorieGoal: 20 }, a.token)).status, 400);
});

test('supprimer son compte efface tout, et seulement le sien', async () => {
  const [a, b] = [await join(), await join()];
  for (const { token } of [a, b]) await call('POST', '/workouts', run(), token);
  const count = await Workout.countDocuments();
  assert.equal((await call('DELETE', '/users/me', { password: 'faux' }, a.token)).status, 400);
  assert.equal((await call('DELETE', '/users/me', { password: PASSWORD }, a.token)).status, 204);
  assert.equal((await call('GET', '/auth/me', null, a.token)).status, 401);
  assert.equal(await Workout.countDocuments(), count - 1);
  assert.equal((await call('GET', '/workouts', null, b.token)).body.count, 1);
});

test('demandes illisibles, adresses inconnues et en-têtes', async () => {
  const res = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oups' });
  assert.deepEqual([res.status, await res.json()], [400, { error: 'invalid' }]);
  const unknown = await call('GET', '/nulle-part', null, (await join()).token);
  assert.deepEqual([unknown.status, unknown.body.error], [404, 'not-found']);
  assert.equal(unknown.headers.get('x-powered-by'), null);
  assert.equal(unknown.headers.get('access-control-allow-origin'), null);
  const { body } = await call('GET', '/exercises');
  assert.equal(new Set(body.exercises.map(e => e.id)).size, 34);
});
