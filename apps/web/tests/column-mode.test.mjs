import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { COLUMN_QUERY, panelUnderStrip, stripSurface } from '../lib/column-mode.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, '../app/globals.css'), 'utf8');
const shell = readFileSync(join(here, '../app/components/portfolio-shell.jsx'), 'utf8');

// Bloque @media completo (llaves balanceadas) que arranca con la query dada
const mediaBlock = (query) => {
  const start = css.indexOf(`@media ${query} {`);
  assert.notEqual(start, -1, `falta @media ${query}`);
  let depth = 0;
  for (let i = css.indexOf('{', start); i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') { depth -= 1; if (depth === 0) return css.slice(start, i + 1); }
  }
  throw new Error('bloque sin cerrar');
};

test('COLUMN_QUERY: es la misma query que usa el CSS (JS y CSS no pueden divergir)', () => {
  assert.equal(COLUMN_QUERY, '(max-width: 768px), (max-height: 500px)');
  assert.ok(css.includes(`@media ${COLUMN_QUERY} {`));
});

test('CSS columna: apaga stage fijo, track horizontal, spacer y UI de progreso', () => {
  const b = mediaBlock(COLUMN_QUERY);
  assert.match(b, /#stage\s*\{[^}]*position:\s*static/);
  assert.match(b, /#track\s*\{[^}]*display:\s*block/);
  assert.match(b, /#spacer[^{]*\{[^}]*display:\s*none/);
  assert.match(b, /\.pbar[^{]*\{[^}]*display:\s*none/);
  assert.match(b, /\.counter[^{]*\{[^}]*display:\s*none/);
  assert.match(b, /\.hint[^{]*\{[^}]*display:\s*none/);
  assert.match(b, /\.pll-back[^{]*\{[^}]*transform:\s*none/);
});

test('CSS columna: reveal es fade sin desplazamiento (ADR-004: sigue siendo .reveal la única capa)', () => {
  const b = mediaBlock(COLUMN_QUERY);
  assert.match(b, /\.reveal\s*\{[^}]*opacity:\s*0/);
  assert.match(b, /\.reveal\.in-view[^{]*\{[^}]*opacity:\s*1/);
  assert.match(b, /\.reveal\s*\{[^}]*transform:\s*none/);
  assert.match(b, /animation:\s*none/);
});

test('CSS columna: franja fija con fondo propio y hero de al menos la primera pantalla (svh)', () => {
  const b = mediaBlock(COLUMN_QUERY);
  assert.match(b, /\.strip\s*\{[^}]*position:\s*fixed/);
  assert.match(b, /var\(--strip-bg/);
  assert.match(b, /min-height:\s*100svh/);
});

test('CSS fuera de la columna: la franja no existe en desktop', () => {
  assert.match(css, /\.strip\s*\{[^}]*display:\s*none/);
});

test('shell: en columna no monta wheel/touch (sólo el motor horizontal los monta) y usa matchMedia(COLUMN_QUERY)', () => {
  assert.match(shell, /COLUMN_QUERY/);
  assert.match(shell, /matchMedia\(COLUMN_QUERY\)/);
  assert.match(shell, /IntersectionObserver/);
  const col = shell.slice(shell.indexOf('const mountColumn'), shell.indexOf('const mountHorizontal'));
  assert.ok(col.length > 100, 'mountColumn debe existir antes de mountHorizontal');
  assert.doesNotMatch(col, /wheel|touchstart|touchmove|addEventListener\("scroll"/);
});

test('panelUnderStrip: elige el panel que cubre la línea media de la franja', () => {
  const rects = [
    { top: -900, bottom: 100 },
    { top: 100, bottom: 800 },
    { top: 800, bottom: 1500 },
  ];
  assert.equal(panelUnderStrip(rects, 28), 0);
  assert.equal(panelUnderStrip(rects, 100), 1); // el seam pertenece al de abajo
  assert.equal(panelUnderStrip(rects, 900), 2);
});

test('panelUnderStrip: sin cobertura (fuera del documento) -> el más cercano, nunca -1', () => {
  assert.equal(panelUnderStrip([{ top: 50, bottom: 200 }], 10), 0);
  assert.equal(panelUnderStrip([{ top: -500, bottom: -10 }, { top: -10, bottom: -5 }], 10), 1);
});

test('stripSurface: fondo según clase de superficie', () => {
  assert.deepEqual(stripSurface('panel p-ink'), { bg: 'var(--ink)' });
  assert.deepEqual(stripSurface('panel p-accent'), { bg: 'var(--accent)' });
  assert.deepEqual(stripSurface('panel p-paper'), { bg: 'var(--paper)' });
  assert.deepEqual(stripSurface(''), { bg: 'var(--paper)' });
});

test('T-033: sin scripting el .reveal es visible (opacity 1, sin transform), al final del CSS para ganar a la columna', () => {
  const b = mediaBlock('(scripting: none)');
  assert.match(b, /\.reveal\s*\{[^}]*opacity:\s*1\s*;/);
  assert.match(b, /\.reveal\s*\{[^}]*transform:\s*none\s*;/);
  assert.ok(css.indexOf('@media (scripting: none) {') > css.indexOf('@media (prefers-reduced-motion: reduce) {'));
  assert.ok(css.indexOf('@media (scripting: none) {') > css.indexOf(`@media ${COLUMN_QUERY} {`));
});

test('T-033: desktop sin scripting apila los panels (el track horizontal no se mueve sin JS)', () => {
  const b = mediaBlock('(scripting: none) and (min-width: 769px) and (min-height: 501px)');
  assert.match(b, /#stage\s*\{[^}]*position:\s*static/);
  assert.match(b, /#track\s*\{[^}]*display:\s*block/);
  assert.match(b, /\.panel\s*\{[^}]*height:\s*auto/);
});

test('T-033 QA#1: sin scripting el chrome (logo + switch) no queda fijo sobre paneles oscuros', () => {
  const b = mediaBlock('(scripting: none) and (min-width: 769px) and (min-height: 501px)');
  assert.match(b, /\.frame--tl,\s*\.frame--tr\s*\{[^}]*position:\s*absolute/);
});
