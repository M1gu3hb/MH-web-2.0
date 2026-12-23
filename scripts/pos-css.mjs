/**
 * Los estilos del punto de venta, para la página.
 *
 *   node scripts/pos-css.mjs      (después de scripts/traer-pos.mjs, o al usar clases nuevas de Tailwind en src/pos)
 *
 * 1. `src/estilos/tokens.css`: las variables `--a-*` que salen de `tokens.ts`. Las usa todo el sitio.
 * 2. `src/pos/pos.css`: las hojas del punto de venta compiladas con Tailwind y ajustadas para vivir dentro de un escenario
 *    (`.mpos`): sus cortes por ancho y alto preguntan por el escenario (`@container`), no por la ventana, y lo que era de
 *    <html> o <body> es del escenario. Se genera aquí y se guarda en el repo: la página no necesita Tailwind para compilar.
 */
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import postcss from 'postcss';
import { compile, optimize } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pos = path.join(raiz, 'src/pos');

/* ── 1. Las variables ─────────────────────────────────────── */
const tmp = await mkdtemp(path.join(os.tmpdir(), 'tokens-'));
await build({ entryPoints: [path.join(pos, 'real/tokens.ts')], outfile: path.join(tmp, 't.mjs'), format: 'esm', bundle: true, logLevel: 'error' });
const T = await import(pathToFileURL(path.join(tmp, 't.mjs')).href);
// La malla de cada paleta, quieta y en CSS: es el fondo desde el primer cuadro, hasta que llega la viva (y sin WebGL, siempre).
await build({ entryPoints: [path.join(pos, 'real/fondo/malla.ts')], outfile: path.join(tmp, 'm.mjs'), format: 'esm', bundle: true, logLevel: 'error', alias: { '~/tokens': path.join(pos, 'real/tokens.ts') } });
const { ajustarColores, mallaCss } = await import(pathToFileURL(path.join(tmp, 'm.mjs')).href);
const quietas = Object.entries(T.PALETAS).flatMap(([id, p]) => ['light', 'dark'].map((t) => `[data-theme='${t}'][data-paleta='${id}']{--a-malla-quieta:${mallaCss(ajustarColores(p[t], { intensidad: 0.74, saturacion: 1 }))}}`));
// Los azules de la casa (src/lib/casa.js) salen de la misma máquina, en su propia hoja: el punto de venta no los conoce.
const { CASA, TINTAS, FUERZA } = await import(pathToFileURL(path.join(raiz, 'src/lib/casa.js')).href);
Object.assign(T.PALETAS, CASA);
const reglas = (o, pre = '') => Object.entries(o).map(([k, v]) => `--a-${pre}${k}:${v}`).join(';');
await writeFile(
  path.join(raiz, 'src/estilos/casa.css'),
  `/* Generado por scripts/pos-css.mjs desde src/lib/casa.js. No se edita a mano. */\n${['light', 'dark'].flatMap((t) => [
    `[data-theme=${t}][data-paleta^='casa-']{${reglas(TINTAS[t])}}`,
    ...Object.entries(CASA).map(([id, p]) => `[data-theme=${t}][data-paleta=${id}]{--a-papel:${p[t].papel};--a-acento:${p[t].acento};--a-acento-tinta:${p[t].acentoTinta};--a-sombra:${p[t].sombra};${reglas(T.materialPaleta(id, t), 'mat-')};--a-malla-quieta:${mallaCss(ajustarColores(p[t], { intensidad: FUERZA, saturacion: 1 }))}}`),
  ]).join('\n')}\n`,
);
const linear = Object.entries(T.RESORTES).map(([k, r]) => {
  const d = T.resorteDura(r), n = 36, p = [];
  for (let i = 0; i <= n; i++) p.push(i === n ? '1' : T.resorteEn(r, (i / n) * d).toFixed(4));
  return `--a-resorte-${k}:linear(${p.join(', ')})`;
});
const personal = '--a-transparencia:0.4;--a-desenfoque:18px;--a-borde-fuerza:0.6;--a-borde-grosor:1.5px;--a-relleno-fuerza:0.6;--a-fondo-intensidad:1;--a-fondo-saturacion:1;--a-cifra-peso:250;--a-cifra-dec:0.42;--a-cifra-mon:0.42';
await writeFile(
  path.join(raiz, 'src/estilos/tokens.css'),
  `/* Generado por scripts/pos-css.mjs desde src/pos/real/tokens.ts. No se edita a mano. */\n${T.tokensCss()}\n@supports (transition-timing-function: linear(0, 1)){:root{${linear.join(';')}}}\n:root{${personal}}\n${quietas.join('\n')}\n`,
);

/* ── 2. Las hojas ─────────────────────────────────────────── */
const base = path.join(pos, 'real/styles');
let hoja = await readFile(path.join(base, 'app.css'), 'utf8');
hoja = hoja
  .replace(/^@import '\.\/partes\/([\w-]+)\.css';$/gm, (t, f) => (existsSync(path.join(base, `partes/${f}.css`)) ? t : ''))
  .replace(/^@source .*$/gm, '')
  .replace("@import 'tailwindcss';", "@import 'tailwindcss' source(none);");
const compilador = await compile(hoja, { base, from: path.join(base, 'app.css'), onDependency() {} });
const escaner = new Scanner({ sources: ['real', 'web', 'vidrio', 'escenas'].map((d) => ({ base: path.join(pos, d), pattern: '**/*.{ts,tsx,jsx}', negated: false })) });
const css = optimize(compilador.build(escaner.scan()), { file: 'pos.css', minify: false }).code;

const arbol = postcss.parse(css);
const esMedida = (p) => /(width|height|orientation)/.test(p);
arbol.walkAtRules('media', (r) => {
  if (!esMedida(r.params) || /hover|pointer|prefers|print/.test(r.params)) return;
  r.name = 'container';
  const lista = r.params.split(',').map((x) => x.trim());
  r.params = `escena ${lista.length > 1 ? lista.map((x) => `(${x})`).join(' or ') : lista[0]}`;
});
const unidades = (v) => v.replace(/(-?[\d.]+)(?:d|s|l)?vh\b/g, '$1cqh').replace(/(-?[\d.]+)(?:d|s|l)?vw\b/g, '$1cqw');
arbol.walkDecls((d) => {
  if (/v[hw]\b/.test(d.value)) d.value = unidades(d.value);
});
arbol.walkRules((r) => {
  if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return;
  let capa = r.parent;
  while (capa && !(capa.type === 'atrule' && capa.name === 'layer')) capa = capa.parent;
  const deBase = capa?.params === 'base';
  r.selectors = r.selectors.map((s) => {
    if (deBase) {
      if (/^(html|:host)$/.test(s)) return '.mpos-nada';
      if (s === 'body') return '.mpos';
      if (/^::(before|after|backdrop|file-selector-button)/.test(s)) return `.mpos ${s}`;
      if (s.startsWith('::-webkit')) return `.mpos ${s}`;
      return s.startsWith('.mpos') ? s : `.mpos ${s}`;
    }
    return s
      .replace(/(^|[\s(,])(?:html|:root)(?=\[|:is\(\[data|:not\(\[data-(?!saliendo))/g, '$1:is(html, .mpos)')
      .replace(/^:not\(\[data-carga.*$/, '.mpos-nada');
  });
  if (r.selectors.every((s) => s === '.mpos-nada' || s === '.mpos .mpos-nada')) r.remove();
});
// Lo que ya no tiene a quién pintar.
arbol.walkRules((r) => {
  if (/view-transition|a-arranque|a-salto|a-fondo-velo/.test(r.selector)) r.remove();
});
/* ── 3. Las piezas que usa todo el sitio ──────────────────── */
// El mismo cristal, los mismos botones y las mismas cifras, sin traer las hojas completas: se copian sus reglas.
const PIEZAS = /\.a-(cristal|boton|redondo|cifra|etiqueta|hundido|flotante|fondo|logo|hueco|segmentado|entra)\b/;
const cuadros = new Map();
arbol.walkAtRules('keyframes', (k) => void cuadros.set(k.params, k.toString()));
const piezas = postcss.root();
const pasa = (r) => r.selectors.every((x) => PIEZAS.test(x) && !/a-(despega|ficha-luz|liquido|comanda|carrito|mesa|platillo|heroe|vuelta|unidas)|data-(heroe|lente|glass-popup|puerta)/.test(x));
arbol.walkRules((r) => {
  if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return;
  if (!pasa(r)) return;
  let nodo = r.clone();
  for (let q = r.parent; q && q.type === 'atrule'; q = q.parent) {
    if (q.name === 'layer') continue;
    const caja = postcss.atRule({ name: q.name === 'container' ? 'media' : q.name, params: q.params.replace(/^escena /, '') });
    caja.append(nodo);
    nodo = caja;
  }
  piezas.append(nodo);
  // Ya van con el sitio: repetirlas aquí, que llega después, pisaría lo que el sitio ajusta. Las que preguntan por el
  // ancho sí se quedan: dentro de un escenario preguntan por el suyo.
  let q = r.parent;
  while (q && q.name !== 'container') q = q.parent;
  if (!q) r.remove();
});
/* ── 4. Fuera lo que nadie pinta ─────────────────────────── */
// Una regla se queda si todas sus clases aparecen en el código que usa la página (o empiezan como una que se arma al vuelo).
const codigo = (
  await Promise.all(
    ['src/pos', 'src/components', 'src/paginas'].flatMap((d) => readdirSync(path.join(raiz, d), { recursive: true }).filter((f) => /\.(tsx?|jsx?)$/.test(f)).map((f) => readFile(path.join(raiz, d, f), 'utf8')))
  )
).join('\n');
const palabras = new Set(codigo.match(/[\w-]+/g));
const armadas = [...codigo.matchAll(/([\w-]*-)\$\{/g)].map((m) => m[1]).filter((x) => x.length > 3);
const viva = (c) => palabras.has(c) || armadas.some((a) => c.startsWith(a));
arbol.walkRules((r) => {
  if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return;
  const quedan = r.selectors.filter((s) => (s.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '').match(/\.[as]-[\w-]+/g) ?? []).every((c) => viva(c.slice(1))));
  if (!quedan.length) r.remove();
  else if (quedan.length < r.selectors.length) r.selectors = quedan;
});
const enUso = arbol.toString();
arbol.walkAtRules('keyframes', (k) => {
  if ((enUso.match(new RegExp(`\\b${k.params}\\b`, 'g')) ?? []).length < 2) k.remove();
});
for (let i = 0; i < 3; i++) arbol.walkAtRules((q) => q.nodes && !q.nodes.length && q.remove());

await writeFile(path.join(pos, 'pos.css'), `/* Generado por scripts/pos-css.mjs. No se edita a mano. */\n${arbol.toString()}`);
const texto = piezas.toString();
const usados = [...cuadros].filter(([k]) => new RegExp(`\\b${k}\\b`).test(texto)).map(([, v]) => v);
const props = [];
arbol.walkAtRules('property', (q) => { if (/--a-/.test(q.params)) props.push(q.toString()); });
await writeFile(path.join(raiz, 'src/estilos/piezas.css'), `/* Generado por scripts/pos-css.mjs: las piezas del punto de venta que usa todo el sitio. No se edita a mano. */\n:root{--ease-out:cubic-bezier(0.23,1,0.32,1);--ease-in-out:cubic-bezier(0.77,0,0.175,1);--ease-drawer:cubic-bezier(0.32,0.72,0,1);--a-entra-base:40ms}\n${props.join('\n')}\n${texto}\n${usados.join('\n')}\n`);
console.log(`✓ piezas.css (${Math.round(texto.length / 1024)} KB)`);
console.log(`✓ tokens.css · pos.css (${Math.round(arbol.toString().length / 1024)} KB)`);
