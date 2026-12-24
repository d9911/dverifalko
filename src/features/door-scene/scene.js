import { HOUSES } from './palettes.js';
import { paintSnapshot, takeSnapshot } from './picture.js';
import { RESIDENTS } from './residents.js';

const VIEW = { width: 320, height: 400, floor: 330 };
const FRAME = 4.5;
const FAR = 2000;

/** One scale for both sides. All lengths below are centimetres, so things near the door show its true size. */
const getScale = ({ width, height }) => Math.min(1.34, 296 / (height + 20), 300 / (width + 80));

/** The surface of the leaf. The middle of the glass is where the peephole goes, so the bars cross there. */
function drawSurface({ width: w, height: h, model }) {
  const inset = Math.min(12, w * 0.16);
  const upper = h * 0.42;
  const left = -w / 2 + inset + 2;
  const wide = w - 2 * inset - 4;
  const panel = (y, height) => `<rect class="panel" x="${left}" y="${y}" width="${wide}" height="${height}" rx="5"/>`;
  const film = `<rect class="leaf__film" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="2"/>`;
  const low = panel(-h + upper + 8, h - upper - inset - 8);
  if (model === 'planks') {
    const count = Math.max(3, Math.round(w / 15));
    const seams = Array.from({ length: count - 1 }, (_, index) => `M${-w / 2 + ((index + 1) * w) / count} ${-h + 2}V-2`).join('');
    const bar = (part) => `<rect class="bar" x="${-w / 2 + 4}" y="${-h * part - 6}" width="${w - 8}" height="12" rx="4"/>`;
    return `${film}<path class="seam" d="${seams}"/>${bar(0.86)}${bar(0.16)}`;
  }
  if (model === 'glass') {
    const top = -h + inset;
    const tall = upper - inset;
    const middle = -h * 0.76;
    return `
      <path class="leaf__film" fill-rule="evenodd" d="M${-w / 2} ${-h}h${w}v${h}h${-w}zM${left} ${top}v${tall}h${wide}v${-tall}z"/>
      <rect class="glass" x="${left}" y="${top}" width="${wide}" height="${tall}"/>
      <path class="glare" d="M${left} ${top + tall * 0.62}L${left + wide * 0.62} ${top}h${wide * 0.2}L${left} ${top + tall * 0.82}z"/>
      <rect class="leaf__film" x="-3.5" y="${top}" width="7" height="${tall}"/>
      <rect class="leaf__film" x="${left}" y="${middle - 3.5}" width="${wide}" height="7"/>
      <rect class="pane" x="${left}" y="${top}" width="${wide}" height="${tall}" rx="1"/>${low}`;
  }
  return `${film}${panel(-h + inset, upper - inset)}${low}`;
}

function drawLeaf(door, side, isInside) {
  const { width: w, height: h, extras } = door;
  const has = (name) => extras.includes(name);
  const toEdge = side === 'left' ? -1 : 1;
  const handleX = toEdge * (w / 2 - 8);
  const handleY = -Math.min(100, h * 0.5);
  const lever = `<rect class="metal" x="${handleX - 3}" y="${handleY - 8}" width="6" height="20" rx="3"/>
    <rect class="metal" x="${toEdge < 0 ? handleX - 2 : handleX - 14}" y="${handleY - 2.5}" width="16" height="5" rx="2.5"/>`;
  const set = `<rect class="metal" x="${handleX - 3.5}" y="${handleY - 30}" width="7" height="60" rx="3.5"/>
    <rect class="metal metal--low" x="${handleX - toEdge * 5 - 2}" y="${handleY - 24}" width="4" height="48" rx="2"/>`;
  const hinges = [0.1, 0.5, 0.9].map((part) => `<rect class="metal" x="${-toEdge * (w / 2) - 2.5}" y="${-h * part - 7}" width="5" height="14" rx="1.5"/>`);
  return `
    ${drawSurface(door)}
    ${has('handle-set') ? set : lever}
    ${has('lock') ? `<circle class="metal" cx="${handleX}" cy="${handleY - 42}" r="4.2"/><path class="keyhole" d="M${handleX - 1} ${handleY - 43}h2l.6 4h-3.2z"/>` : ''}
    ${has('peephole') ? `<circle class="metal" cx="0" cy="${-h * 0.76}" r="3.4"/><circle class="keyhole" cx="0" cy="${-h * 0.76}" r="${isInside ? 1 : 1.9}"/>` : ''}
    ${has('hinges') ? hinges.join('') : ''}`;
}

const pot = (x) => `<g transform="translate(${x} 0)">
  <path class="green-low" d="M0-24c-4-16-17-18-19-30 10 0 17 8 19 18 1-15-6-24-2-38 9 8 9 24 5 38 4-9 10-15 19-14-2 12-15 14-19 26z"/>
  <path class="pot" d="M-13-26h26l-4 26H-9z"/><rect class="pot pot--rim" x="-15" y="-30" width="30" height="7" rx="1.5"/></g>`;
const umbrella = (x) => `<g transform="translate(${x} 0)">
  <path class="stand" d="M-11-34h22l-3 34H-8z"/><path class="cloth" d="M-3-34l-3-44c0-4 12-4 12 0l-3 44z"/>
  <path class="stick" d="M0-80v-12c0-8 10-8 10-1"/></g>`;

/** Sizes in millimetres on dark labels, so they are readable on every wall. The width takes the place of the lamp. */
function drawSizes({ width: w, height: h, sizes }, toHandle) {
  const x = toHandle * (w / 2 + FRAME + 27);
  const y = -h - FRAME - 16;
  const label = (cx, cy, text, turn = '') => {
    const half = text.length * 2.9 + 5;
    return `<g transform="translate(${cx} ${cy})${turn}"><rect class="size-label" x="${-half}" y="-7.5" width="${2 * half}" height="15" rx="5"/>
      <text class="size-text" y="3.6" text-anchor="middle" font-size="10" font-weight="700" font-family="Onest, Arial, sans-serif">${text}</text></g>`;
  };
  return `<path class="size-line" d="M${x - 4} 0h8M${x} 0V${-h}M${x - 4} ${-h}h8M${-w / 2} ${y - 4}v8M${-w / 2} ${y}H${w / 2}M${w / 2} ${y - 4}v8"/>
    ${label(x, -h / 2, sizes.height, ' rotate(-90)')}${label(0, y, sizes.width)}`;
}

/** The second leaf of a wide door has no lock and no handle. */
function drawSecondLeaf(door, width, center) {
  return `<g transform="translate(${center} 0)">${drawSurface({ ...door, width })}<path class="seam" d="M${-width / 2} ${-door.height}V0M${width / 2} ${-door.height}V0"/></g>`;
}

function drawSide(door, side, isInside, resident) {
  const { width: w, height: h, extras } = door;
  const toHandle = side === 'left' ? -1 : 1;
  const hingeX = (-toHandle * w) / 2;
  const mainWidth = w * (door.mainLeaf ?? 1);
  const nearFrame = w / 2 + FRAME;
  const bellX = toHandle * (nearFrame + 11);
  const bellY = -Math.min(118, h * 0.62);
  return `
    <g transform="translate(${VIEW.width / 2} ${VIEW.floor}) scale(${getScale(door).toFixed(4)})">
      <rect class="dado" x="${-FAR}" y="-58" width="${2 * FAR}" height="58"/>
      <rect class="dado__edge" x="${-FAR}" y="-62" width="${2 * FAR}" height="5"/>
      <rect class="ground" x="${-FAR}" y="0" width="${2 * FAR}" height="${FAR}"/>
      ${isInside || door.sizes ? '' : `<path class="light" d="M${-w / 2 - 34} 0L-9 ${-h - 22}h18L${w / 2 + 34} 0z"/>`}
      <path class="shade" d="M${nearFrame - 4} ${-h - FRAME + 5}q12 3 12 12V0h-12z"/>
      <path class="frame" d="M${-nearFrame} 0V${-h}q0 ${-FRAME} ${FRAME} ${-FRAME}H${w / 2}q${FRAME} 0 ${FRAME} ${FRAME}V0z"/>
      <g clip-path="url(#${isInside ? 'in' : 'out'}-way)">
        <rect class="beyond" x="${-w / 2}" y="${-h}" width="${w}" height="${h}"/>
        <rect class="beyond__floor" x="${-w / 2}" y="-16" width="${w}" height="16"/>
        ${isInside ? `<circle class="sun" cx="${toHandle * w * 0.18}" cy="${-h * 0.72}" r="11"/>` : `<g transform="translate(${toHandle * w * 0.14} -3)"><g class="resident">${resident}</g></g>`}
      </g>
      <clipPath id="${isInside ? 'in' : 'out'}-way"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}"/></clipPath>
      ${mainWidth < w ? drawSecondLeaf(door, w - mainWidth, (toHandle * mainWidth) / 2) : ''}
      <g transform="translate(${hingeX} 0)"><g class="leaf leaf--${side}"><g transform="translate(${(toHandle * mainWidth) / 2} 0)">${drawLeaf({ ...door, width: mainWidth }, side, isInside)}</g></g></g>
      ${isInside ? `<path class="rug" d="M${-w / 2 - 6} 6h${w + 12}l12 16H${-w / 2 - 18}z"/>` : `<rect class="step" x="${-nearFrame - 6}" y="0" width="${2 * nearFrame + 12}" height="9" rx="3"/>`}
      ${isInside || door.sizes ? '' : `<path class="lamp" d="M-10 ${-h - 22}h20l-5-11H-5z"/><rect class="lamp" x="-1.5" y="${-h - 40}" width="3" height="9"/><circle class="bulb" cx="0" cy="${-h - 21}" r="4.5"/>`}
      ${!isInside && extras.includes('doorbell') ? `<rect class="bell" x="${bellX - 5}" y="${bellY - 9}" width="10" height="18" rx="3"/><circle class="metal" cx="${bellX}" cy="${bellY}" r="3"/>` : ''}
      ${isInside ? umbrella(-toHandle * (nearFrame + 22)) : pot(-toHandle * (nearFrame + 20))}
      ${!isInside && door.sizes ? drawSizes(door, toHandle) : ''}
    </g>`;
}

export function createScene({ root, onKnock }) {
  const outside = root.querySelector('[data-side="outside"]');
  const inside = root.querySelector('[data-side="inside"]');
  let visitor = 'cat';
  let shape = '';
  let current;

  for (const svg of [outside, inside]) {
    svg.setAttribute('viewBox', `0 0 ${VIEW.width} ${VIEW.height}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    svg.addEventListener('click', ({ target }) => {
      if (target.closest('.leaf, .beyond, .resident, .bell')) onKnock();
    });
  }

  function draw() {
    const { door, look } = current;
    outside.innerHTML = drawSide(door, look.outsideHandle, false, RESIDENTS[visitor]);
    inside.innerHTML = drawSide(door, look.insideHandle, true);
  }

  return {
    render(door, look) {
      current = { door, look };
      const house = HOUSES[door.film];
      const colors = { paint: look.paint, film: look.film, handle: look.handle, 'street-day': house.street, 'room-day': house.room };
      // The colours belong to the page: the controls take a tint of the street.
      for (const [name, color] of Object.entries(colors)) document.documentElement.style.setProperty(`--${name}`, color);
      outside.setAttribute('aria-label', look.labels.outside);
      inside.setAttribute('aria-label', look.labels.inside);
      // Only a new shape needs a new drawing; colours change smoothly in CSS.
      const nextShape = JSON.stringify([door.width, door.height, door.opening, door.extras, door.model, door.mainLeaf, door.sizes]);
      if (nextShape === shape) return;
      shape = nextShape;
      draw();
    },
    isOpen: () => root.classList.contains('is-open'),
    shake(resident) {
      visitor = resident;
      draw();
      root.classList.remove('is-knocked');
      void root.offsetWidth;
      root.classList.add('is-knocked');
    },
    open: () => root.classList.add('is-open'),
    /** Both sides of the closed door as they are now; `paint` turns the result into a canvas. */
    snapshot: () => takeSnapshot([outside, inside]),
    paint: (snapshot, height) => paintSnapshot(snapshot, VIEW, height),
    close: () => root.classList.remove('is-open', 'is-knocked'),
  };
}
