// Options, limits and the price of a door. No browser APIs here.
export const PAINTS = { green: '#1f7a4d', red: '#d8352a', blue: '#2450c8', yellow: '#f6c12c', black: '#20232e' };
export const FILMS = { rose: '#fddcd7', white: '#fbfbf8', silver: '#c3c9d1', gold: '#e2b144', black: '#2a2d38', red: '#cf3a30' };
export const HANDLES = { green: '#90d3a0', chrome: '#9ea3a8', brass: '#e1c16e', bronze: '#cc6633', black: '#16181f', white: '#ffffff' };
/** How the leaf looks and what it adds to the price. */
export const MODELS = { panels: 0, planks: 1200, glass: 2500 };
export const OPENINGS = ['left', 'right'];
export const EXTRAS = { lock: 3000, 'handle-set': 4000, peephole: 500, doorbell: 1800, hinges: 2000 };
/** The dealer price is a share of the total; it is printed only in the PDF. */
export const DEALER_RATE = 0.85;
export const LIMITS = { width: { min: 50, max: 300 }, height: { min: 100, max: 300 } };
export const DEFAULT_DOOR = Object.freeze({
  paint: 'green',
  film: 'rose',
  model: 'panels',
  handle: 'green',
  width: 60,
  height: 200,
  opening: 'left',
  extras: Object.freeze([]),
});

const BASE_PRICE = 5000;
const FRAME = 30;
const GAP = 10;
const BLOCK = 20;
const THRESHOLD = 20;
const HEIGHT_RATE = 1.2;

const oneOf = (value, options, fallback) => (Object.hasOwn(options, value) ? value : fallback);

export function clampSize(name, value) {
  const { min, max } = LIMITS[name];
  const number = Number.parseInt(value, 10);
  return Number.isNaN(number) ? DEFAULT_DOOR[name] : Math.min(max, Math.max(min, number));
}

/** Makes a valid door out of any input, for example a link edited by hand. */
export function normalizeDoor(input = {}) {
  const chosen = new Set(input.extras ?? []);
  return {
    paint: oneOf(input.paint, PAINTS, DEFAULT_DOOR.paint),
    film: oneOf(input.film, FILMS, DEFAULT_DOOR.film),
    model: oneOf(input.model, MODELS, DEFAULT_DOOR.model),
    handle: oneOf(input.handle, HANDLES, DEFAULT_DOOR.handle),
    width: clampSize('width', input.width),
    height: clampSize('height', input.height),
    opening: OPENINGS.includes(input.opening) ? input.opening : DEFAULT_DOOR.opening,
    extras: Object.keys(EXTRAS).filter((name) => chosen.has(name)),
  };
}

export function calculatePrice({ width, height, extras, model = DEFAULT_DOOR.model }) {
  const size = width + 2 * FRAME + GAP + 2 * BLOCK + (height + THRESHOLD + 2 * FRAME) * HEIGHT_RATE;
  const total = Math.round(BASE_PRICE + size + MODELS[model] + extras.reduce((sum, name) => sum + EXTRAS[name], 0));
  return { base: BASE_PRICE, size: Math.round(size), model: MODELS[model], total, dealer: Math.round(total * DEALER_RATE) };
}

/** Seen from the room, the handle is on the other side. */
export const handleSide = (opening, isInside) => (isInside === (opening === 'left') ? 'right' : 'left');
