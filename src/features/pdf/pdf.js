import { makePdf } from './domain/pdf-file.js';

// A4 at 200 dots per inch.
const SHEET = { width: 1654, height: 2339, side: 120 };
const INK = '#141a3a';
const MUTED = '#474d6b';
const PLATE = '#1b3fae';
const LINE = '#d5d9e6';
const DISPLAY = 'Unbounded, sans-serif';
const TEXT = 'Onest, sans-serif';

function drawSheet({ picture, name, title, date, rows, total, dealer, note, linkText, url }) {
  const canvas = document.createElement('canvas');
  canvas.width = SHEET.width;
  canvas.height = SHEET.height;
  const context = canvas.getContext('2d');
  const right = SHEET.width - SHEET.side;
  const inner = right - SHEET.side;
  const write = (text, x, y, font, { color = INK, align = 'left' } = {}) => {
    Object.assign(context, { font, fillStyle: color, textAlign: align });
    context.fillText(text, x, y, inner);
  };
  const row = ([label, value], y, font, color) => {
    write(label, SHEET.side, y, font, { color });
    // A long list of extras gets smaller instead of running over the label.
    const free = inner - context.measureText(label).width - 40;
    let size = Number(font.match(/(\d+)px/)[1]);
    context.font = font;
    while (size > 20 && context.measureText(value).width > free) context.font = font.replace(/\d+px/, `${--size}px`);
    write(value, right, y, context.font, { align: 'right' });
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

  const pictureHeight = (inner * picture.height) / picture.width;
  context.save();
  context.beginPath();
  context.roundRect(SHEET.side, 240, inner, pictureHeight, 32);
  context.clip();
  context.drawImage(picture, SHEET.side, 240, inner, pictureHeight);
  context.restore();

  let y = 240 + pictureHeight + 96;
  write(title, SHEET.side, y, `700 42px ${DISPLAY}`);
  y += 66;
  for (const item of rows) {
    row(item, y, `500 32px ${TEXT}`, MUTED);
    context.fillStyle = LINE;
    context.fillRect(SHEET.side, y + 18, inner, 2);
    y += 58;
  }
  y += 22;
  row(total, y, `700 46px ${TEXT}`, INK);
  y += 58;
  row(dealer, y, `500 32px ${TEXT}`, MUTED);
  y += 62;
  write(note, SHEET.side, y, `400 28px ${TEXT}`, { color: MUTED });
  y += 54;
  write(linkText, SHEET.side, y, `600 30px ${TEXT}`, { color: PLATE });
  const linkWidth = context.measureText(linkText).width;
  context.fillRect(SHEET.side, y + 7, linkWidth, 3);
  return {
    canvas,
    link: {
      url,
      box: [SHEET.side / SHEET.width, (y - 34) / SHEET.height, (SHEET.side + linkWidth) / SHEET.width, (y + 14) / SHEET.height],
    },
  };
}

/** One page: the door from both sides, the choices, the total and the dealer price. Made in the browser. */
export async function createPdfFile(sheet, fileName) {
  const text = [sheet.name, sheet.title, sheet.date, sheet.note, sheet.linkText, ...sheet.rows.flat(), ...sheet.total, ...sheet.dealer].join(' ');
  // Fonts of a canvas are not loaded by themselves.
  await Promise.all([`700 46px Unbounded`, `400 32px Onest`].map((font) => document.fonts.load(font, text)));
  const { canvas, link } = drawSheet(sheet);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  if (!blob) throw new Error('The page was not drawn');
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  const pdf = makePdf({ jpeg, width: canvas.width, height: canvas.height, title: sheet.title, link });
  return new File([pdf], fileName, { type: 'application/pdf' });
}
