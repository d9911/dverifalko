/** Strangers come first; when everyone is known, anybody but the last one may open. */
export function nextGuest(names, met, previous, random = Math.random) {
  const strangers = names.filter((name) => !met.includes(name));
  const candidates = strangers.length ? strangers : names.filter((name) => name !== previous);
  return candidates[Math.floor(random() * candidates.length)];
}
