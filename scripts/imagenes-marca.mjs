/**
 * Las imágenes que salen del propio sitio: la tarjeta que se ve al compartir, la del caso de MorphiqPOS, el logo de los datos
 * estructurados y los iconos de la pestaña.
 *
 *   npx vite --port 5174   (en otra terminal)
 *   PLAYWRIGHT=<carpeta con playwright> CHROME=<navegador> node scripts/imagenes-marca.mjs
 *
 * Las imágenes se guardan un año en el navegador: si cambia una, se sube el número de su nombre.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const S = 'http://localhost:5174';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const py = (codigo, ...a) => execFileSync('python3', ['-c', codigo, ...a]);

/* La tarjeta social: la portada, sin menú ni botones, a 1200 × 630. */
let p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await p.goto(S);
await p.addStyleTag({ content: `.nav,.flotante,.portada__abajo,.portada__datos,.pie{display:none!important} .portada{min-height:630px!important;padding:0!important} .portada__lienzo{min-height:630px!important;align-content:center!important;width:1060px!important} .portada__titulo{font-size:104px!important} .portada .simbolo{top:-14px!important;right:-70px!important;width:650px!important}` });
await espera(5000);
await p.screenshot({ path: '/tmp/og.png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
py('import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").resize((1200,630),Image.LANCZOS).save(sys.argv[2],"JPEG",quality=88,optimize=True,progressive=True)', '/tmp/og.png', 'public/og-morphiq-v2.jpg');

/* El caso de MorphiqPOS: el sistema en su marco, como se ve en el portafolio. */
p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1.5 });
await p.goto(`${S}/proyectos/morphiqpos`);
await espera(6500);
await p.locator('.caso__pantalla .muestra__hueco').screenshot({ path: '/tmp/caso.png' });
py('import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB");im.resize((1200,750),Image.LANCZOS).save(sys.argv[2],"WEBP",quality=84,method=6)', '/tmp/caso.png', 'public/casos/morphiqpos-v2.webp');

/* El logo y los iconos, desde los vectores. */
const icono = readFileSync('public/marca/morphiq-icon-v4.svg', 'utf8');
const logo = readFileSync('public/marca/morphiq-stack-v4.svg', 'utf8');
const pinta = async (svg, w, h, salida, aire = 0) => {
  const q = await b.newPage({ viewport: { width: w, height: h } });
  await q.setContent(`<style>*{margin:0}body{width:${w}px;height:${h}px;display:grid;place-items:center;background:none}svg{width:${100 - aire * 2}%;height:${100 - aire * 2}%}</style>${svg}`);
  await q.screenshot({ path: salida, omitBackground: true });
  await q.close();
};
await pinta(logo, 720, 720, 'public/marca/morphiq-logo-v4.png', 4);
for (const [n, a] of [[96, 'favicon-v4-96.png'], [192, 'favicon-v4-192.png']]) await pinta(icono, n, n, `public/${a}`, 1);
await pinta(icono, 256, 256, '/tmp/ico.png', 1);
py('import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],sizes=[(16,16),(32,32),(48,48)])', '/tmp/ico.png', 'public/favicon.ico');
await pinta(icono, 180, 180, '/tmp/apple.png', 11);
py('import sys;from PIL import Image;f=Image.new("RGB",(180,180),"#f3f5fa");i=Image.open(sys.argv[1]).convert("RGBA");f.paste(i,(0,0),i);f.save(sys.argv[2])', '/tmp/apple.png', 'public/apple-touch-icon-v4.png');
await b.close();
console.log('✓ og, caso, logo e iconos');
