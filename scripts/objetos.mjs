/**
 * Fotografía los objetos 3D (src/components/objetos/catalogo.js) de día y de noche, con el fondo transparente.
 *
 *   npx vite --port 5174 &   y luego   node scripts/objetos.mjs [id …]
 *
 * Necesita Playwright y ffmpeg o cwebp en la máquina; sólo hace falta al cambiar un objeto. Si cambia uno ya publicado, se
 * sube el número de versión: las imágenes se guardan un año en el navegador.
 */
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const V = 'v1';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
p.on('pageerror', (e) => console.error(e.message));
await p.goto('http://localhost:5174/foto.html');
await p.waitForFunction(() => window.objetos);
if (process.argv[2] === 'simbolo') {
  for (const noche of [false, true]) {
    const url = await p.evaluate((n) => window.fotoSimbolo(n), noche);
    writeFileSync('/tmp/simbolo.png', Buffer.from(url.split(',')[1], 'base64'));
    const a = `public/objetos/simbolo-${noche ? 'noche' : 'dia'}-v1.webp`;
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGBA").save(sys.argv[2],"WEBP",quality=84,method=6)', '/tmp/simbolo.png', a]);
    console.log('✓', a);
  }
  await b.close();
  process.exit();
}
const ids = process.argv.slice(2).length ? process.argv.slice(2) : await p.evaluate(() => window.objetos);
for (const id of ids)
  for (const noche of [false, true]) {
    const url = await p.evaluate(([i, n]) => window.foto(i, n), [id, noche]);
    const png = `/tmp/${id}.png`;
    writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
    const a = `public/objetos/${id}-${noche ? 'noche' : 'dia'}-${V}.webp`;
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGBA");b=im.getbbox();o=im.crop(b);k=min(1,960/o.width,960/o.height);o=o.resize((round(o.width*k),round(o.height*k)),Image.LANCZOS);f=Image.new("RGBA",(1000,1000));f.paste(o,((1000-o.width)//2,980-o.height));f.resize((720,720),Image.LANCZOS).save(sys.argv[2],"WEBP",quality=86,method=6)', png, a]);
    console.log('✓', a);
  }
await b.close();
