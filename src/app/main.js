// Features do not import each other; this file is the only place where they meet.
import { EXTRAS, FILMS, HANDLES, MODELS, PAINTS, calculatePrice, handleSide, normalizeDoor } from '../features/configurator/domain/door.js';
import { decodeDoor, encodeDoor } from '../features/configurator/domain/door-link.js';
import { createForm } from '../features/configurator/ui/form.js';
import { createDesignPrompt } from '../features/design-prompt/design-prompt.js';
import { RESIDENTS } from '../features/door-scene/residents.js';
import { createScene } from '../features/door-scene/scene.js';
import { createGuests } from '../features/guests/guests.js';
import { playBell, playKnock } from '../features/knock/sound.js';
import { createLanguage } from '../features/language/language.js';
import { createOrder } from '../features/order/order.js';
import { createPdfFile } from '../features/pdf/pdf.js';
import { createSaved } from '../features/saved/saved.js';
import { createTheme } from '../features/theme/theme.js';

const OPEN_DELAY_MS = 520;
const PICTURE_HEIGHT = 1100;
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
const guests = createGuests({ root: document.querySelector('.guests'), residents: RESIDENTS, translate });
const order = createOrder({ root: document.querySelector('.order'), translate, makePdf, onTake: () => saved.add() });
const saved = createSaved({
  root: document.querySelector('.saved'),
  translate,
  getCurrent: () => encodeDoor(door),
  describe(link) {
    const item = decodeDoor(link);
    return {
      film: FILMS[item.film],
      paint: PAINTS[item.paint],
      size: `${item.width} × ${item.height} ${translate('cm')}`,
      price: formatPrice(calculatePrice(item).total),
    };
  },
});
const knockButton = document.querySelector('#knock');

function update(next) {
  door = normalizeDoor(next);
  history.replaceState(null, '', `#${encodeDoor(door)}`);
  render();
}

const getLink = () => `${location.origin}${location.pathname}#${encodeDoor(door)}`;

function describe(price) {
  const extras = door.extras.map((name) => translate(`extra_${name}`)).join(', ') || translate('no_extras');
  return [
    [translate('paint'), translate(`paint_${door.paint}`)],
    [translate('film'), translate(`film_${door.film}`)],
    [translate('model'), translate(`model_${door.model}`)],
    [translate('handle'), translate(`handle_${door.handle}`)],
    [translate('opening'), translate(`opening_${door.opening}`)],
    [translate('width'), `${door.width} ${translate('cm')}`],
    [translate('height'), `${door.height} ${translate('cm')}`],
    [translate('extras'), extras],
    [translate('total'), formatPrice(price.total)],
  ];
}

async function makePdf() {
  const price = calculatePrice(door);
  const sheet = {
    name: translate('site_title'),
    title: translate('order_title'),
    date: new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'long' }).format(new Date()),
    rows: describe(price).slice(0, -1),
    total: [translate('total'), formatPrice(price.total)],
    dealer: [translate('dealer'), formatPrice(price.dealer)],
    note: translate('demo_note'),
    linkText: translate('pdf_link'),
    url: getLink(),
    picture: await scene.picture(PICTURE_HEIGHT),
  };
  return createPdfFile(sheet, `door-${door.width}x${door.height}.pdf`);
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
      ...(price.model ? [[translate('price_model'), formatPrice(price.model)]] : []),
      ...door.extras.map((name) => [translate(`extra_${name}`), formatPrice(EXTRAS[name])]),
    ],
    total: formatPrice(price.total),
    details: describe(price),
    link: getLink(),
  });
  guests.render();
  saved.render();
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
  const guest = guests.next();
  scene.shake(guest);
  openTimer = setTimeout(() => {
    scene.open();
    guests.meet(guest);
    renderKnockButton();
  }, OPEN_DELAY_MS);
}

knockButton.addEventListener('click', knock);
document.querySelector('#surprise').addEventListener('click', () => {
  update({
    paint: pick(Object.keys(PAINTS)),
    film: pick(Object.keys(FILMS)),
    model: pick(Object.keys(MODELS)),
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
for (const node of document.querySelectorAll('[data-current-year]')) {
  node.dateTime = node.textContent = new Date().getFullYear();
}
render();
