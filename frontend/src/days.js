// Un jour s'écrit AAAA-MM-JJ, dans le fuseau de la personne. toISOString()
// donnerait celui de Londres : entre minuit et deux heures, l'été, ce serait hier.
const two = n => String(n).padStart(2, '0');
export const localDay = (date = new Date()) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

export const asDate = day => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const addDays = (day, n) => {
  const date = asDate(day);
  date.setDate(date.getDate() + n);
  return localDay(date);
};
