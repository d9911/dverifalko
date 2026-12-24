import { FILMS, HANDLES, PAINTS, handleSide } from '../features/configurator/domain/door.js';

/** What the drawing has to know about the colours and the sides of a door. */
export const getLook = (door, translate) => ({
  paint: PAINTS[door.paint],
  film: FILMS[door.film],
  handle: HANDLES[door.handle],
  outsideHandle: handleSide(door.opening, false),
  insideHandle: handleSide(door.opening, true),
  labels: { outside: translate('scene_outside'), inside: translate('scene_inside') },
});

export const getToday = () => new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'long' }).format(new Date());
