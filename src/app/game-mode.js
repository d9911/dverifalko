import { EXTRAS, FILMS, HANDLES, MODELS, PAINTS, calculatePrice, normalizeDoor } from '../features/configurator/domain/door.js';
import { decodeDoor, encodeDoor } from '../features/configurator/domain/door-link.js';
import { RESIDENTS } from '../features/door-scene/residents.js';
import { createGuests } from '../features/guests/guests.js';
import { playBell, playKnock } from '../features/knock/sound.js';
import { createOrder } from '../features/order/order.js';
import { createPdfFile } from '../features/pdf/pdf.js';
import { createSaved } from '../features/saved/saved.js';
import { storage } from '../shared/storage.js';
import { getLook, getToday } from './door-look.js';

const DOOR_KEY = 'doors.door';
const OPEN_DELAY_MS = 520;
const PICTURE_HEIGHT = 1100;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const getPrice = (name) => {
  const [group, ...rest] = name.split('-');
  return { model: MODELS, extra: EXTRAS }[group][rest.join('-')];
};

/** Build a door, knock on it and meet the residents. */
export function createGameMode({ form, scene, language, stats, showPrice, setHash, getLink }) {
  const { translate, formatPrice } = language;
  const knockButton = document.querySelector('#knock');
  let door = decodeDoor(storage.get(DOOR_KEY) ?? '');
  let openTimer;

  const guests = createGuests({ root: document.querySelector('.guests'), residents: RESIDENTS, translate });
  const order = createOrder({ root: document.querySelector('.order'), translate, makePdf, onTake: takeDoor });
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

  function takeDoor() {
    saved.add();
    stats.add('files');
  }

  function change(next) {
    door = normalizeDoor({ ...door, ...next });
    storage.set(DOOR_KEY, encodeDoor(door));
    enter();
  }

  function enter() {
    setHash(encodeDoor(door));
    render();
  }

  function describe() {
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
    ];
  }

  async function makePdf() {
    const price = calculatePrice(door);
    const sheet = {
      name: translate('site_title'),
      title: translate('order_title'),
      date: getToday(),
      rows: describe(),
      total: [translate('total'), formatPrice(price.total)],
      dealer: [translate('dealer'), formatPrice(price.dealer)],
      note: translate('demo_note'),
      link: { text: translate('pdf_link'), url: getLink(encodeDoor(door)) },
    };
    const fileName = `door-${door.width}x${door.height}.pdf`;
    const picture = await scene.paint(scene.snapshot(), PICTURE_HEIGHT);
    return createPdfFile({ title: sheet.title, sheets: [{ ...sheet, picture }], fileName });
  }

  function render() {
    const price = calculatePrice(door);
    form.render(door, { translate, formatPrice, getPrice });
    scene.render(door, getLook(door, translate));
    showPrice(formatPrice(price.total));
    order.render({
      lines: [
        [translate('price_base'), formatPrice(price.base)],
        [translate('price_size'), formatPrice(price.size)],
        ...(price.model ? [[translate('price_model'), formatPrice(price.model)]] : []),
        ...door.extras.map((name) => [translate(`extra_${name}`), formatPrice(EXTRAS[name])]),
      ],
      total: formatPrice(price.total),
      details: describe(),
      link: getLink(encodeDoor(door)),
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
      // The visitor may have left for the calculator in the meantime.
      if (knockButton.hidden) return;
      scene.open();
      guests.meet(guest);
      stats.meet(guest);
      renderKnockButton();
    }, OPEN_DELAY_MS);
  }

  knockButton.addEventListener('click', knock);
  document.querySelector('#surprise').addEventListener('click', () => {
    stats.add('random');
    change({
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

  return {
    change,
    enter,
    knock,
    render,
    forgetGuests: guests.forget,
    /** A page without an address opens the last door of the visitor. */
    open(hash) {
      if (hash.length > 1) door = decodeDoor(hash);
      render();
    },
  };
}
