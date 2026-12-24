const PAINT = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'opacity'];
const STRIPE = { width: 14, step: 40 };

/** color-mix() is computed to color(srgb …), which SVG images do not read everywhere. */
function toRgb(color) {
  const parts = color.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/);
  if (!parts) return color;
  const [red, green, blue] = parts.slice(1, 4).map((part) => Math.round(Number(part) * 255));
  return `rgba(${red}, ${green}, ${blue}, ${parts[4] ?? 1})`;
}

/** An SVG image knows nothing about the styles of the page, so every shape takes its colours along. */
function copySvg(svg) {
  const copy = svg.cloneNode(true);
  const originals = svg.querySelectorAll('*');
  copy.querySelectorAll('*').forEach((node, index) => {
    const style = getComputedStyle(originals[index]);
    for (const name of PAINT) node.setAttribute(name, toRgb(style.getPropertyValue(name)));
  });
  copy.querySelector('.resident')?.remove();
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return copy;
}

/** Remembers both sides at this very moment, so the page may change while the picture is being painted. */
export function takeSnapshot(sides) {
  document.documentElement.classList.add('is-still');
  const snapshot = sides.map((svg) => {
    const wall = getComputedStyle(svg.parentElement);
    return { copy: copySvg(svg), color: toRgb(wall.backgroundColor), hasPaper: wall.backgroundImage !== 'none' };
  });
  document.documentElement.classList.remove('is-still');
  return snapshot;
}

async function toImage(copy, width, height) {
  copy.setAttribute('width', width);
  copy.setAttribute('height', height);
  const image = new Image(width, height);
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error('The door was not drawn'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  });
  return image;
}

export async function paintSnapshot(snapshot, view, height) {
  const width = Math.round((height * view.width) / view.height);
  const canvas = document.createElement('canvas');
  canvas.width = width * snapshot.length;
  canvas.height = height;
  const context = canvas.getContext('2d');
  for (const [index, { copy, color, hasPaper }] of snapshot.entries()) {
    const left = index * width;
    context.fillStyle = color;
    context.fillRect(left, 0, width, height);
    if (hasPaper) {
      const unit = height / 800;
      context.fillStyle = 'rgba(255, 255, 255, 0.16)';
      for (let x = 0; x < width; x += STRIPE.step * unit) context.fillRect(left + x, 0, STRIPE.width * unit, height);
    }
    context.drawImage(await toImage(copy, width, height), left, 0, width, height);
  }
  return canvas;
}
