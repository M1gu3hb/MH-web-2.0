/**
 * UN COLOR CUALQUIERA, hecho paleta. De él salen lo mismo que trae cada paleta del punto de venta (tokens.ts): las cinco
 * manchas de la malla de día y de noche, el papel, el acento con una tinta que siempre se lee, la sombra teñida y los
 * colores del local. Se agrega a PALETAS al momento y vive sólo en esta página.
 */
import { materialPaleta, PALETAS, TONOS_MAQUETA } from '~/tokens';

const aLineal = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const deLineal = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const rgbDe = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** De «#rrggbb» a OKLCH: luz (0–1), croma y matiz en grados. */
export function oklchDe(hex) {
  const [r, g, b] = rgbDe(hex).map(aLineal);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function rgbLineal(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
/** De OKLCH a hex: si el color no cabe en la pantalla, se le baja el croma hasta que quepa. */
export function hexDe(L, C, h) {
  let c = C;
  let rgb = rgbLineal(L, c, h);
  while (c > 0.001 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    c *= 0.94;
    rgb = rgbLineal(L, c, h);
  }
  return `#${rgb.map((v) => Math.round(deLineal(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`;
}
const luz = (hex) => {
  const [r, g, b] = rgbDe(hex).map(aLineal);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contraste = (a, b) => {
  const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** Las seis de fábrica: el color con que se ofrecen en la página y la paleta que ponen. */
export const DE_FABRICA = { azul: 'electrico', terracota: 'humo', verde: 'lima', ambar: 'cielo', rosa: 'brasa', violeta: 'uva' };
const MATICES = { electrico: 264, humo: 52, lima: 122, cielo: 78, brasa: 4, uva: 300 };
/** La paleta de fábrica más parecida: de ella es la fachada ya dibujada cuando no hay con qué dibujar otra. */
export function parecida(id) {
  if (MATICES[id] !== undefined) return id;
  const h = PALETAS[id]?.matiz ?? 264;
  return Object.entries(MATICES).sort(([, a], [, b]) => lejos(a, h) - lejos(b, h))[0][0];
}
const lejos = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

const TINTA = '#15161c';
let hoja = null;
const vivas = [];
export function paletaLibre(hex) {
  const id = `libre-${hex.slice(1).toLowerCase()}`;
  if (PALETAS[id]) return id;
  const [L0, C0, h] = oklchDe(hex);
  const C = Math.min(C0, 0.24);
  const gris = C0 < 0.03;
  const k = gris ? 0.12 : 1;
  const L = Math.min(0.86, Math.max(0.6, L0));
  const vecino = (h + 42) % 360;
  const claro = [hexDe(0.985, 0.012 * k, h), hexDe(L, C, h), hexDe(0.8, 0.13 * k, vecino), hexDe(0.93, 0.05 * k, (h + 320) % 360), hexDe(Math.min(0.88, L + 0.1), C * 0.72, (h + 14) % 360)];
  const oscuro = [hexDe(0.175, 0.008, 50), hexDe(0.38, Math.min(0.12, C * 0.62), h), hexDe(0.31, 0.09 * k, vecino), '#532610', hexDe(0.27, Math.min(0.07, C * 0.4), h)];
  /* El acento se aclara u oscurece hasta que una de las dos tintas se lea de sobra encima. */
  let La = Math.min(0.88, Math.max(0.42, L0));
  let acento = hexDe(La, C, h);
  let tinta = contraste(acento, '#ffffff') >= contraste(acento, TINTA) ? '#ffffff' : TINTA;
  for (let i = 0; i < 30 && contraste(acento, tinta) < 4.6; i++) {
    La += tinta === '#ffffff' ? -0.015 : 0.015;
    acento = hexDe(La, C, h);
  }
  const s = rgbDe(hexDe(0.34, Math.min(0.09, 0.1 * k), h)).map((v) => Math.round(v * 255)).join(' ');
  PALETAS[id] = {
    nombre: 'Tuyo',
    lema: 'tu color',
    matiz: h,
    light: { malla: claro, papel: hexDe(0.972, 0.006 * k, h), acento, acentoTinta: tinta, sombra: s },
    dark: { malla: oscuro, papel: hexDe(0.178, 0.008, 50), acento: '#ff8f45', acentoTinta: '#221005', sombra: '0 0 0' },
  };
  TONOS_MAQUETA[id] = {
    letrero: hexDe(0.27, 0.07 * k, h),
    zoclo: hexDe(Math.min(0.66, Math.max(0.5, L0)), Math.min(C, 0.17), h),
    silla: hexDe(0.8, 0.14, (h + 170) % 360 > 100 && (h + 170) % 360 < 200 ? 84 : (h + 170) % 360),
    cocina: hexDe(0.55, 0.12 * k + 0.02, (h + 24) % 360),
    pintura: hexDe(L, C, h),
    mandiles: [hexDe(0.27, 0.07 * k, h), hexDe(0.8, 0.14, 84), hexDe(0.76, 0.12, (h + 210) % 360)],
  };
  vivas.push(id);
  if (vivas.length > 6) {
    const vieja = vivas.shift();
    delete PALETAS[vieja];
    delete TONOS_MAQUETA[vieja];
  }
  hoja ??= document.head.appendChild(document.createElement('style'));
  hoja.textContent = vivas
    .flatMap((v) => ['light', 'dark'].map((t) => {
      const p = PALETAS[v][t];
      const mat = Object.entries(materialPaleta(v, t)).map(([n, x]) => `--a-mat-${n}:${x}`).join(';');
      return `[data-theme=${t}][data-paleta=${v}]{--a-papel:${p.papel};--a-acento:${p.acento};--a-acento-tinta:${p.acentoTinta};--a-sombra:${p.sombra};${mat}}`;
    }))
    .join('\n');
  return id;
}
