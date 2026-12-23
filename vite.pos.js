/**
 * Une el código del punto de venta (`src/pos/real`, copia tal cual) con lo que la página cambia (`src/pos/web`).
 * `~/x` y los relativos de `real/` buscan primero en `web/`; `@/x` es el kit de vidrio.
 */
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const base = path.resolve(import.meta.dirname, 'src/pos');
const REAL = path.join(base, 'real');
const WEB = path.join(base, 'web');
const VIDRIO = path.join(base, 'vidrio');
const con = (ruta) => {
  for (const f of [ruta, `${ruta}.ts`, `${ruta}.tsx`, path.join(ruta, 'index.ts')]) if (/\.\w+$/.test(f) && existsSync(f)) return f;
  return null;
};

export const LOGOS_POS = readdirSync(path.resolve(import.meta.dirname, 'public/mpos/marca')).filter((f) => f.endsWith('.svg'));
// Sin la lista, el logo saldría escrito con letras: mejor que no compile.
if (!LOGOS_POS.length) throw new Error('Faltan los logos del punto de venta en public/mpos/marca');

export function puntoDeVenta() {
  return {
    name: 'punto-de-venta',
    enforce: 'pre',
    resolveId(id, quien) {
      if (id.startsWith('~/')) return con(path.join(WEB, id.slice(2))) ?? con(path.join(REAL, id.slice(2)));
      if (id.startsWith('@/')) return con(path.join(VIDRIO, id.slice(2)));
      if (id.startsWith('.') && quien) {
        const dir = path.dirname(quien.split('?')[0]);
        for (const de of [REAL, WEB]) {
          if (!dir.startsWith(de)) continue;
          const rel = path.relative(de, path.resolve(dir, id));
          return con(path.join(WEB, rel)) ?? con(path.join(REAL, rel));
        }
      }
      return null;
    },
  };
}
