/**
 * LOS COLORES DE LA CASA. Morphiq es azul: estas seis paletas visten todo el sitio menos lo que es MorphiqPOS, que conserva
 * las suyas (src/pos/real/tokens.ts). Tienen la misma forma —cinco manchas de malla, papel, acento, sombra— para que el fondo,
 * el cristal y los botones trabajen igual; de noche, además, cambian el carbón cálido del punto de venta por azul marino.
 *
 * Lo leen el navegador (src/lib/paleta.js) y scripts/pos-css.mjs, que de aquí saca src/estilos/casa.css.
 */
const DE_NOCHE = { papel: '#060a16', acento: '#4c8dff', acentoTinta: '#041033', sombra: '0 4 18' };
const paleta = (nombre, claro, sombra, oscuro) => ({
  nombre,
  lema: 'de la casa',
  light: { malla: claro, papel: '#f4f8ff', acento: '#1557ff', acentoTinta: '#ffffff', sombra },
  dark: { malla: oscuro, ...DE_NOCHE },
});

export const CASA = {
  /* El azul del logo: la portada y los cierres. Todos van un poco hacia el cian: al aclararse, un azul puro se ve lila. */
  'casa-azul': paleta('Azul Morphiq', ['#fbfdff', '#2f86ff', '#2fb4ff', '#bfddff', '#6fb0ff'], '16 52 150', ['#050914', '#0c2f9e', '#0a4a8c', '#0a1a48', '#0a2066']),
  'casa-cobalto': paleta('Cobalto', ['#f6faff', '#3b86ff', '#3f97ff', '#94c4ff', '#559cff'], '14 44 140', ['#060b1a', '#0f38b4', '#1348bc', '#0a1f5e', '#0c2470']),
  'casa-zafiro': paleta('Zafiro', ['#f8fbff', '#4a88ff', '#4796ff', '#bfd9ff', '#7fb0ff'], '24 48 150', ['#060a18', '#1c37ac', '#123fae', '#0f1c56', '#122264']),
  'casa-cian': paleta('Cian', ['#f7fdff', '#38b6ff', '#3f92ff', '#bdeaff', '#82d0ff'], '10 66 140', ['#050c16', '#0b64a0', '#103ca4', '#082f5c', '#083764']),
  'casa-hielo': paleta('Hielo', ['#ffffff', '#86c6ff', '#55a2ff', '#dcefff', '#b5dbff'], '26 60 130', ['#060a15', '#14469a', '#0d2f86', '#0c1c44', '#0d2248']),
  'casa-acero': paleta('Acero', ['#fcfdff', '#a3c0e6', '#5a9cff', '#dbe8f7', '#bfd6f2'], '34 54 104', ['#070a13', '#2b4474', '#1244a4', '#141f3c', '#16233f']),
};
export const esDeCasa = (id) => id?.startsWith('casa-') ?? false;
/** Cuánto pesa el color sobre el papel. Más que en el punto de venta: aquí es la marca la que habla. */
export const FUERZA = 0.94;

/** Lo que la casa cambia de tinta, cristal y filos. De día, la tinta es marino; de noche, todo lo cálido pasa a frío. */
export const TINTAS = {
  light: {
    tinta: '#0a1127', 'tinta-suave': '#25325a', 'tinta-tenue': '#2c3a62', raya: 'rgb(12 34 92 / 0.13)', 'cristal-hundido': 'rgb(12 40 120 / 0.075)',
    'solido-tinta': '#0a1127', anillo: '#1557ff',
    'mat-tinta-max': '#050914', 'mat-tinta-base': '#0a1127', 'mat-tinta-suave-base': '#25325a', 'mat-tinta-tenue-base': '#2c3a62', 'mat-bisel-sombra': 'rgb(20 52 140 / 0.24)',
  },
  dark: {
    tinta: '#eef4ff', 'tinta-suave': '#b3c1de', 'tinta-tenue': '#aab8d6', cristal: 'rgb(18 32 72 / 0.52)', 'cristal-fuerte': 'rgb(12 22 52 / 0.84)', 'cristal-hundido': 'rgb(0 6 28 / 0.34)',
    filo: 'rgb(176 206 255 / 0.15)', brillo: 'rgb(200 222 255 / 0.28)', raya: 'rgb(176 206 255 / 0.14)', solido: '#13214a', 'solido-tinta': '#eef4ff', anillo: '#7db2ff', grano: '0.05',
    'mat-cristal-rgb': '18 32 72', 'mat-tinta-base': '#eef4ff', 'mat-tinta-suave-base': '#b3c1de', 'mat-tinta-tenue-base': '#aab8d6',
    'mat-bisel-luz': 'rgb(200 222 255 / 0.44)', 'mat-bisel-sombra': 'rgb(0 4 20 / 0.55)', 'mat-bisel-filo': 'rgb(176 206 255 / 0.22)', 'mat-brillo-pico': 'rgb(206 226 255 / 0.62)',
    'mat-relleno-suave': '#e3ecff', 'mat-relleno-tenue': '#cfddf8', 'mat-toque': 'rgb(200 222 255 / 0.85)',
    'mat-metal-luz': '#eef5ff', 'mat-metal-medio': '#7d8aa6', 'mat-metal-sombra': '#1c2742', 'mat-vidrio-luz': '206 226 255', 'mat-vidrio-brillo': '214 230 255',
  },
};
