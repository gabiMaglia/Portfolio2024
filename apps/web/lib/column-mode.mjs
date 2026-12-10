// ADR-007: en celulares el portfolio es una columna con scroll nativo.
// Esta query es la fuente de verdad en JS; globals.css repite el mismo texto (lo verifica un test).
export const COLUMN_QUERY = '(max-width: 768px), (max-height: 500px)';

// Panel que queda bajo la línea media de la franja fija. En el seam gana el de abajo.
// Fuera del documento (rubber-band) cae al más cercano: nunca devuelve -1.
export const panelUnderStrip = (rects, y) => {
  const hit = rects.findIndex((r) => r.top <= y && y < r.bottom);
  if (hit >= 0) return hit;
  let best = 0;
  let bestDist = Infinity;
  rects.forEach((r, i) => {
    const dist = y < r.top ? r.top - y : y - r.bottom;
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  return best;
};

// Fondo de la franja = superficie del panel (la tinta del texto sale del data-ui del panel)
export const stripSurface = (className) => {
  if (/\bp-ink\b/.test(className)) return { bg: 'var(--ink)' };
  if (/\bp-accent\b/.test(className)) return { bg: 'var(--accent)' };
  return { bg: 'var(--paper)' };
};
