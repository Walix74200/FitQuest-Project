// Parcours complet contre les vrais conteneurs, avec un redémarrage au milieu :
//   docker compose up -d --build --wait && node tests/conteneurs.mjs
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';

const SITE = 'http://localhost:5000', today = new Date().toISOString().slice(0, 10);
let token;
const call = async (method, path, body) => {
  const res = await fetch(`${SITE}/api${path}`, { method, headers: { 'content-type': 'application/json', 'x-local-day': today, ...(token && { authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  assert.ok(res.ok, `${method} ${path} : ${res.status}`);
  return res.json();
};

const page = await (await fetch(`${SITE}/workouts`)).text();
const script = page.match(/src="(\/assets\/[^"]+\.js)"/)[1];
assert.equal((await fetch(SITE + script)).status, 200);
console.log('L’interface est servie, même sur une adresse profonde.');

const person = `essai${Date.now()}`;
({ token } = await call('POST', '/auth/register', { username: person, email: `${person}@exemple.fr`, password: 'mot-de-passe-de-test' }));
const run = { name: 'Course', type: 'cardio', day: today, duration: 30, caloriesBurned: 300 };
await call('POST', '/workouts', run);
const { progress } = await call('POST', '/workouts', { ...run, name: 'Yoga', type: 'yoga' });
assert.deepEqual([progress.xp, progress.streak], [40, 1]);
assert.equal((await call('GET', '/workouts?type=yoga')).count, 1);
console.log('Inscription, séances, filtres et points : bon.');

execSync('docker compose restart', { stdio: 'inherit' });
execSync('docker compose up -d --wait --wait-timeout 120', { stdio: 'inherit' });
assert.equal((await call('GET', '/auth/me')).progress.xp, 40);
console.log('Après un redémarrage, les données et la connexion sont toujours là.');
