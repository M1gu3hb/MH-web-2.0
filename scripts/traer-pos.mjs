/**
 * Trae el código real de MorphiqPOS a esta página.
 *
 *   node scripts/traer-pos.mjs /ruta/a/MorphiqPOS-master
 *
 * Copia TAL CUAL lo que la página usa del punto de venta a `src/pos/real` (y el kit de vidrio, sin su motor WebGL, a
 * `src/pos/vidrio`). Nada de ahí se edita a mano: lo que la página necesita distinto vive en `src/pos/web`, con el mismo
 * nombre de archivo, y gana (ver `vite.pos.js`). Los pocos cambios de una línea están en PARCHES, a la vista.
 *
 * El repo del punto de venta es de sólo lectura: aquí sólo se lee.
 */
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const origen = path.resolve(process.argv[2] ?? '../MorphiqPOS-master');
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pos = path.join(origen, 'experiments/morphiqpos');
const kit = path.join(origen, 'experiments/liquid/src');
const real = path.join(raiz, 'src/pos/real');
const vidrio = path.join(raiz, 'src/pos/vidrio');

await rm(real, { recursive: true, force: true });
await rm(vidrio, { recursive: true, force: true });
await mkdir(real, { recursive: true });
await mkdir(path.join(vidrio, 'components'), { recursive: true });

// El punto de venta: todo menos lo que no tiene lugar en una página pública (sonido, instalación, entrada con PIN, panel).
const FUERA = /[\\/](sonido|standalone|pages)([\\/]|$)|[\\/]site[\\/](entrada|pwa|apk|carga|panel|ajustes|avisos-fuera|buscar-ajustes|configuracion|despierta|herramientas|logo-negocio|marco|navegacion|barra|nav|pantalla-completa|persona|prefs|puente|router|tema|equipo)(\.tsx?)?([\\/]|$)|[\\/]routes[\\/](componentes|configuracion|el-negocio|inicio|negocio|ticket|piezas)(\.tsx)?|[\\/]ui[\\/](negocio|autorizar|guia|sin-red|lector-qr|papel-editable|avatares|maqueta|hexagonos)(\.tsx)?([\\/]|$)|[\\/]styles[\\/]partes[\\/](entrada|panel|aparato|guia|configuracion|el-negocio)\.css|imagenes\.d\.ts/;
await cp(path.join(pos, 'src'), real, { recursive: true, filter: (f) => !FUERA.test(f.slice(pos.length)) });

// El kit: los componentes que el punto de venta importa. Su motor WebGL se queda fuera (en un teléfono sencillo pesa más
// de lo que da): se conservan sus constantes y sus resortes, y `getGlassEngine` dice que no hay, que es un caso previsto.
const PIDE = ['glass-button', 'glass-tabs', 'glass-counter', 'glass-layer', 'glass-lens', 'glass-menu', 'glass-popover', 'glass-popup', 'glass-toast'];
const kitDir = path.join(kit, 'components/liquid-glass');
const trae = new Set();
for (const cola = [...PIDE]; cola.length; ) {
  const f = cola.pop();
  if (trae.has(f) || f === 'engine' || f === 'dom-snapshot') continue;
  const archivo = [`${f}.tsx`, `${f}.ts`].find((x) => existsSync(path.join(kitDir, x)));
  if (!archivo) continue;
  trae.add(f);
  const codigo = await readFile(path.join(kitDir, archivo), 'utf8');
  for (const m of codigo.matchAll(/from '\.\/([\w-]+)'/g)) cola.push(m[1]);
  await cp(path.join(kitDir, archivo), path.join(vidrio, 'components/liquid-glass', archivo));
}
await cp(path.join(kitDir, 'LICENSE'), path.join(vidrio, 'components/liquid-glass/LICENSE'));
await mkdir(path.join(vidrio, 'site'), { recursive: true });
await cp(path.join(kit, 'site/load.ts'), path.join(vidrio, 'site/load.ts'));

const motor = await readFile(path.join(kit, 'components/liquid-glass/engine.ts'), 'utf8');
const corte = motor.indexOf('export const DESIGN_HEIGHT');
await writeFile(
  path.join(vidrio, 'components/liquid-glass/engine.ts'),
  `${motor.slice(0, corte)}\nexport const DESIGN_HEIGHT = 120\n/** Aquí no hay motor: cada pieza usa su aspecto en CSS (scripts/traer-pos.mjs). */\nexport function getGlassEngine(): GlassEngine | null {\n  return null\n}\n`,
);
const foto = await readFile(path.join(kit, 'components/liquid-glass/dom-snapshot.ts'), 'utf8');
const nombres = [...foto.matchAll(/^export (?:async )?(?:function|const|let) (\w+)/gm)].map((m) => m[1]);
await writeFile(path.join(vidrio, 'components/liquid-glass/dom-snapshot.ts'), `// Sin motor no hay foto de la página (scripts/traer-pos.mjs).\n${nombres.map((n) => `export const ${n}: any = () => null`).join('\n')}\n`);
await writeFile(
  path.join(vidrio, 'components/liquid-glass/index.ts'),
  `export { GlassButton, type GlassButtonProps, type GlassButtonSize } from './glass-button'\nexport { GlassTabs, type GlassTabsProps, type GlassTabOption } from './glass-tabs'\nexport { GlassLens, type GlassLensProps } from './glass-lens'\nexport { GlassPopupAnchor, GlassPopupSurface, GlassPopupText, useGlassPopup, type GlassPopup, type GlassPopupFrom, type GlassPopupOpening } from './glass-popup'\nexport { setGlassTempo, glassTempo, QUICK, type GlassTempo } from './engine'\nexport { GlassCounter, REEL, type GlassCounterProps } from './glass-counter'\nexport { GlassLayer, GlassStyles, GlassSwap, GlassReveal, GLASS_REVEAL, followGlass, GLASS_CSS, useGlassTempo, type GlassLayerProps, type GlassMaterial, type GlassDroplet, type GlassOptics } from './glass-layer'\n`,
);

// Cambios de una línea: [archivo, de, a]. Si el punto de venta cambia esa línea, el script avisa.
const PARCHES = [
  // Una pantalla dentro de la página mide su escenario, no la ventana.
  ['routes/orden.tsx', "window.matchMedia('(min-width: 1024px)').matches", "mideEscena('(min-width: 1024px)')"],
  // La demostración vuelve a empezar: la sesión se puede regresar a como estaba.
  ['site/sesion.ts', 'let estado: Sesion = conCocina({', 'const deFabrica = (): Sesion => conCocina({'],
  ['site/sesion.ts', '})\nconst oyentes = new Set<() => void>()', '})\nlet estado: Sesion = deFabrica()\nconst oyentes = new Set<() => void>()'],
  ['site/sesion.ts', 'export const sesion = () => estado', 'export const reiniciarSesion = () => poner(deFabrica())\nexport const sesion = () => estado'],
  // Una tarjeta que se abre en grande lo hace en su pantalla; si la página se mueve, se cierra en vez de detenerla.
  ['ui/tarjeta.tsx', "document.documentElement.removeAttribute('data-heroe')", "document.querySelectorAll('.mpos[data-heroe]').forEach((p) => p.removeAttribute('data-heroe'))"],
  ['ui/tarjeta.tsx', "document.documentElement.setAttribute('data-heroe', '')", "el.closest('.mpos')?.setAttribute('data-heroe', '')"],
  ['ui/tarjeta.tsx', 'const quieto = (e: Event) => e.preventDefault()', 'const quieto = () => cerrar()'],
  // three avisa en la consola cuando el desenfoque pide más muestras de las que da; éste es el máximo sin aviso.
  ['maqueta/fachada-viva.ts', 'new RoomEnvironment(), 0.06', 'new RoomEnvironment(), 0.04'],
  ['maqueta/viva.ts', 'new RoomEnvironment(), 0.06', 'new RoomEnvironment(), 0.04'],
  // La página ya tiene su color, quieto, desde el primer cuadro (--a-malla-quieta): la malla viva aparece encima, no sube desde el papel.
  ['fondo/fondo.tsx', '/** La primera pintura de la sesión se revela desde el papel; las siguientes ya no. */\nlet primera = true\n', ''],
  ['fondo/fondo.tsx', '    primera = false\n', ''],
  ['fondo/fondo.tsx', "else if (primera && movimiento !== 'calma') m.revelar(TIEMPOS.revelar)", '// La primera pintura aparece encima de la quieta (src/estilos/comun.css).'],
  // Las imágenes viven en otra carpeta.
  ['tokens.ts', '/morphiqpos/assets/maqueta/blanco/', '/mpos/maqueta/'],
  ['tokens.ts', '/morphiqpos/assets/maqueta/', '/mpos/maqueta/'],
  ['tokens.ts', '/morphiqpos/assets/fachada/', '/mpos/fachada/'],
  ['ui/logo.tsx', "carpeta: '/brand/logo/'", "carpeta: '/mpos/marca/'"],
];
// En una página pública no va el nombre de nadie: las personas del ejemplo son inventadas.
const PERSONAS = [['Maydana Herrera', 'Renata Ibarra'], ['Maydana', 'Renata'], ["'maydana'", "'renata'"], ["'MH'", "'RI'"], ['Miguel Solís', 'Julián Solís'], ["'Miguel'", "'Julián'"], ["'miguel'", "'julian'"], ["'MS'", "'JS'"]];
for (const f of ['personal', 'restaurante', 'muestras', 'caja', 'clientes', 'salon', 'cocina', 'reportes', 'guias']) {
  const ruta = path.join(real, `data/${f}.ts`);
  let s = await readFile(ruta, 'utf8');
  for (const [de, a] of PERSONAS) s = s.replaceAll(de, a);
  await writeFile(ruta, s);
}
for (const [f, de, a] of PARCHES) {
  const ruta = path.join(real, f);
  let s = await readFile(ruta, 'utf8');
  if (!s.includes(de)) { console.warn(`! El parche de ${f} ya no aplica: ${de}`); continue; }
  s = s.replaceAll(de, a);
  if (a.includes('mideEscena')) s = `import { mideEscena } from '~/ui/base'\n${s}`;
  await writeFile(ruta, s);
}

// El título principal es el de la página: dentro de una pantalla de ejemplo, el suyo es de segundo nivel.
for (const f of ['ui/caja.tsx', 'routes/cobrar.tsx', 'routes/dashboard.tsx', 'routes/cocina.tsx', 'routes/orden.tsx', 'routes/corte.tsx', 'routes/mesas.tsx', 'styles/partes/cobro.css', 'styles/partes/ticket.css']) {
  const ruta = path.join(real, f);
  await writeFile(ruta, (await readFile(ruta, 'utf8')).replace(/<(\/?)h1\b/g, '<$1h2').replace(/^(\s*\.[\w-]+) h1 \{/gm, '$1 h2 {'));
}

// Una pantalla dentro de la página se mide y se desplaza a sí misma, nunca a la página (src/pos/web/rueda.ts).
const SE_MIDEN = ['routes/orden.tsx', 'routes/cobrar.tsx', 'routes/corte.tsx', 'routes/mesas.tsx', 'ui/tarjeta.tsx', 'ui/estirar.ts', 'ui/barra-accion.tsx', 'ui/impresion.tsx', 'ui/vuelta-cocina.tsx', 'ui/aviso.tsx'];
/** Cambia `x.metodo(` por `fn(x` buscando hacia atrás dónde empieza `x`. */
function envuelve(s, metodo, fn, coma) {
  for (let i = s.indexOf(metodo); i >= 0; i = s.indexOf(metodo, i + fn.length)) {
    let j = i;
    if (s[j - 1] === '?') j--;
    const fin = j;
    let hondo = 0;
    while (j > 0) {
      const c = s[j - 1];
      if (c === ')' || c === ']' || (c === '>' && s[j] === '(')) hondo++;
      else if (hondo && (c === '(' || c === '[' || c === '<')) hondo--;
      else if (!hondo && !/[\w.$?!]/.test(c)) break;
      j--;
    }
    s = `${s.slice(0, j)}${fn}(${s.slice(j, fin)}${coma}${s.slice(i + metodo.length)}`;
  }
  return s;
}
for (const f of SE_MIDEN) {
  const ruta = path.join(real, f);
  let s = await readFile(ruta, 'utf8');
  s = envuelve(s, '.getBoundingClientRect()', 'recuadroDe', ')');
  s = envuelve(s, '.scrollIntoView(', 'acerca', ', ');
  s = s.replaceAll('window.scrollTo(', 'rodar(').replaceAll('window.scrollY', 'leeRueda()').replaceAll('window.innerHeight', 'altoVentana()').replaceAll('window.innerWidth', 'anchoVentana()');
  const usa = ['recuadroDe', 'acerca', 'rodar', 'leeRueda', 'altoVentana', 'anchoVentana'].filter((n) => new RegExp(`(^|[^\\w$.])${n}\\(`).test(s) && !new RegExp(`(const|function) ${n}\\b`).test(s));
  if (usa.length) s = `import { ${usa.join(', ')} } from '~/rueda'\n${s}`;
  await writeFile(ruta, s);
}

// Lo que ninguna pantalla de la página pide (o que ya tiene su versión en `web/`).
const SOBRAN = ['data/guias.ts', 'data/negocio.ts', 'data/reportes.ts', 'fondo/reaccion.ts', 'imagenes/impresora-58.webp', 'imagenes/impresora-80.webp', 'site/guias.ts', 'site/negocio-vivo.ts', 'site/pdf.ts', 'site/routes.ts', 'ui/barra-iconos.tsx', 'ui/base.tsx', 'ui/bloque.tsx', 'ui/calendario.tsx', 'ui/canto.ts', 'ui/carrusel.tsx', 'ui/desliza.ts', 'ui/dial.tsx', 'ui/fachada.tsx', 'ui/figura-matriz.tsx', 'ui/hoja.tsx', 'ui/impresora-3d.tsx', 'ui/linea-tiempo.tsx', 'ui/metrica.tsx', 'ui/perilla.tsx', 'ui/pila.tsx', 'ui/progreso.tsx', 'ui/recibo.tsx', 'ui/rotulos.ts', 'ui/servicio.tsx', 'ui/sugerencias.tsx', 'ui/vidrio-listo.ts'];
await Promise.all(SOBRAN.map((f) => rm(path.join(real, f), { force: true })));

// Las imágenes que las pantallas piden y la marca, con nombre nuevo (se guardan un año en el navegador).
const publico = path.join(raiz, 'public/mpos');
await rm(publico, { recursive: true, force: true });
await mkdir(publico, { recursive: true });
await cp(path.join(origen, 'site/brand/logo'), path.join(publico, 'marca'), { recursive: true });
await cp(path.join(pos, 'assets/fachada'), path.join(publico, 'fachada'), { recursive: true });
await cp(path.join(pos, 'assets/maqueta/blanco'), path.join(publico, 'maqueta'), { recursive: true });

const commit = execSync('git rev-parse HEAD', { cwd: origen }).toString().trim();
await writeFile(path.join(raiz, 'src/pos/ORIGEN.md'), `# De dónde sale este código\n\nMorphiqPOS-master, commit \`${commit}\`, carpeta \`experiments/morphiqpos/\`.\n\n- \`real/\` y \`vidrio/\`: copia tal cual (scripts/traer-pos.mjs). No se editan a mano.\n- \`web/\`: lo que la página necesita distinto; con el mismo nombre de archivo, gana.\n- \`vidrio/components/liquid-glass/LICENSE\`: Liquid Glass UI, MIT, © 2026 Bilal Abdullah Gürşen.\n`);
console.log(`✓ MorphiqPOS ${commit.slice(0, 7)} → src/pos`);
