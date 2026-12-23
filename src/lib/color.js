/** De qué paleta es un color: la de matiz más cercano. Los casos toman la suya del acento del cliente. */
const MATICES = { brasa: 12, humo: 28, cielo: 40, lima: 74, electrico: 222, uva: 275 };
export function paletaDeColor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [M, m] = [Math.max(r, g, b), Math.min(r, g, b)];
  if (M - m < 0.06) return 'cielo';
  const h = ((M === r ? (g - b) / (M - m) : M === g ? 2 + (b - r) / (M - m) : 4 + (r - g) / (M - m)) * 60 + 360) % 360;
  /* Verdes y turquesas van con la lima; los rosas, con la brasa. */
  if (h > 74 && h < 185) return 'lima';
  if (h > 310) return 'brasa';
  const lejos = (a) => Math.min(Math.abs(a - h), 360 - Math.abs(a - h));
  return Object.keys(MATICES).sort((a, c) => lejos(MATICES[a]) - lejos(MATICES[c]))[0];
}
