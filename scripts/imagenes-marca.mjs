/**
 * Las imágenes que salen del propio sitio: la tarjeta que se ve al compartir y la del caso de MorphiqPOS. El logo y los iconos
 * no se generan: son los archivos originales de la marca (public/marca, public/favicon-*).
 *
 *   npx vite --port 5174   (en otra terminal)
 *   PLAYWRIGHT=<carpeta con playwright> CHROME=<navegador> node scripts/imagenes-marca.mjs
 *
 * Las imágenes se guardan un año en el navegador: si cambia una, se sube el número de su nombre.
 */
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const S = 'http://localhost:5174';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const py = (codigo, ...a) => execFileSync('python3', ['-c', codigo, ...a]);

/* La tarjeta social: la portada, sin menú ni botones, a 1200 × 630. */
let p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await p.goto(S);
await p.addStyleTag({ content: `.nav,.flotante,.portada__abajo,.portada__datos,.pie{display:none!important} .portada{min-height:630px!important;padding:0!important} .portada__lienzo{min-height:630px!important;align-content:center!important;width:1060px!important} .portada__titulo{font-size:104px!important} .portada .portada__logo{top:78px!important;right:-22px!important;width:450px!important} .logo3d{animation:none!important}` });
await espera(5000);
await p.screenshot({ path: '/tmp/og.png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
py('import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").resize((1200,630),Image.LANCZOS).save(sys.argv[2],"JPEG",quality=88,optimize=True,progressive=True)', '/tmp/og.png', 'public/og-morphiq-v3.jpg');

/* El caso de MorphiqPOS: el sistema en su marco, como se ve en el portafolio. */
p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1.5 });
await p.goto(`${S}/proyectos/morphiqpos`);
await espera(6500);
await p.locator('.caso__pantalla .muestra__hueco').screenshot({ path: '/tmp/caso.png' });
py('import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB");im.resize((1200,750),Image.LANCZOS).save(sys.argv[2],"WEBP",quality=84,method=6)', '/tmp/caso.png', 'public/casos/morphiqpos-v2.webp');

await b.close();
console.log('✓ og y caso');
