// The price list of the calculator. The numbers are examples: the visitor replaces them with real ones.
export const PRICE_GROUPS = {
  doors: { 'type-steel': 'm2', 'type-wood': 'm2', 'type-glass': 'm2', 'second-leaf': 'piece', frame: 'm' },
  finish: { 'finish-paint': 'm2', 'finish-film': 'm2', 'finish-veneer': 'm2', trim: 'm', extension: 'm2', 'model-planks': 'piece', 'model-glass': 'piece' },
  extras: { 'extra-lock': 'piece', 'extra-handle-set': 'piece', 'extra-peephole': 'piece', 'extra-doorbell': 'piece', 'extra-hinges': 'piece' },
  works: { measure: 'order', delivery: 'order', km: 'km', lift: 'floor', dismantling: 'piece', installation: 'leaf' },
  rules: { gap: 'mm', depth: 'mm', dealer: 'percent' },
};

export const DEFAULT_PRICES = Object.freeze({
  'type-steel': 14000,
  'type-wood': 9000,
  'type-glass': 16000,
  'second-leaf': 4000,
  frame: 1200,
  'finish-paint': 1500,
  'finish-film': 2800,
  'finish-veneer': 6500,
  trim: 450,
  extension: 5000,
  'model-planks': 1200,
  'model-glass': 2500,
  'extra-lock': 3000,
  'extra-handle-set': 4000,
  'extra-peephole': 500,
  'extra-doorbell': 1800,
  'extra-hinges': 2000,
  measure: 1500,
  delivery: 2500,
  km: 50,
  lift: 300,
  dismantling: 2000,
  installation: 4500,
  gap: 10,
  depth: 80,
  dealer: 85,
});

const LIMITS = { gap: 50, depth: 500, dealer: 100 };
const MAX_PRICE = 10_000_000;

/** Takes known names and whole numbers only; everything else keeps the example price. */
export function normalizePrices(input) {
  return Object.fromEntries(
    Object.entries(DEFAULT_PRICES).map(([name, fallback]) => {
      const value = Object.hasOwn(input ?? {}, name) ? Number.parseInt(input[name], 10) : Number.NaN;
      return [name, Number.isNaN(value) ? fallback : Math.min(LIMITS[name] ?? MAX_PRICE, Math.max(0, value))];
    }),
  );
}

export const isExample = (prices) => Object.entries(DEFAULT_PRICES).every(([name, value]) => prices[name] === value);
