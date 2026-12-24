import { normalizeDoor } from './door.js';

/** The whole door fits into the part of the address after "#", so it never reaches a server. */
export function encodeDoor({ extras, ...door }) {
  const params = new URLSearchParams(door);
  if (extras.length) params.set('extras', extras.join('.'));
  return params.toString();
}

export function decodeDoor(hash) {
  const params = Object.fromEntries(new URLSearchParams(hash.replace(/^#/, '')));
  return normalizeDoor({ ...params, extras: params.extras?.split('.') });
}

/** The look of a door without its size, in one short line for the link of an estimate. */
const LOOK = ['paint', 'film', 'model', 'handle', 'opening', 'extras'];
export const doorLook = {
  size: LOOK.length,
  pack: (door) => LOOK.map((name) => (name === 'extras' ? door.extras.join('.') : door[name])).join(','),
  unpack(values) {
    const input = Object.fromEntries(LOOK.map((name, index) => [name, values[index]]));
    const { width, height, ...look } = normalizeDoor({ ...input, extras: input.extras?.split('.') });
    return look;
  },
};
