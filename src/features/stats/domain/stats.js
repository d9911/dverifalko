// What the visitor has done on the site. No browser APIs here.
const COUNTERS = ['knocks', 'random', 'files'];

const toCount = (value) => (Number.isSafeInteger(value) && value > 0 ? value : 0);

/** Makes valid statistics out of any saved text. `names` are the residents known to the site. */
export function parseStats(text, names) {
  let saved;
  try {
    saved = JSON.parse(text);
  } catch {
    // A broken text counts as an empty one.
  }
  const stats = Object.fromEntries(COUNTERS.map((name) => [name, toCount(saved?.[name])]));
  return { ...stats, guests: Object.fromEntries(names.map((name) => [name, toCount(saved?.guests?.[name])])) };
}

export const addTo = (stats, counter) => ({ ...stats, [counter]: stats[counter] + 1 });

export const addGuest = (stats, name) => ({ ...stats, knocks: stats.knocks + 1, guests: { ...stats.guests, [name]: stats.guests[name] + 1 } });

/** The resident who opened most often, or undefined when nobody has opened yet. */
export function getFavourite({ guests }) {
  const [name, count] = Object.entries(guests).reduce((best, entry) => (entry[1] > best[1] ? entry : best), [undefined, 0]);
  return count ? { name, count } : undefined;
}

export const isEmpty = (stats) => COUNTERS.every((name) => stats[name] === 0);
