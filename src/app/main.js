// Features do not import each other; this file is the only place where they meet.
import { EXTRAS, FILMS, HANDLES, PAINTS, calculatePrice, handleSide, normalizeDoor } from '../features/configurator/domain/door.js';
import { decodeDoor, encodeDoor } from '../features/configurator/domain/door-link.js';
import { createForm } from '../features/configurator/ui/form.js';
import { createDesignPrompt } from '../features/design-prompt/design-prompt.js';
import { createScene } from '../features/door-scene/scene.js';
import { playBell, playKnock } from '../features/knock/sound.js';
import { createLanguage } from '../features/language/language.js';
import { createOrder } from '../features/order/order.js';
import { createTheme } from '../features/theme/theme.js';

const OPEN_DELAY_MS = 520;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let door = decodeDoor(location.hash);
let openTimer;

const language = createLanguage({ select: document.querySelector('#language'), onChange: () => render() });
const { translate, formatPrice } = language;
createTheme({ button: document.querySelector('#theme'), translate, language });

const form = createForm({
  root: document.querySelector('#door-form'),
  onChange: (change) => update({ ...door, ...change }),
});
const scene = createScene({ root: document.querySelector('.scene'), onKnock: knock });
const order = createOrder({ root: document.querySelector('.order'), translate });
const knockButton = document.querySelector('#knock');

function update(next) {
  door = normalizeDoor(next);
  history.replaceState(null, '', `#${encodeDoor(door)}`);
  render();
}

function describe(price) {
  const extras = door.extras.map((name) => translate(`extra_${name}`)).join(', ') || translate('no_extras');
  return [
    [translate('paint'), translate(`paint_${door.paint}`)],
    [translate('film'), translate(`film_${door.film}`)],
    [translate('handle'), translate(`handle_${door.handle}`)],
    [translate('opening'), translate(`opening_${door.opening}`)],
    [translate('width'), `${door.width} ${translate('cm')}`],
    [translate('height'), `${door.height} ${translate('cm')}`],
    [translate('extras'), extras],
    [translate('total'), formatPrice(price.total)],
  ];
}

function render() {
  const price = calculatePrice(door);
  form.render(door, { translate, formatPrice });
  scene.render(door, {
    paint: PAINTS[door.paint],
    film: FILMS[door.film],
    handle: HANDLES[door.handle],
    outsideHandle: handleSide(door.opening, false),
    insideHandle: handleSide(door.opening, true),
    labels: { outside: translate('scene_outside'), inside: translate('scene_inside') },
  });
  document.querySelector('[data-price]').textContent = formatPrice(price.total);
  order.render({
    lines: [
      [translate('price_base'), formatPrice(price.base)],
      [translate('price_size'), formatPrice(price.size)],
      ...door.extras.map((name) => [translate(`extra_${name}`), formatPrice(EXTRAS[name])]),
    ],
    total: formatPrice(price.total),
    details: describe(price),
    link: `${location.origin}${location.pathname}#${encodeDoor(door)}`,
  });
  renderKnockButton();
}

function renderKnockButton() {
  const key = scene.isOpen() ? 'close' : door.extras.includes('doorbell') ? 'ring' : 'knock';
  knockButton.textContent = translate(key);
}

function knock() {
  clearTimeout(openTimer);
  if (scene.isOpen()) {
    scene.close();
    renderKnockButton();
    return;
  }
  (door.extras.includes('doorbell') ? playBell : playKnock)();
  scene.shake();
  openTimer = setTimeout(() => {
    scene.open();
    renderKnockButton();
  }, OPEN_DELAY_MS);
}

knockButton.addEventListener('click', knock);
document.querySelector('#surprise').addEventListener('click', () => {
  update({
    paint: pick(Object.keys(PAINTS)),
    film: pick(Object.keys(FILMS)),
    handle: pick(Object.keys(HANDLES)),
    opening: pick(['left', 'right']),
    width: 60 + Math.floor(Math.random() * 13) * 5,
    height: 180 + Math.floor(Math.random() * 13) * 5,
    extras: Object.keys(EXTRAS).filter(() => Math.random() < 0.5),
  });
});
addEventListener('hashchange', () => {
  door = decodeDoor(location.hash);
  render();
});

createDesignPrompt({ translate });
render();
