/**
 * El logo de Morphiq en vector, metálico, para fondo claro y para fondo oscuro.
 *
 *   node scripts/logo-morphiq.mjs
 *
 * La geometría y la pintura son las del «Laboratorio de logo Morphiq» (el vector original de la marca): aquí sólo se
 * exportan sus archivos y los contornos del símbolo que usa la pieza en 3D del inicio. No se redibuja nada.
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const CX = 229.3, CY = 485, R = 197.5, RI = 158, GAP = 10.5;
const V1 = { x: -58, y: -19.2 }, VH = 58.5, SL = 1, SR = Math.tan((42.7 * Math.PI) / 180);
const SA = [3.5, 45.5], SB = [98.5, 140.5], TOPB = -99.5;
const CB = { y0: 19.8, s: Math.tan((22.5 * Math.PI) / 180), th: 43 };
const SEG = { cx: 43.5, cy: 10.5, r: 148, x: 151 }, CUT_R = -48.3;
const SQ = [{ x: 118, y: -144, s: 30 }, { x: 151, y: -174, s: 27 }, { x: 162, y: -127, s: 30 }];
const n = (v) => (Math.round(v * 100) / 100).toString();
const p = (x, y) => `${n(CX + x)},${n(CY + y)}`;
const circY = (x, r) => Math.sqrt(r * r - x * x);
const lineCirc = (s, k, r, der) => { const a = 1 + s * s, b = 2 * s * k, c = k * k - r * r, d = Math.sqrt(b * b - 4 * a * c), x = (-b + (der ? d : -d)) / (2 * a); return { x, y: s * x + k }; };
const K1 = V1.y - SL * V1.x, K2 = K1 + VH, KC = K1 - GAP * Math.sqrt(1 + SL * SL);
const r1 = (x) => V1.y - SR * (x - V1.x), r2 = (x) => V1.y + VH - SR * (x - V1.x);
const cbU = (x) => CB.y0 - CB.s * (x - SA[1]), cbL = (x) => cbU(x) + CB.th, XC = SA[0] - GAP;
const cuerpo = (() => { const P0 = lineCirc(SL, K1, R, false), P3 = lineCirc(SL, K2, RI, false);
  return `M${p(P0.x, P0.y)}A${R},${R} 0 0 0 ${p(XC, circY(XC, R))}L${p(XC, circY(XC, RI))}A${RI},${RI} 0 0 1 ${p(P3.x, P3.y)}L${p(V1.x, V1.y + VH)}L${p(SA[0], r2(SA[0]))}L${p(SA[0], circY(SA[0], R))}A${R},${R} 0 0 0 ${p(SA[1], circY(SA[1], R))}L${p(SA[1], cbL(SA[1]))}L${p(SB[0], cbL(SB[0]))}L${p(SB[0], circY(SB[0], R))}A${R},${R} 0 0 0 ${p(SB[1], circY(SB[1], R))}L${p(SB[1], TOPB)}L${p(SB[0], TOPB)}L${p(SB[0], cbU(SB[0]))}L${p(SA[1], cbU(SA[1]))}L${p(SA[1], r1(SA[1]))}L${p(V1.x, V1.y)}Z`; })();
const arco = (() => { const Q0 = lineCirc(1, KC, R, false), Q3 = lineCirc(1, KC, RI, false), Q1 = lineCirc(-1, CUT_R, R, true), Q2 = lineCirc(-1, CUT_R, RI, true);
  return `M${p(Q0.x, Q0.y)}A${R},${R} 0 0 1 ${p(Q1.x, Q1.y)}L${p(Q2.x, Q2.y)}A${RI},${RI} 0 0 0 ${p(Q3.x, Q3.y)}Z`; })();
const segmento = (() => { const h = circY(SEG.x - SEG.cx, SEG.r); return `M${p(SEG.x, SEG.cy - h)}A${SEG.r},${SEG.r} 0 0 1 ${p(SEG.x, SEG.cy + h)}Z`; })();
const cuadro = (q) => `M${p(q.x, q.y)}h${q.s}v${q.s}h${-q.s}Z`;

const W = { base: 564, xh: 436, cap: 393.5, mTop: 372, mBase: 572.5, pDesc: 612.5, qDesc: 618,
  M: { x0: 485.5, x1: 745, stem: 52, vx: 615.25, vTop: 470, vBot: 546, s: 0.93 }, o: { x0: 752, x1: 896.5, r: 42, ix0: 791.5, ix1: 857, iy0: 474.5, iy1: 525.5, ir: 10 },
  r: { x0: 903.5, x1: 996.5, stem: 39, r: 44, ir: 12, arm: 474.5 }, p: { x0: 1003.5, x1: 1135, stem: 39, r: 44, ix1: 1096, iy0: 474.5, iy1: 525.5, ir: 10 },
  H: { x0: 1142, x1: 1352.5, stem: 48, by0: 474.5, by1: 520, dotBot: 432.5, iTop: 440 }, q: { x0: 1359.5, x1: 1509.5, stem: 40, r: 42, rtr: 37, ix0: 1398.5, iy0: 474.5, iy1: 525.5, ir: 10 } };
const arc = (r, s, x, y) => (r ? `A${r},${r} 0 0 ${s} ${n(x)},${n(y)}` : '');
const rr = (x0, y0, x1, y1, tl, tr, br, bl) => `M${n(x0 + tl)},${n(y0)}H${n(x1 - tr)}${arc(tr, 1, x1, y0 + tr)}V${n(y1 - br)}${arc(br, 1, x1 - br, y1)}H${n(x0 + bl)}${arc(bl, 1, x0, y1 - bl)}V${n(y0 + tl)}${arc(tl, 1, x0 + tl, y0)}Z`;
const rrI = (x0, y0, x1, y1, tl, tr, br, bl) => `M${n(x0 + tl)},${n(y0)}${arc(tl, 0, x0, y0 + tl)}V${n(y1 - bl)}${arc(bl, 0, x0 + bl, y1)}H${n(x1 - br)}${arc(br, 0, x1, y1 - br)}V${n(y0 + tr)}${arc(tr, 0, x1 - tr, y0)}Z`;
const palabra = (() => {
  const { M: m, o, r, p: pp, H: h, q } = W, dx = (m.vTop - W.mTop) / m.s, yIn = m.vBot - m.s * (m.vx - (m.x0 + m.stem));
  return {
    M: `M${n(m.x0)},${W.mTop}H${n(m.vx - dx)}L${n(m.vx)},${m.vTop}L${n(m.vx + dx)},${W.mTop}H${n(m.x1)}V${W.mBase}H${n(m.x1 - m.stem)}V${n(yIn)}L${n(m.vx)},${m.vBot}L${n(m.x0 + m.stem)},${n(yIn)}V${W.mBase}H${n(m.x0)}Z`,
    o: rr(o.x0, W.xh, o.x1, W.base, o.r, o.r, o.r, o.r) + rrI(o.ix0, o.iy0, o.ix1, o.iy1, o.ir, o.ir, o.ir, o.ir),
    r: `M${n(r.x0)},${W.base}V${n(W.xh + r.r)}${arc(r.r, 1, r.x0 + r.r, W.xh)}H${n(r.x1)}V${r.arm}H${n(r.x0 + r.stem + r.ir)}${arc(r.ir, 0, r.x0 + r.stem, r.arm + r.ir)}V${W.base}Z`,
    p: `M${n(pp.x0)},${W.xh}H${n(pp.x1 - pp.r)}${arc(pp.r, 1, pp.x1, W.xh + pp.r)}V${n(W.base - pp.r)}${arc(pp.r, 1, pp.x1 - pp.r, W.base)}H${n(pp.x0 + pp.stem)}V${W.pDesc}H${n(pp.x0)}Z` + rrI(pp.x0 + pp.stem, pp.iy0, pp.ix1, pp.iy1, 0, pp.ir, pp.ir, 0),
    H: `M${n(h.x0)},${W.cap}H${n(h.x0 + h.stem)}V${h.by0}H${n(h.x1 - h.stem)}V${h.iTop}H${n(h.x1)}V${W.base}H${n(h.x1 - h.stem)}V${h.by1}H${n(h.x0 + h.stem)}V${W.base}H${n(h.x0)}Z`,
    dot: `M${n(h.x1 - h.stem)},${W.cap}H${n(h.x1)}V${h.dotBot}H${n(h.x1 - h.stem)}Z`,
    q: `M${n(q.x0 + q.r)},${W.xh}H${n(q.x1 - q.rtr)}${arc(q.rtr, 1, q.x1, W.xh + q.rtr)}V${W.qDesc}H${n(q.x1 - q.stem)}V${W.base}H${n(q.x0 + q.r)}${arc(q.r, 1, q.x0, W.base - q.r)}V${n(W.xh + q.r)}${arc(q.r, 1, q.x0 + q.r, W.xh)}Z` + rrI(q.ix0, q.iy0, q.x1 - q.stem, q.iy1, q.ir, q.ir, 0, q.ir),
  };
})();
const TG = { top: 633.3, bot: 655.7, w: 4.6 };
const TAG = [['A', 519.5, 24.2], ['S', 567.8, 20], ['T', 608.8, 19], ['R', 649.8, 20.5], ['A', 693.8, 24.2], ['L', 741.5, 18.4], ['M', 815.1, 26.5], ['O', 865.3, 22.9], ['R', 913.3, 20.5], ['P', 958.5, 20.2], ['H', 1002.3, 21.4], ['I', 1048.1, 4.4], ['Q', 1076.1, 21.8], ['S', 1158.1, 20], ['Y', 1202.5, 22.4], ['S', 1248.5, 20], ['T', 1292.1, 19], ['E', 1335.5, 19.7], ['M', 1379.8, 26.5], ['S', 1432.1, 20]];
function letra(ch, c) {
  const k = 3, o = 4.2, h = c / 2, a = (x, y) => `${n(x)},${n(y)}`;
  switch (ch) {
    case 'A': { const x3 = 0.2 + (h - 1.4) * (7.6 / 22.4); return `M${a(-1, 23.4)}L${a(h - 0.8, -5.4)}M${a(c + 1, 23.4)}L${a(h + 0.8, -5.4)}M${a(x3, 12.6)}H${n(c - x3)}`; }
    case 'S': return `M${a(c, 0)}H${k}Q0,0 0,${k}V${9 - k}Q0,9 ${k},9H${n(c - k)}Q${a(c, 9)} ${a(c, 9 + k)}V${18 - k}Q${a(c, 18)} ${a(c - k, 18)}H0`;
    case 'T': return `M0,0H${n(c)}M${a(h, 0)}V23`;
    case 'R': return `M0,23V0H${n(c - k)}Q${a(c, 0)} ${a(c, k)}V${9.6 - k}Q${a(c, 9.6)} ${a(c - k, 9.6)}H0M${a(c * 0.46, 9.6)}L${a(c + 1.4, 23)}`;
    case 'L': return `M0,-4V18H${n(c)}`;
    case 'M': return `M0,23V-0.5L${a(h, 12)}L${a(c, -0.5)}V23`;
    case 'O': return `M${o},0H${n(c - o)}Q${a(c, 0)} ${a(c, o)}V${18 - o}Q${a(c, 18)} ${a(c - o, 18)}H${o}Q0,18 0,${18 - o}V${o}Q0,0 ${o},0Z`;
    case 'P': return `M0,23V0H${n(c - k)}Q${a(c, 0)} ${a(c, k)}V${10.6 - k}Q${a(c, 10.6)} ${a(c - k, 10.6)}H0`;
    case 'H': return `M0,-4V23M${a(c, -4)}V23M0,9H${n(c)}`;
    case 'I': return 'M0,-4V23';
    case 'Y': return `M${a(-1.2, -5)}L${a(h, 9)}L${a(c + 1.2, -5)}M${a(h, 9)}V23`;
    case 'E': return `M${a(c, 0)}H0V18H${n(c)}M0,9H${n(c * 0.88)}`;
    default: return '';
  }
}
const leyenda = (() => { const y0 = TG.top + TG.w / 2; let s = '', cola = '';
  for (const [c0, x0, w] of TAG) { const c = w - TG.w, t = `translate(${n(x0 + TG.w / 2)} ${n(y0)})`; s += `<path transform="${t}" d="${letra(c0 === 'Q' ? 'O' : c0, c)}"/>`; if (c0 === 'Q') cola = `<path transform="${t}" d="M${n(c * 0.5)},12L${n(c + 1)},21.4"/>`; }
  return { s, cola }; })();
const D = { x: 451, y0: 311, y1: 670.5, w: 3.3, yc: 490 };
const raya = `M${D.x},${D.y0}Q${n(D.x + D.w * 2)},${D.yc} ${D.x},${D.y1}Q${n(D.x - D.w * 2)},${D.yc} ${D.x},${D.y0}Z`;

const PIEZAS = [['body', 'icon', cuerpo, 'dk'], ['arc', 'icon', arco, 'blI'], ['seg', 'icon', segmento, 'blI'], ...SQ.map((q, i) => [`sq${i}`, 'icon', cuadro(q), 'blI']), ['div', 'div', raya, 'dv'], ['M', 'word', palabra.M, 'blW'], ['o', 'word', palabra.o, 'sv'], ['r', 'word', palabra.r, 'sv'], ['p', 'word', palabra.p, 'sv'], ['H', 'word', palabra.H, 'blW'], ['dot', 'word', palabra.dot, 'blW'], ['q', 'word', palabra.q, 'sv']];
const STK = 1.15;
const FORMAS = {
  full: { vb: [-18, 238, 1576, 494], parts: ['icon', 'div', 'word', 'tag'] },
  stack: { vb: [437, -194, 1121, 900], parts: ['icon', 'word', 'tag'], iconT: `translate(${n(997.5 - CX * STK)} ${n(80.9 - CY * STK)}) scale(${STK})` },
  icon: { vb: [-21, 238, 494, 494], parts: ['icon'] },
  word: { vb: [470, 356, 1056, 278], parts: ['word'] },
};
const lin = (id, x1, y1, x2, y2, st) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;

function arma(forma, oscuro) {
  const L = FORMAS[forma], vb = L.vb, hay = (k) => L.parts.includes(k), T = L.iconT ? ` transform="${L.iconT}"` : '';
  let defs = lin('dk', 40, 300, 300, 690, oscuro ? [[0, '#4A4E57'], [0.3, '#1D1F23'], [0.55, '#3A3D45'], [0.8, '#121316'], [1, '#2B2D33']] : [[0, '#3C3F46'], [0.3, '#141518'], [0.55, '#2D2F35'], [0.8, '#0A0B0D'], [1, '#222428']])
    + lin('blI', 90, 290, 400, 690, [[0, '#0A47C8'], [0.2, '#3A97FF'], [0.42, '#0B52DC'], [0.68, '#052B8C'], [0.86, '#0E5BEA'], [1, '#2C86FF']])
    + lin('blW', 0, 372, 0, 573, [[0, '#0A6BFF'], [0.14, '#2C8CFF'], [0.48, '#0A49D6'], [0.72, '#062E98'], [0.9, '#0A46DE'], [1, '#1466FF']])
    + lin('sv', 0, 436, 0, 618, [[0, '#FFFFFF'], [0.2, '#DCDDE0'], [0.42, '#B0B1B5'], [0.6, '#8A8C92'], [0.72, '#BFC0C4'], [1, '#7B7D84']])
    + lin('tg', 0, 633, 0, 656, [[0, '#FFFFFF'], [0.55, '#A4A8AF'], [1, '#E4E6EA']]) + lin('dv', 0, 311, 0, 671, [[0, '#062E98'], [0.5, '#9AD8FF'], [1, '#062E98']]);
  if (hay('tag')) defs += `<clipPath id="tc"><rect x="500" y="${TG.top}" width="975" height="${n(TG.bot - TG.top)}"/></clipPath>`;
  const cada = (f) => { let ic = '', o = ''; for (const q of PIEZAS) if (hay(q[1])) q[1] === 'icon' ? (ic += f(q)) : (o += f(q)); return (ic ? `<g${T}>${ic}</g>` : '') + o; };
  const silueta = (c, extra = '') => `<g fill="${c}" ${extra}>${cada((q) => `<path d="${q[2]}"/>`)}</g>`;
  const tag = (c, w = TG.w) => (hay('tag') ? `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-miterlimit="8"><g clip-path="url(#tc)">${leyenda.s}</g>${leyenda.cola}</g>` : '');
  const caja = `x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"`;
  if (hay('icon')) {
    const zA = [[-260, -260], [SA[1] + 2, -260], [SA[1] + 2, r2(SA[0])], [SA[0] - 0.5, r2(SA[0])], [V1.x, V1.y + VH + 5], [-260, -260 + K2 + 5]].map((q) => p(q[0], q[1])).join(' ');
    const zB = []; const g = (t, r) => p(r * Math.cos((t * Math.PI) / 180), -r * Math.sin((t * Math.PI) / 180));
    for (let t = 100; t <= 236; t += 8.5) zB.push(g(t, 270)); for (let t = 236; t >= 100; t -= 8.5) zB.push(g(t, 130));
    defs += `<filter id="mb" x="-400" y="-200" width="1400" height="1400" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="22"/><feComponentTransfer><feFuncR type="linear" slope="2" intercept="-1"/><feFuncG type="linear" slope="2" intercept="-1"/><feFuncB type="linear" slope="2" intercept="-1"/></feComponentTransfer></filter><mask id="bm" maskUnits="userSpaceOnUse" x="-100" y="100" width="700" height="800"><g filter="url(#mb)"><rect x="-400" y="-200" width="1400" height="1400" fill="#fff"/><polygon points="${zA}" fill="#000"/><polygon points="${zB.join(' ')}" fill="#000"/></g></mask>`;
  }
  const canto = oscuro ? '#02040A' : '#070A12';
  defs += `<filter id="bv" ${caja} filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="2.2" dy="2.2" result="a"/><feComposite in="SourceAlpha" in2="a" operator="out" result="hi"/><feOffset in="SourceAlpha" dx="-2.2" dy="-2.2" result="b"/><feComposite in="SourceAlpha" in2="b" operator="out" result="lo"/><feFlood flood-color="#FFFFFF" flood-opacity="0.75"/><feComposite in2="hi" operator="in"/><feGaussianBlur stdDeviation="0.7" result="hi2"/><feFlood flood-color="#000614" flood-opacity="0.6"/><feComposite in2="lo" operator="in"/><feGaussianBlur stdDeviation="0.8" result="lo2"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="lo2"/><feMergeNode in="hi2"/></feMerge><feComposite in2="SourceAlpha" operator="in"/></filter>`;
  defs += `<mask id="sm" maskUnits="userSpaceOnUse" ${caja}>${silueta('#fff')}${tag('#fff')}</mask>` + lin('sh', vb[0], vb[1], vb[0] + vb[2] * 0.42, vb[1] + vb[3], [[0, '#fff', 0], [0.34, '#fff', 0], [0.46, '#fff', 0.34], [0.52, '#fff', 0.1], [0.62, '#fff', 0], [0.8, '#fff', 0], [0.88, '#fff', 0.2], [1, '#fff', 0]]);
  const rellenos = cada((q) => (q[0] === 'body' ? `<path d="${q[2]}" fill="url(#dk)"/><path d="${q[2]}" fill="url(#blI)" mask="url(#bm)"/>` : `<path d="${q[2]}" fill="url(#${q[3]})"/>`)) + tag('url(#tg)');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}" role="img" aria-label="Morphiq"><defs>${defs}</defs>${silueta('none', `stroke="${canto}" stroke-width="5" stroke-linejoin="round"`)}${tag(canto, TG.w + 2)}<g filter="url(#bv)">${rellenos}</g><g mask="url(#sm)"><rect ${caja} fill="url(#sh)"/></g></svg>`;
}

mkdirSync('public/marca', { recursive: true });
for (const f of Object.keys(FORMAS)) for (const o of [false, true]) writeFileSync(`public/marca/morphiq-${f}${o ? '-oscuro' : ''}-v4.svg`, arma(f, o));
writeFileSync('src/components/inicio/simbolo.js', `/* Generado por scripts/logo-morphiq.mjs: los contornos del símbolo de Morphiq, en las unidades del original. */\nexport const CENTRO = [${CX}, ${CY}];\nexport const RADIO = ${R};\n/* El cuerpo (M y H) y las piezas azules. */\nexport const CUERPO = '${cuerpo}';\nexport const AZULES = ${JSON.stringify([arco, segmento, ...SQ.map(cuadro)])};\n`);
console.log('✓ logo de Morphiq: 8 archivos y el contorno para el 3D');
