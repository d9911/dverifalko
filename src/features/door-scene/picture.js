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
async function toImage(svg, width, height) {
  const copy = svg.cloneNode(true);
  const originals = svg.querySelectorAll('*');
  copy.querySelectorAll('*').forEach((node, index) => {
    const style = getComputedStyle(originals[index]);
    for (const name of PAINT) node.setAttribute(name, toRgb(style.getPropertyValue(name)));
  });
  copy.querySelector('.resident')?.remove();
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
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

export async function paintScene(sides, view, height) {
  const width = Math.round((height * view.width) / view.height);
  const canvas = document.createElement('canvas');
  canvas.width = width * sides.length;
  canvas.height = height;
  const context = canvas.getContext('2d');
  for (const [index, svg] of sides.entries()) {
    const wall = getComputedStyle(svg.parentElement);
    const left = index * width;
    context.fillStyle = toRgb(wall.backgroundColor);
    context.fillRect(left, 0, width, height);
    if (wall.backgroundImage !== 'none') {
      const unit = height / 800;
      context.fillStyle = 'rgba(255, 255, 255, 0.16)';
      for (let x = 0; x < width; x += STRIPE.step * unit) context.fillRect(left + x, 0, STRIPE.width * unit, height);
    }
    context.drawImage(await toImage(svg, width, height), left, 0, width, height);
  }
  return canvas;
}
