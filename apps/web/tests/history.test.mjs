import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { GAME_URL, HISTORY_PATH, historyMetadata } from '../lib/history.mjs';
import { MUSHROOM_ROWS, mushroomRects } from '../lib/pixel-mushroom.mjs';
import { buildLlmsTxt } from '../lib/llms.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const msgs = (l) => JSON.parse(read(`messages/${l}.json`));

test('T-030: copy aprobado en es y en, mismas claves', () => {
  const es = msgs('es').History, en = msgs('en').History;
  const keys = ['title', 'p1', 'p2', 'p3', 'notice', 'rotateHint', 'back', 'mushroom', 'frameTitle'];
  for (const k of keys) {
    assert.ok(es[k] && en[k], k);
  }
  assert.equal(es.title, 'Así empezó todo');
  assert.equal(en.title, 'Where it all began');
  assert.match(es.notice, /no está afiliado, patrocinado ni respaldado por Nintendo\.$/);
  assert.match(en.notice, /not affiliated with, sponsored or endorsed by Nintendo\.$/);
  assert.equal(es.mushroom, es.title);
  assert.equal(en.mushroom, en.title);
});

test('T-030: metadata noindex y canonical propio, sin heredar el canonical de la home', () => {
  const m = historyMetadata({ locale: 'es', title: 'Así empezó todo' });
  assert.equal(m.robots.index, false);
  assert.equal(m.alternates.canonical, '/es/history');
  assert.equal(m.title, 'Así empezó todo');
});

test('T-030: la página usa historyMetadata y 404 en locale inválido', () => {
  const file = 'app/[locale]/history/page.jsx';
  assert.ok(existsSync(join(root, file)), file);
  const src = read(file);
  assert.match(src, /historyMetadata\(/);
  assert.match(src, /GAME_URL/);
  assert.match(src, /<iframe/);
  assert.match(src, /isLocale\(locale\)/);
});

test('T-030: oculta de buscadores y LLMs (sitemap, llms.txt, robots)', () => {
  assert.equal(HISTORY_PATH, '/history');
  assert.doesNotMatch(read('app/sitemap.js'), /history/i);
  assert.doesNotMatch(read('lib/llms.mjs'), /history/i);
  const txt = buildLlmsTxt({ projects: [], experiences: [], socials: [], description: 'x' });
  assert.doesNotMatch(txt, /history|MarioArkanoid/i);
  // noindex sólo funciona si el robot puede leer la página: robots.txt no la bloquea
  assert.doesNotMatch(read('app/robots.js'), /history/i);
});

test('T-030: el juego se embebe desde su URL pública', () => {
  assert.equal(GAME_URL, 'https://gabimaglia.github.io/MarioArkanoid/');
});

test('T-030: hongo pixel-art propio, grilla rectangular y con lunares', () => {
  const w = MUSHROOM_ROWS[0].length;
  for (const r of MUSHROOM_ROWS) assert.equal(r.length, w);
  assert.match(MUSHROOM_ROWS.join(''), /^[.orws]+$/);
  const rects = mushroomRects();
  assert.ok(rects.length > 20);
  for (const kind of ['o', 'r', 'w', 's']) assert.ok(rects.some((x) => x.kind === kind), kind);
});

test('T-030: el hongo del panel Proyectos enlaza a /history con nombre accesible', () => {
  const src = read('app/components/projects-panel.jsx');
  assert.match(src, /MushroomLink/);
  const link = read('app/components/mushroom-link.jsx');
  assert.match(link, /href="\/history"/);
  assert.match(link, /aria-label=\{label\}/);
  assert.match(link, /aria-hidden="true"/);
});

test('T-030: el middleware cubre /{locale}/history y el layout rechaza locales inválidos', () => {
  assert.match(read('middleware.js'), /\(es\|en\)\/:path\*/);
  assert.match(read('app/[locale]/layout.js'), /if \(!isLocale\(locale\)\) notFound\(\)/);
});

test('T-030: iframe a 100dvh en horizontal, leyenda debajo; hint sólo en vertical', () => {
  const css = read('app/globals.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /\.history-frame\s*\{[^}]*aspect-ratio/);
  assert.match(css, /@media \(orientation: landscape\) and \(max-height: 500px\)[\s\S]*?\.history-frame\s*\{[^}]*100dvh/);
  assert.match(css, /\.history-rotate\s*\{[^}]*display:\s*none/);
  assert.match(css, /@media \(orientation: portrait\) and \(max-width: 768px\)[\s\S]*?\.history-rotate\s*\{[^}]*display:\s*block/);
});

test('T-031: lámina montada con pie de figura, reusando work-plate-fig', () => {
  const src = read('app/[locale]/history/page.jsx');
  assert.match(src, /<figure className="history-plate"/);
  assert.match(src, /work-plate-fig/);
  assert.match(src, /Fig\. 00/);
  const es = msgs('es').History, en = msgs('en').History;
  assert.equal(es.figNote, 'Primer proyecto · Mario Arkanoid');
  assert.equal(en.figNote, 'First project · Mario Arkanoid');
  assert.ok(es.figTitle && en.figTitle);
  const css = read('app/globals.css');
  assert.match(css, /\.history-plate\s*\{[^}]*--mat/);
  // mobile y horizontal bajo: la lámina se desarma
  assert.match(css, /@media \(max-width: 768px\), \(max-height: 500px\)\s*\{\s*\.history-plate\s*\{\s*display: contents/);
});

test('T-031 QA#1: el margen de la lámina no colapsa fuera de main.history (sin franja de body)', () => {
  const css = read('app/globals.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /\.history\s*\{[^}]*display:\s*flow-root/);
});
