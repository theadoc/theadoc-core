// The theadoc letterforms: single round-capped strokes, drawn like the
// history-map icons. One unit is one pixel of a 24 px icon. Stroke width 2,
// baseline y=20, x-height 8 (bowls are circles of radius 4 centred on y=16),
// ascenders reach y=4.

export const STROKE = 2;
export const BASELINE = 20;
export const ASCENDER = 4;
/** Distance between two glyphs' outlines, and between words. */
export const GAP = 3;
export const SPACE = 8;
/** Baseline-to-baseline distance of stacked lines. */
export const LEADING = 22;

const bowl = 'M8 16a4 4 0 1 0-8 0a4 4 0 1 0 8 0';

/** Each glyph: its advance width (outline, without the stroke) and paths. */
export const glyphs = {
  t: { width: 6, paths: ['M2 5v11a4 4 0 0 0 4 4', 'M0 12h6'] },
  h: { width: 8, paths: ['M0 4v16', 'M0 16a4 4 0 0 1 8 0v4'] },
  e: { width: 8, paths: ['M0 16h8a4 4 0 1 0-1.17 2.83'] },
  a: { width: 8, paths: [bowl, 'M8 12v8'] },
  d: { width: 8, paths: [bowl, 'M8 4v16'] },
  o: { width: 8, paths: [bowl] },
  c: { width: 7, paths: ['M6.83 13.17a4 4 0 1 0 0 5.66'] },
  s: { width: 6, paths: ['M6 13.6C5.5 12.6 4.4 12 3 12 1.3 12 0 12.9 0 14c0 2.6 6 1.4 6 4 0 1.1-1.3 2-3 2-1.5 0-2.6-.6-3-1.5'] },
  u: { width: 8, paths: ['M0 12v4a4 4 0 0 0 8 0', 'M8 12v8'] },
  l: { width: 0, paths: ['M0 4v16'] },
};

/** Device marks, drawn to the ascender height (y 4–20) of the letters. */
export const devices = {
  phone: { width: 10, paths: ['M2 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2', 'M4 17h2'] },
  laptop: { width: 20, paths: ['M2 16V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10', 'M0 20h20'] },
};

/**
 * Lays out text as stroked paths. Lines are separated by "\n". A device name
 * in braces, such as "{phone}", inserts that mark as a glyph.
 * @returns {{ width: number, height: number, items: { x: number, y: number, paths: string[] }[] }}
 * The box covers the strokes, starting at the origin.
 */
export function layout(text) {
  const items = [];
  let width = 0;
  const lines = text.split('\n');
  lines.forEach((line, row) => {
    let x = 0;
    const tokens = line.match(/\{\w+\}|./g) ?? [];
    tokens.forEach((token, index) => {
      if (token === ' ') { x += SPACE - GAP; return; }
      const glyph = token.startsWith('{') ? devices[token.slice(1, -1)] : glyphs[token];
      if (!glyph) throw new Error(`No theadoc glyph for "${token}"`);
      items.push({ x: x + STROKE / 2, y: row * LEADING - (ASCENDER - STROKE / 2), paths: glyph.paths });
      x += glyph.width + (index < tokens.length - 1 ? GAP : 0);
    });
    width = Math.max(width, x);
  });
  return { width: width + STROKE, height: (lines.length - 1) * LEADING + BASELINE - ASCENDER + STROKE, items };
}

const round = (n) => +n.toFixed(2);
const group = (item, attributes = '') => `<g transform="translate(${round(item.x)} ${round(item.y)})"${attributes}>${item.paths.map((d) => `<path d="${d}" pathLength="1"/>`).join("")}</g>`;
const strokeAttributes = (color) => `fill="none" stroke="${color}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"`;

/** An SVG of the text, stroked in currentColor unless a colour is given. */
export function wordmark(text, { color = 'currentColor', label = text.replace(/\n/g, ' ').replace(/\{\w+\}/g, '').trim(), padding = 0 } = {}) {
  const box = layout(text);
  const w = round(box.width + 2 * padding);
  const h = round(box.height + 2 * padding);
  const body = box.items.map((item) => group({ ...item, x: item.x + padding, y: item.y + padding })).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}" ${strokeAttributes(color)}>${body}</svg>\n`;
}

/**
 * A square tile with the text centred in it, for favicons and app icons.
 * The tile is 32 units; the letters keep their stroke weight relative to it.
 */
export function tile(text, { background, color, size = 32, radius = 7, scale = 1.25, label = 'theadoc' }) {
  const box = layout(text);
  const ox = (size / scale - box.width) / 2;
  const oy = (size / scale - box.height) / 2;
  const body = box.items.map((item) => group({ ...item, x: item.x + ox, y: item.y + oy })).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${label}">`
    + `<rect width="${size}" height="${size}" rx="${radius}" fill="${background}"/>`
    + `<g transform="scale(${scale})" ${strokeAttributes(color)}>${body}</g></svg>\n`;
}

/**
 * A solid device silhouette with the text stroked into its screen, for the
 * app icons of theadoc-mobile and theadoc-desktop. 48 units square.
 */
export function deviceIcon(device, text, { color, ink, scale = device === 'phone' ? 1.3 : 1.5 }) {
  const box = layout(text);
  const size = 48;
  const shape = device === 'phone'
    ? { screen: { x: 11, y: 2, w: 26, h: 44 }, body: '<rect x="11" y="2" width="26" height="44" rx="6"/>', extra: `<path d="M21 40h6" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>`, centreY: 19 }
    : { screen: { x: 4, y: 7, w: 40, h: 28 }, body: '<rect x="4" y="7" width="40" height="28" rx="5"/>', extra: `<path d="M2 41h44" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`, centreY: 21 };
  const ox = (shape.screen.x + shape.screen.w / 2) / scale - box.width / 2;
  const oy = shape.centreY / scale - box.height / 2;
  const body = box.items.map((item) => group({ ...item, x: item.x + ox, y: item.y + oy })).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="theadoc">`
    + `<g fill="${ink}">${shape.body}</g>${shape.extra}`
    + `<g transform="scale(${scale})" ${strokeAttributes(color)}>${body}</g></svg>\n`;
}
