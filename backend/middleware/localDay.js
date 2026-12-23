// « Aujourd'hui » dépend du fuseau de la personne, pas de celui du serveur :
// le navigateur l'envoie. On ne le croit que s'il est aujourd'hui quelque part.
const MARGIN = 27 * 60 * 60 * 1000;

module.exports = (req, res, next) => {
  const day = req.get('x-local-day');
  const plausible = /^\d{4}-\d{2}-\d{2}$/.test(day ?? '') && Math.abs(Date.parse(`${day}T12:00:00Z`) - Date.now()) < MARGIN;
  req.today = plausible ? day : new Date().toISOString().slice(0, 10);
  next();
};
