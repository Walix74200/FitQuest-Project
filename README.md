# FitQuest

Note tes séances de sport et tes repas : chacun rapporte des points, et les points font avancer sur un sentier, niveau
après niveau. L'application est en français et en anglais, sur ordinateur et sur téléphone.

![L'accueil : le sentier du niveau 12, une série de quatre jours et les calories de la semaine](docs/accueil.webp)

React et Tailwind pour l'interface, Express et MongoDB pour le serveur.

## Essayer

Avec [Node.js](https://nodejs.org) 22.9 ou plus récent, sans rien installer d'autre :

```bash
npm run demo
```

Une base temporaire se remplit avec un compte inventé, puis l'adresse et le mot de passe s'affichent. Le premier
lancement télécharge MongoDB. Tout disparaît quand on arrête le programme.

## Lancer pour de vrai

```bash
docker compose up -d --build --wait
```

L'application est sur http://localhost:5000. Les données restent dans un volume Docker. Pour rester connecté après un
redémarrage, mettre une clé dans un fichier `.env` :

```bash
JWT_SECRET=une-longue-suite-au-hasard
```

## Les règles du jeu

| Action | Points |
|---|---|
| Une séance | 20 XP |
| Un repas | 10 XP |
| Sept jours de sport de suite, la première fois | 50 XP |

Un niveau vaut 100 XP. La série compte les jours de suite avec au moins une séance. Elle tient encore le lendemain, tant
que la journée n'est pas finie.

Le serveur ne garde aucun compteur : points, niveau, série et badges se recalculent à partir de l'historique, dans
[game.js](backend/game.js). Supprimer une séance reprend donc ses points, et deux ajouts simultanés ne peuvent pas se
marcher dessus.

## Développer

```bash
cd backend && npm install && npm run demo    # l'API sur le port 5000
cd frontend && npm install && npm run dev    # l'interface sur le port 5173
```

Pour une vraie base, copier `backend/.env.example` en `backend/.env`, puis `npm run dev` dans `backend`.

| Dossier | Contenu |
|---|---|
| `backend/game.js` | les règles du jeu, sans base ni réseau |
| `backend/schemas.js` | ce que le serveur accepte de recevoir |
| `backend/controllers` | les réponses de l'API |
| `frontend/src/pages` | les pages |
| `frontend/src/i18n` | les textes en français et en anglais |

Les tests se lancent avec `npm test` dans `backend` et dans `frontend`. À chaque envoi, GitHub les rejoue, puis
construit les conteneurs et y fait un parcours complet, avec un redémarrage au milieu.

## Sécurité

- Les mots de passe sont chiffrés avec bcrypt. Après dix essais faux, il faut attendre un quart d'heure.
- Changer de mot de passe déconnecte les autres appareils.
- Chaque valeur reçue est vérifiée avant d'atteindre la base.
- Supprimer son compte efface aussi ses séances et ses repas.

## Auteurs

Projet réalisé en 2026 par Matheo Rouviere, Adam Saidane et Lucas Bonsergent.
