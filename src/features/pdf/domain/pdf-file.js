// A PDF of A4 pages; every page is one JPEG picture and may have one link. No browser APIs here.
export const PAGE = { width: 595, height: 842 };

const encoder = new TextEncoder();
const utf16 = (text) => `<FEFF${Array.from({ length: text.length }, (_, index) => text.charCodeAt(index).toString(16).padStart(4, '0')).join('')}>`;
const literal = (text) => `(${text.replace(/[\\()]/g, '\\$&')})`;
const toUri = (url) => new URL(url).href;

function toBox([left, top, right, bottom]) {
  return [left * PAGE.width, (1 - bottom) * PAGE.height, right * PAGE.width, (1 - top) * PAGE.height].map((value) => value.toFixed(1)).join(' ');
}

/** `link.box` is [left, top, right, bottom] in parts of the page from 0 to 1. */
export function makePdf({ title, pages }) {
  const objects = [];
  // Objects 1 to 3 are the catalogue, the list of pages and the title; every page adds three or four more.
  const add = (...parts) => objects.push(parts) + 3;
  const kids = pages.map(({ jpeg, width, height, link }) => {
    const content = `q ${PAGE.width} 0 0 ${PAGE.height} 0 0 cm /Page Do Q`;
    const contentId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    const imageId = add(
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      jpeg,
      '\nendstream',
    );
    const linkId = link && add(`<< /Type /Annot /Subtype /Link /Rect [${toBox(link.box)}] /Border [0 0 0] /A << /S /URI /URI ${literal(toUri(link.url))} >> >>`);
    return add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /XObject << /Page ${imageId} 0 R >> >> /Contents ${contentId} 0 R${linkId ? ` /Annots [${linkId} 0 R]` : ''} >>`,
    );
  });
  objects.unshift(
    ['<< /Type /Catalog /Pages 2 0 R >>'],
    [`<< /Type /Pages /Kids [${kids.map((id) => `${id} 0 R`).join(' ')}] /Count ${kids.length} >>`],
    [`<< /Title ${utf16(title)} >>`],
  );

  const chunks = [];
  let size = 0;
  const write = (chunk) => {
    const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk;
    chunks.push(bytes);
    size += bytes.length;
  };
  write('%PDF-1.4\n');
  const offsets = objects.map((parts, index) => {
    const offset = size;
    write(`${index + 1} 0 obj\n`);
    parts.forEach(write);
    write('\nendobj\n');
    return offset;
  });
  const table = size;
  write(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (const offset of offsets) write(`${String(offset).padStart(10, '0')} 00000 n \n`);
  write(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${table}\n%%EOF\n`);

  const file = new Uint8Array(size);
  let position = 0;
  for (const chunk of chunks) {
    file.set(chunk, position);
    position += chunk.length;
  }
  return file;
}
