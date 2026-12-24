import { makePdf } from './domain/pdf-file.js';

// A4 at 200 dots per inch.
const SHEET = { width: 1654, height: 2339, side: 120 };
const INK = '#141a3a';
const MUTED = '#474d6b';
const PLATE = '#1b3fae';
const LINE = '#d5d9e6';
const DISPLAY = 'Unbounded, sans-serif';
const TEXT = 'Onest, sans-serif';

/**
 * One page. `picture`, `total`, `dealer`, `note` and `link` may be missing. A row is [label, value];
 * a row without a value is a heading. Rows get closer to each other when there are many of them.
 */
function drawSheet({ picture, name, title, date, rows, total, dealer, note, link }) {
  const canvas = document.createElement('canvas');
  canvas.width = SHEET.width;
  canvas.height = SHEET.height;
  const context = canvas.getContext('2d');
  const right = SHEET.width - SHEET.side;
  const inner = right - SHEET.side;
  const write = (text, x, y, font, { color = INK, align = 'left', width = inner } = {}) => {
    Object.assign(context, { font, fillStyle: color, textAlign: align });
    context.fillText(text, x, y, width);
  };
  const row = ([label, value], y, weight, size, color) => {
    context.font = `${weight} ${size}px ${TEXT}`;
    // A long value gets smaller instead of running over the label.
    let small = size;
    const labelWidth = Math.min(context.measureText(label).width, inner * 0.7);
    while (small > 18 && context.measureText(value).width > inner - labelWidth - 40) context.font = `${weight} ${--small}px ${TEXT}`;
    const valueWidth = context.measureText(value).width;
    write(value, right, y, context.font, { align: 'right' });
    write(label, SHEET.side, y, `${weight} ${size}px ${TEXT}`, { color, width: inner - valueWidth - 40 });
  };

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, SHEET.width, SHEET.height);

  context.font = `700 46px ${DISPLAY}`;
  const plate = context.measureText(name).width + 72;
  context.fillStyle = PLATE;
  context.beginPath();
  context.roundRect(SHEET.side, 100, plate, 100, 26);
  context.fill();
  write(name, SHEET.side + 36, 167, `700 46px ${DISPLAY}`, { color: '#ffffff' });
  write(date, right, 164, `500 32px ${TEXT}`, { color: MUTED, align: 'right' });

  let y = 330;
  if (picture) {
    const pictureHeight = (inner * picture.height) / picture.width;
    context.save();
    context.beginPath();
    context.roundRect(SHEET.side, 240, inner, pictureHeight, 32);
    context.clip();
    context.drawImage(picture, SHEET.side, 240, inner, pictureHeight);
    context.restore();
    y = 240 + pictureHeight + 96;
  }
  write(title, SHEET.side, y, `700 42px ${DISPLAY}`);
  y += 66;

  const below = (total ? 80 : 0) + (dealer ? 58 : 0) + (note ? 62 : 0) + (link ? 54 : 0) + 70;
  const step = Math.min(58, (SHEET.height - y - below) / rows.length);
  const size = Math.round(Math.min(32, step * 0.56));
  for (const item of rows) {
    if (item.length === 1) write(item[0], SHEET.side, y, `700 ${size + 2}px ${TEXT}`);
    else row(item, y, 500, size, MUTED);
    context.fillStyle = LINE;
    context.fillRect(SHEET.side, y + step * 0.3, inner, 2);
    y += step;
  }
  if (total) {
    y += 22;
    row(total, y, 700, 46, INK);
    y += 58;
  }
  if (dealer) {
    row(dealer, y, 500, 32, MUTED);
    y += 58;
  }
  if (note) {
    write(note, SHEET.side, y, `400 28px ${TEXT}`, { color: MUTED });
    y += 54;
  }
  if (!link) return { canvas };
  write(link.text, SHEET.side, y, `600 30px ${TEXT}`, { color: PLATE });
  const linkWidth = context.measureText(link.text).width;
  context.fillRect(SHEET.side, y + 7, linkWidth, 3);
  const box = [SHEET.side / SHEET.width, (y - 34) / SHEET.height, (SHEET.side + linkWidth) / SHEET.width, (y + 14) / SHEET.height];
  return { canvas, link: { url: link.url, box } };
}

/** Pages are drawn in the browser: a sheet may show the door from both sides, rows, the total and the dealer price. */
export async function createPdfFile({ title, sheets, fileName }) {
  // Fonts of a canvas are not loaded by themselves.
  const text = JSON.stringify(sheets.map(({ picture, ...sheet }) => sheet));
  await Promise.all(['700 46px Unbounded', '400 32px Onest'].map((font) => document.fonts.load(font, text)));
  const pages = [];
  for (const sheet of sheets) {
    const { canvas, link } = drawSheet(sheet);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    if (!blob) throw new Error('The page was not drawn');
    pages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height, link });
  }
  return new File([makePdf({ title, pages })], fileName, { type: 'application/pdf' });
}
