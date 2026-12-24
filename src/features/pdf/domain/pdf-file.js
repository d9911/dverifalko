// A PDF of one A4 page with one JPEG picture and one link. No browser APIs here.
export const PAGE = { width: 595, height: 842 };

const encoder = new TextEncoder();
const utf16 = (text) => `<FEFF${Array.from({ length: text.length }, (_, index) => text.charCodeAt(index).toString(16).padStart(4, '0')).join('')}>`;
const literal = (text) => `(${text.replace(/[\\()]/g, '\\$&')})`;

/** `link.box` is [left, top, right, bottom] in parts of the page from 0 to 1. */
export function makePdf({ jpeg, width, height, title, link }) {
  const [left, top, right, bottom] = link.box;
  const box = [left * PAGE.width, (1 - bottom) * PAGE.height, right * PAGE.width, (1 - top) * PAGE.height].map((value) => value.toFixed(1)).join(' ');
  const content = `q ${PAGE.width} 0 0 ${PAGE.height} 0 0 cm /Page Do Q`;
  const objects = [
    ['<< /Type /Catalog /Pages 2 0 R >>'],
    ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
    [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /XObject << /Page 5 0 R >> >> /Contents 4 0 R /Annots [6 0 R] >>`],
    [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`],
    [
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      jpeg,
      '\nendstream',
    ],
    [`<< /Type /Annot /Subtype /Link /Rect [${box}] /Border [0 0 0] /A << /S /URI /URI ${literal(encodeURI(decodeURI(link.url)))} >> >>`],
    [`<< /Title ${utf16(title)} >>`],
  ];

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
  write(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${table}\n%%EOF\n`);

  const file = new Uint8Array(size);
  let position = 0;
  for (const chunk of chunks) {
    file.set(chunk, position);
    position += chunk.length;
  }
  return file;
}
