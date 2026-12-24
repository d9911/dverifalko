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
