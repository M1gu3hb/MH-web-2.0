/**
 * LOS OBJETOS: uno por giro y uno por servicio, hechos con el taller de la maqueta del punto de venta (mismas formas, mismo
 * material). `node scripts/objetos.mjs` los fotografía de día y de noche en public/objetos/.
 */
import * as T from 'three';

import { GIRO, Taller } from '~/maqueta/taller';

const TINTA = '#23202b';
const HUESO = '#f6f1e8';
const vidrio = (t, color, mas) => t.material(color, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.12, ...mas });
const metal = (t, color = '#d9d8e0') => t.material(color, { metalness: 0.75, roughness: 0.26, clearcoat: 0.5 });
const redondo = (w, h, r) => {
  const s = new T.Shape();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h).lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r).lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
};
const letra = (c, texto, x, y, px, color, peso = 500, donde = 'left') => {
  c.fillStyle = color;
  c.font = `${peso} ${px}px Geist, sans-serif`;
  c.textAlign = donde;
  c.fillText(texto, x, y);
};
const raya = (c, x, y, w, h, color, r = h / 2) => {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const degradado = (c, w, h, [a, b, d]) => {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, a);
  g.addColorStop(0.55, b);
  g.addColorStop(1, d);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
};
const papelito = (t, w, h, filas, x, y, z, giro = 0) => {
  const tela = t.tela(300, Math.round((300 * h) / w), (c, W, H) => {
    c.fillStyle = '#fffefb';
    c.fillRect(0, 0, W, H);
    filas.forEach(([ancho, alto = 12, color = '#23202b'], i) => raya(c, 34, 40 + i * 34, ancho * (W - 68), alto, color));
  });
  const o = t.caja(w, h, 0.04, 0.02, '#fffefb', x, y, z);
  o.rotation.z = giro;
  const l = t.lamina(w * 0.98, h * 0.98, new T.MeshBasicMaterial({ map: tela }), x, y, z + 0.024);
  l.rotation.z = giro;
};

export const OBJETOS = {
  /* ── Los giros ── */
  restaurante(t) {
    const losa = vidrio(t, '#fbf7f0');
    t.torno([[0, 0], [1.1, 0.02], [1.62, 0.2], [1.7, 0.26], [1.6, 0.27], [1.05, 0.12], [0, 0.1]], losa, 0, 0, 0);
    t.tubo(1.02, 1.02, 0.05, '#7fa650', 0, 0.16, 0);
    const pan = t.material('#f2bd63', { roughness: 0.5 });
    [[-0.62, 0.16, 0.5], [-0.02, 0.02, 0.5], [0.56, -0.12, 0.5]].forEach(([x, z, g], k) => {
      t.dentro(x, 0.74, z, (gr) => {
        gr.rotation.set(0, g + 0.62, 0);
        /* La tortilla doblada: dos medias lunas que se abren hacia arriba y se juntan en la curva de abajo. */
        const media = new T.Shape();
        media.absarc(0, 0, 0.62, Math.PI, Math.PI * 2, false);
        media.closePath();
        t.placa(media, 0.03, 0.03, pan, 0, 0, 0.05).rotation.x = 0.26;
        t.placa(media, 0.03, 0.03, pan, 0, 0, -0.11).rotation.x = -0.26;
        const colores = [['#b5522a', '#6fa03a', '#e8412f', '#b5522a', '#fff3da', '#6fa03a'], ['#a8452a', '#fff3da', '#6fa03a', '#e8412f', '#a8452a', '#6fa03a'], ['#6fa03a', '#b5522a', '#fff3da', '#6fa03a', '#e8412f', '#b5522a']][k];
        colores.forEach((color, i) => {
          const u = -0.46 + i * 0.184;
          t.bola(0.145, t.material(color, { roughness: 0.42 }), u, 0.03 + (i % 2) * 0.05, (i % 2 ? 0.05 : -0.04));
          t.bola(0.12, t.material(colores[(i + 2) % 6], { roughness: 0.42 }), u + 0.07, -0.06, i % 2 ? -0.07 : 0.07);
        });
      });
    });
    t.dentro(1.42, 0.38, 0.72, () => {
      t.torno([[0, 0], [0.24, 0.02], [0.34, 0.2], [0.33, 0.27], [0.27, 0.27], [0, 0.22]], vidrio(t, '#2b2a33'), 0, -0.2, 0);
      t.tubo(0.26, 0.26, 0.05, '#d8412f', 0, 0.02, 0);
    });
  },
  cafeteria(t) {
    t.dentro(0, 0, 0, () => {
      t.torno([[0, 0], [0.66, 0], [0.7, 0.04], [0.98, 2.12], [1.02, 2.16], [0.96, 2.18], [0.92, 2.12], [0.66, 0.12], [0, 0.1]], t.material('#fbf6ee', { roughness: 0.55, side: T.DoubleSide }), 0, 0, 0);
      const faja = t.tela(1024, 256, (c, w, h) => {
        c.fillStyle = '#c98a55';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 64; i++) raya(c, i * 16 + 5, 0, 5, h, 'rgba(90,48,20,.16)', 0);
        letra(c, 'Dani', w * 0.25, h * 0.66, 128, '#3a2113', 500, 'center');
      });
      const f = t.pon(new T.CylinderGeometry(0.945, 0.83, 0.86, 64, 1, true), new T.MeshPhysicalMaterial({ map: faja, roughness: 0.8, side: T.DoubleSide }), 0, 1.12, 0);
      f.rotation.y = -Math.PI * 0.42;
      t.tubo(0.9, 0.9, 0.05, t.material('#4a2a18', { roughness: 0.2, clearcoat: 1 }), 0, 1.98, 0);
      t.torno([[0, 0], [0.62, 0]], t.material('#e9c9a2', { side: T.DoubleSide }), 0, 2.012, 0).scale.setScalar(0.9);
    });
    t.dentro(0.34, 2.92, 0.06, (g) => {
      g.rotation.set(0.16, 0, -0.34);
      const tapa = t.material('#26232e', { roughness: 0.35, clearcoat: 0.6 });
      t.torno([[0, 0.26], [0.74, 0.26], [0.82, 0.2], [0.86, 0.02], [1.06, -0.02], [1.07, -0.12], [0.98, -0.13], [0.96, -0.04], [0, -0.02]], tapa, 0, 0, 0);
      t.caja(0.34, 0.03, 0.12, 0.014, '#0e0d13', 0, 0.27, 0.46);
    });
  },
  tienda(t) {
    const azul = vidrio(t, '#4f7ff0', { roughness: 0.3 });
    t.caja(2.5, 1.02, 1.5, 0.26, azul, 0, 0.55, 0);
    const cara = t.tela(512, 512, (c, w, h) => {
      raya(c, 6, 6, w - 12, h - 12, '#fffdf8', w / 2);
      c.strokeStyle = '#23202b';
      c.lineCap = 'round';
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const l = i % 5 ? 0.9 : 0.82;
        c.lineWidth = i % 5 ? 5 : 10;
        c.beginPath();
        c.moveTo(w / 2 + Math.cos(a) * w * 0.47 * l, h / 2 + Math.sin(a) * h * 0.47 * l);
        c.lineTo(w / 2 + Math.cos(a) * w * 0.45, h / 2 + Math.sin(a) * h * 0.45);
        c.stroke();
      }
      letra(c, 'kg', w / 2, h * 0.76, 62, '#6a6675', 500, 'center');
    });
    const disco = t.tubo(0.44, 0.44, 0.08, HUESO, 0, 0.56, 0.76);
    disco.rotation.x = GIRO;
    t.lamina(0.84, 0.84, new T.MeshBasicMaterial({ map: cara, transparent: true }), 0, 0.56, 0.806);
    const aguja = t.caja(0.045, 0.34, 0.03, 0.014, '#e8412f', 0.09, 0.66, 0.83);
    aguja.rotation.z = -0.62;
    t.tubo(0.14, 0.2, 0.32, metal(t, '#a9a8b4'), 0, 1.2, 0);
    t.torno([[0, 0], [1.1, 0.03], [1.5, 0.3], [1.55, 0.36], [1.5, 0.37], [1.06, 0.1], [0, 0.07]], t.material('#e3e1e8', { metalness: 0.6, roughness: 0.28, side: T.DoubleSide }), 0, 1.36, 0);
    const jito = vidrio(t, '#e2402e');
    [[-0.52, 0.12, 0.36], [0.12, 0.36, 0.38], [0.02, -0.4, 0.36], [0.66, -0.02, 0.35], [-0.1, 0.02, 0.38, 0.52]].forEach(([x, z, r, alto = 0]) => {
      t.bola(r, jito, x, 1.76 + alto, z).scale.y = 0.88;
      t.tubo(0.02, 0.03, 0.12, '#5c8a35', x, 1.76 + alto + r * 0.88, z);
      for (let i = 0; i < 5; i++) t.caja(0.16, 0.02, 0.05, 0.009, '#5c8a35', x + Math.cos((i / 5) * 6.28) * 0.07, 1.76 + alto + r * 0.84, z + Math.sin((i / 5) * 6.28) * 0.07).rotation.y = (-i / 5) * 6.28;
    });
  },
  ferreteria(t) {
    t.dentro(-0.3, 1.02, 0, (g) => {
      g.rotation.y = 0.1;
      t.placa(redondo(1.9, 1.86, 0.62), 0.78, 0.09, vidrio(t, '#ffc02e', { roughness: 0.3 }), 0, 0, -0.39);
      t.tubo(0.6, 0.6, 0.06, TINTA, 0, 0.02, 0.5).rotation.x = GIRO;
      t.tubo(0.47, 0.47, 0.08, '#ffd66b', 0, 0.02, 0.5).rotation.x = GIRO;
      t.caja(0.42, 0.18, 0.34, 0.07, '#e8412f', 0.5, 1.02, 0.02);
      t.caja(0.22, 1.2, 0.5, 0.08, TINTA, -1.02, -0.06, 0.02);
    });
    const cinta = t.tela(2048, 160, (c, w, h) => {
      c.fillStyle = '#ffd94f';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i <= 90; i++) raya(c, i * 22.4 + 12, 0, 5, i % 10 ? (i % 5 ? 40 : 60) : 92, '#23202b', 0);
      for (let i = 1; i < 9; i++) letra(c, String(i * 10), i * 224 + 30, 140, 66, i === 3 ? '#e8412f' : '#23202b', 600);
    });
    const tira = t.caja(2.9, 0.035, 0.52, 0.012, [0, 1, 2, 3, 4, 5].map((i) => (i === 2 ? new T.MeshPhysicalMaterial({ map: cinta, roughness: 0.4, clearcoat: 0.5 }) : t.material('#f0c93a'))), 2.02, 0.16, 0.02);
    tira.castShadow = true;
    t.caja(0.06, 0.34, 0.56, 0.02, metal(t), 3.48, 0.08, 0.02);
    [[1.25, 1.0, 0.5], [1.95, 1.12, -0.3]].forEach(([x, z, g]) =>
      t.dentro(x, 0.16, z, (gr) => {
        gr.rotation.set(GIRO, 0, g);
        const acero = metal(t, '#b9b8c4');
        t.tubo(0.2, 0.16, 0.12, acero, 0, 0.42, 0, 6);
        t.tubo(0.085, 0.085, 0.74, acero, 0, 0, 0);
        for (let i = 0; i < 9; i++) t.pon(new T.TorusGeometry(0.09, 0.022, 8, 24), acero, 0, 0.24 - i * 0.07, 0).rotation.x = GIRO + 0.1;
      })
    );
  },
  estetica(t) {
    const rosa = vidrio(t, '#ff7fb2', { roughness: 0.28 });
    t.dentro(-0.1, 1.72, 0, (g) => {
      g.rotation.z = 0.12;
      const cuerpo = t.torno([[0, -1.05], [0.5, -1.02], [0.66, -0.8], [0.7, -0.3], [0.62, 0.3], [0.5, 0.95], [0.46, 1.0], [0.4, 0.98]], rosa, 0, 0, 0);
      cuerpo.rotation.z = -GIRO;
      const boca = t.torno([[0.47, 0], [0.5, 0.04], [0.42, 0.5], [0.46, 0.54], [0.38, 0.54], [0.4, 0.04]], t.material(TINTA, { side: T.DoubleSide }), 0.96, 0, 0);
      boca.rotation.z = -GIRO;
      const rejilla = t.tubo(0.44, 0.44, 0.05, TINTA, -1.05, 0, 0);
      rejilla.rotation.z = GIRO;
      [0.12, 0.24, 0.36].forEach((r) => (t.pon(new T.TorusGeometry(r, 0.018, 8, 36), '#ffb7d3', -1.085, 0, 0).rotation.y = GIRO));
      t.dentro(-0.28, -1.02, 0, (m) => {
        m.rotation.z = -0.16;
        t.caja(0.46, 1.36, 0.42, 0.2, rosa, 0, 0, 0);
        t.caja(0.05, 0.36, 0.2, 0.02, '#fff3f8', 0.23, 0.26, 0);
        t.caja(0.03, 0.1, 0.12, 0.012, '#ff4d92', 0.26, 0.34, 0);
      });
    });
    t.dentro(1.4, 0.12, 1.0, (g) => {
      g.rotation.y = 0.42;
      const pasta = vidrio(t, '#6a46d8');
      t.caja(1.9, 0.12, 0.2, 0.05, pasta, 0, 0, -0.2);
      for (let i = 0; i < 22; i++) t.caja(0.045, 0.09, 0.5, 0.02, pasta, -0.88 + i * 0.084, 0, 0.1);
    });
  },
  /* ── Los servicios ── */
  web(t) {
    const pantalla = t.tela(1200, 780, (c, w, h) => {
      degradado(c, w, h, ['#fbffec', '#d4f55f', '#c7b4ff']);
      raya(c, 44, 40, 1112, 74, 'rgba(255,255,255,.72)', 37);
      raya(c, 74, 62, 120, 30, '#15161c', 15);
      [560, 700, 840].forEach((x) => raya(c, x, 70, 96, 14, 'rgba(21,22,28,.45)'));
      raya(c, 1000, 52, 132, 50, '#15161c', 25);
      raya(c, 60, 210, 560, 62, '#15161c', 14);
      raya(c, 60, 300, 420, 62, '#15161c', 14);
      raya(c, 60, 408, 380, 16, 'rgba(21,22,28,.4)');
      raya(c, 60, 440, 320, 16, 'rgba(21,22,28,.4)');
      raya(c, 60, 510, 220, 76, '#15161c', 38);
      raya(c, 690, 190, 450, 520, 'rgba(255,255,255,.62)', 44);
      raya(c, 722, 222, 386, 260, '#ff8a5c', 28);
      raya(c, 722, 516, 240, 22, '#15161c', 11);
      raya(c, 722, 560, 160, 16, 'rgba(21,22,28,.4)');
      raya(c, 990, 612, 118, 62, '#15161c', 31);
    });
    t.dentro(0, 1.36, 0, (g) => {
      g.rotation.x = -0.12;
      t.caja(3.5, 2.36, 0.16, 0.1, vidrio(t, '#fdfcff'), 0, 0, 0);
      t.lamina(3.26, 2.12, new T.MeshBasicMaterial({ map: pantalla }), 0, 0, 0.083);
    });
    t.caja(3.7, 0.12, 2.1, 0.06, metal(t, '#e6e5ec'), 0, 0.02, 1.06);
    t.caja(3.2, 0.03, 0.98, 0.014, '#c9c7d3', 0, 0.09, 0.74);
    for (let f = 0; f < 4; f++) for (let i = 0; i < 12; i++) t.caja(0.21, 0.05, 0.18, 0.03, '#fbfaff', -1.43 + i * 0.26, 0.115, 0.4 + f * 0.225);
    t.caja(1.1, 0.02, 0.58, 0.01, '#d6d4de', 0, 0.085, 1.66);
  },
  sistemas(t) {
    const pantalla = t.tela(1024, 720, (c, w, h) => {
      degradado(c, w, h, ['#eef2ff', '#6f97ff', '#2f5bff']);
      letra(c, '$47,386', 60, 190, 150, '#15161c', 300);
      raya(c, 60, 240, 240, 18, 'rgba(21,22,28,.45)');
      [90, 130, 210, 160, 260, 330, 250, 300].forEach((a, i) => raya(c, 70 + i * 112, 660 - a, 56, a, i === 5 ? '#15161c' : 'rgba(255,255,255,.75)', 28));
    });
    t.dentro(0, 1.5, 0, (g) => {
      g.rotation.x = -0.24;
      t.caja(2.9, 2.06, 0.2, 0.12, TINTA, 0, 0, 0);
      t.lamina(2.68, 1.86, new T.MeshBasicMaterial({ map: pantalla }), 0, 0, 0.103);
    });
    t.caja(0.5, 0.8, 0.3, 0.1, '#2f2c38', 0, 0.42, -0.2);
    t.caja(3.3, 0.5, 1.7, 0.12, vidrio(t, '#f4f2f8'), 0, 0.02, 0.1);
    t.caja(2.9, 0.34, 0.16, 0.05, '#e4e1ec', 0, 0.02, 0.98);
    t.tubo(0.07, 0.07, 0.06, metal(t), 0, 0.02, 1.08).rotation.x = GIRO;
    papelito(t, 0.62, 1.1, [[0.7, 16], [1], [0.8], [1], [0.6], [1, 20]], 1.86, 0.8, 0.45, -0.08);
    t.caja(0.95, 0.62, 0.95, 0.14, '#2b2834', 1.86, 0.1, 0.2);
  },
  crm(t) {
    const burbuja = (w, h, color, x, y, z, g, filas) =>
      t.dentro(x, y, z, (gr) => {
        gr.rotation.set(0, g, 0);
        t.placa(redondo(w, h, 0.36), 0.22, 0.07, vidrio(t, color, { roughness: 0.3 }), 0, 0, 0);
        const cola = new T.Shape();
        cola.moveTo(0, 0).lineTo(0.5, 0.12).lineTo(0.05, -0.42).closePath();
        t.placa(cola, 0.2, 0.05, vidrio(t, color, { roughness: 0.3 }), -w / 2 + 0.24, -h / 2 + 0.04, 0.01);
        filas(w, h);
      });
    burbuja(2.5, 1.36, '#7a5cff', -0.5, 2.2, -0.5, 0.18, () => {
      t.caja(1.6, 0.13, 0.06, 0.03, '#ffffff', -0.2, 0.2, 0.32);
      t.caja(1.05, 0.13, 0.06, 0.03, '#cfc4ff', -0.475, -0.14, 0.32);
    });
    burbuja(2.2, 1.2, '#ffffff', 0.86, 0.92, 0.5, -0.12, () => {
      const cara = t.tubo(0.32, 0.32, 0.1, '#ffb23e', -0.62, 0.02, 0.32);
      cara.rotation.x = GIRO;
      t.bola(0.13, '#23202b', -0.62, 0.1, 0.38).scale.z = 0.3;
      t.caja(0.4, 0.17, 0.05, 0.08, '#23202b', -0.62, -0.13, 0.38);
      t.caja(1.0, 0.13, 0.06, 0.03, '#23202b', 0.36, 0.16, 0.32);
      t.caja(0.66, 0.13, 0.06, 0.03, '#b9b4c8', 0.19, -0.15, 0.32);
    });
  },
  software(t) {
    /* Piezas de armar, de madera pintada: cada una distinta y todas encajan. */
    const pinta = (color) => vidrio(t, color, { roughness: 0.32 });
    t.caja(1.36, 1.36, 1.36, 0.16, pinta('#2f5bff'), -0.86, 0.68, 0);
    t.tubo(0.66, 0.66, 1.36, pinta('#ff8a45'), 0.78, 0.68, 0.06);
    const arco = new T.Shape();
    arco.moveTo(-1.45, 0).lineTo(-1.45, 0.98).lineTo(1.45, 0.98).lineTo(1.45, 0).lineTo(0.62, 0).absarc(0, 0, 0.62, 0, Math.PI, false);
    arco.closePath();
    t.placa(arco, 1.0, 0.08, pinta('#cdf24b'), -0.04, 1.46, -0.5);
    t.bola(0.52, pinta('#ff5f9a'), 0.72, 2.98, 0);
    t.dentro(-0.6, 2.98, 0, (g) => {
      g.rotation.y = 0.5;
      t.caja(0.92, 0.92, 0.92, 0.12, pinta('#8b5cff'), 0, 0, 0);
    });
  },
  restaurantes(t) {
    OBJETOS.restaurante(t);
    t.dentro(-1.42, 0.2, -0.86, (g) => {
      g.rotation.y = 0.34;
      const qr = t.tela(420, 560, (c, w, h) => {
        c.fillStyle = '#fffefb';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#23202b';
        const n = 17;
        const m = 300 / n;
        let s = 7;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          s = (s * 16807) % 2147483647;
          const ojo = (i < 6 && j < 6) || (i < 6 && j > 10) || (i > 10 && j < 6);
          if (!ojo && s % 100 < 47) c.fillRect(60 + j * m, 60 + i * m, m + 0.5, m + 0.5);
        }
        [[0, 0], [0, 11], [11, 0]].forEach(([i, j]) => {
          c.fillRect(60 + j * m, 60 + i * m, 6 * m, 6 * m);
          c.clearRect(60 + (j + 1) * m, 60 + (i + 1) * m, 4 * m, 4 * m);
          c.fillStyle = '#fffefb';
          c.fillRect(60 + (j + 1) * m, 60 + (i + 1) * m, 4 * m, 4 * m);
          c.fillStyle = '#23202b';
          c.fillRect(60 + (j + 2) * m, 60 + (i + 2) * m, 2 * m, 2 * m);
        });
        letra(c, 'Menú', w / 2, 480, 76, '#23202b', 500, 'center');
      });
      t.caja(1.34, 1.78, 0.1, 0.05, HUESO, 0, 1.06, 0).rotation.x = -0.12;
      const l = t.lamina(1.24, 1.66, new T.MeshBasicMaterial({ map: qr }), 0, 1.06, 0.056);
      l.rotation.x = -0.12;
      t.caja(1.5, 0.24, 0.7, 0.08, '#a8754c', 0, 0.06, 0.04);
    });
  },
  facturacion(t) {
    t.dentro(-0.35, 1.72, 0, (g) => {
      g.rotation.z = 0.07;
      const hoja = t.tela(720, 960, (c, w, h) => {
        c.fillStyle = '#fffefb';
        c.fillRect(0, 0, w, h);
        raya(c, 60, 66, 200, 60, '#23202b', 14);
        letra(c, 'CFDI', w - 60, 116, 58, '#8a8696', 500, 'right');
        [0.9, 0.7, 0.8].forEach((a, i) => raya(c, 60, 200 + i * 46, a * 420, 16, '#c9c5d4'));
        for (let i = 0; i < 4; i++) {
          raya(c, 60, 400 + i * 66, 300, 18, '#6a6675');
          raya(c, w - 200, 400 + i * 66, 140, 18, '#6a6675');
        }
        raya(c, 60, 690, w - 120, 4, '#dcd8e6', 2);
        letra(c, '$1,240', 54, 812, 112, '#15161c', 300);
      });
      t.caja(2.3, 3.06, 0.09, 0.04, '#fffefb', 0, 0, 0);
      t.lamina(2.24, 3.0, new T.MeshBasicMaterial({ map: hoja }), 0, 0, 0.05);
    });
    t.dentro(1.0, 0.86, 0.6, (g) => {
      g.rotation.set(0.16, 0, -0.12);
      const verde = vidrio(t, '#2fae6b');
      const forma = new T.Shape();
      const n = 16;
      for (let i = 0; i <= n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2;
        const r = i % 2 ? 0.8 : 0.9;
        forma[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      t.placa(forma, 0.16, 0.06, verde, 0, 0, -0.1);
      const palomita = new T.Shape();
      palomita.moveTo(-0.42, 0.02).lineTo(-0.28, 0.16).lineTo(-0.08, -0.06).lineTo(0.32, 0.36).lineTo(0.46, 0.22).lineTo(-0.08, -0.34).closePath();
      t.placa(palomita, 0.06, 0.02, '#ffffff', 0, 0, 0.12);
    });
  },
};

const CAMARA = { restaurante: [0.05, 0.46, 3.9], cafeteria: [0.14, 1.62, 4.3], tienda: [0, 1.24, 4.0], ferreteria: [1.02, 0.86, 5.4], estetica: [0.44, 1.16, 4.7], web: [-0.3, 1.0, 5.3], sistemas: [0.28, 1.2, 4.9], crm: [0.2, 1.52, 4.4], software: [-0.02, 1.7, 4.6], restaurantes: [-0.22, 0.92, 4.7], facturacion: [0.12, 1.66, 4.6] };

/** Arma un objeto con su luz y su cámara. `mide`: cuánto cabe a lo ancho del cuadro. */
export function armarObjeto(id, noche) {
  const t = new Taller(noche);
  OBJETOS[id](t);
  const [x, y, ancho] = CAMARA[id];
  const sol = new T.DirectionalLight(noche ? '#ffd2a6' : '#fff4e2', noche ? 2.0 : 2.7);
  sol.position.set(-5, 9, 7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 30 });
  sol.shadow.radius = 7;
  sol.shadow.blurSamples = 20;
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.03;
  t.escena.add(sol, new T.HemisphereLight(noche ? '#8f7bd0' : '#ffffff', noche ? '#3a1f12' : '#e9d9ff', noche ? 0.5 : 0.75));
  if (noche) {
    const brasa = new T.PointLight('#ff8f45', 14, 14, 1.6);
    brasa.position.set(4.2, 2.6, 3.4);
    t.escena.add(brasa);
  }
  const camara = new T.PerspectiveCamera(16, 1, 1, 80);
  const lejos = ancho / 2 / Math.tan((8 * Math.PI) / 180);
  camara.position.set(x + lejos * 0.36, y + lejos * 0.36, lejos * 0.86);
  camara.lookAt(x, y, 0);
  return { taller: t, camara };
}
