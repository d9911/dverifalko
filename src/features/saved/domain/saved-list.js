// The list of saved doors. No browser APIs here.
const LIMIT = 12;

/** The newest door is first; the same door is never listed twice. */
export const addDoor = (list, door) => [door, ...list.filter((item) => item !== door)].slice(0, LIMIT);

export function parseList(text) {
  try {
    const list = JSON.parse(text);
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string').slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}
