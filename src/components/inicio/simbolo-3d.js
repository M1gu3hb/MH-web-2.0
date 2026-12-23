/**
 * EL SÍMBOLO DE MORPHIQ, en metal. Los mismos contornos del logo con cuerpo: la M y la H en cromo, las piezas azules en
 * esmalte. No lo ilumina ninguna lámpara: refleja un estudio de colores que es el fondo de la página, así que de día brilla
 * con el cielo y de noche con la brasa.
 *
 * Sólo dibuja cuando algo se mueve: el puntero lo ladea, el desplazamiento lo gira y solo respira muy poco.
 */
import * as T from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

import { PIDE_3D } from '~/maqueta/tarjeta';
import { PALETAS } from '~/tokens';

import { AZULES, CENTRO, CUERPO, RADIO } from './simbolo';

/** El estudio que refleja: un domo con los colores de la malla, dos cajas de luz y un horizonte oscuro que dibuja el filo. */
function estudio(paleta, noche) {
  const { malla, papel } = PALETAS[paleta][noche ? 'dark' : 'light'];
  const e = new T.Scene();
  const c = document.createElement('canvas');
  [c.width, c.height] = [1024, 512];
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  if (noche) [[0, '#7d8194'], [0.3, '#4a4c5a'], [0.41, '#f1eeee'], [0.49, '#d6d4d9'], [0.535, '#9d9ba5'], [0.58, '#46444f'], [0.63, '#17120f'], [0.7, '#ff9a55'], [0.78, '#4a2412'], [1, '#0a0807']].forEach(([p, k]) => g.addColorStop(p, k));
  else [[0, malla[2]], [0.28, '#e6efff'], [0.4, '#ffffff'], [0.495, '#f3f6fe'], [0.53, '#cdd6f0'], [0.57, '#8d9dd0'], [0.61, '#4a5b9a'], [0.655, '#26305a'], [0.74, malla[2]], [0.86, '#ffffff'], [1, papel]].forEach(([p, k]) => g.addColorStop(p, k));
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 512);
  const mancha = (cx, cy, r, color, a) => {
    const m = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    m.addColorStop(0, color);
    m.addColorStop(1, `${color}00`);
    x.globalAlpha = a;
    x.fillStyle = m;
    x.fillRect(0, 0, 1024, 512);
    x.globalAlpha = 1;
  };
  mancha(190, 180, 150, malla[1], 0.42);
  mancha(830, 200, 170, noche ? '#ff8f45' : malla[2], 0.6);
  const tela = new T.CanvasTexture(c);
  tela.colorSpace = T.SRGBColorSpace;
  tela.mapping = T.EquirectangularReflectionMapping;
  e.add(new T.Mesh(new T.SphereGeometry(20, 48, 24), new T.MeshBasicMaterial({ map: tela, side: T.BackSide })));
  const caja = (w, h, p, color, fuerza) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(fuerza), side: T.DoubleSide }));
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    e.add(m);
  };
  caja(9, 3.4, [-7, 9, 7], '#ffffff', noche ? 2.2 : 5);
  caja(2.2, 11, [11, 2, 3], noche ? '#ffb27a' : '#ffffff', noche ? 3 : 4);
  caja(12, 0.9, [0, -6, 9], noche ? '#ff8f45' : '#ffffff', noche ? 1.6 : 2);
  return { escena: e, cierra: () => tela.dispose() };
}

const formas = (d) => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => p.toShapes());
/** El contorno con cuerpo: el canto va inflado, para que la luz lo recorra en vez de cortarse en una arista. */
function cuerpo(d, hondo, bisel) {
  const g = new T.ExtrudeGeometry(formas(d), { depth: hondo, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 10, curveSegments: 96 });
  g.translate(-CENTRO[0], -CENTRO[1], -hondo / 2);
  g.scale(1 / RADIO, 1 / RADIO, 1 / RADIO);
  g.rotateX(Math.PI); /* En el SVG la «y» baja. */
  /* Las tapas son planas y el canto es curvo: cada uno con sus normales, para que el reflejo no se arrugue donde se juntan. */
  const parte = (k) => {
    const { start, count } = g.groups[k];
    const o = new T.BufferGeometry();
    for (const n of ['position', 'normal']) o.setAttribute(n, new T.BufferAttribute(g.attributes[n].array.slice(start * 3, (start + count) * 3), 3));
    return o;
  };
  const tapas = parte(0);
  const n = tapas.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0, Math.sign(n.getZ(i)) || 1);
  return mergeGeometries([tapas, toCreasedNormals(parte(1), 0.7)]);
}

export function montarSimbolo({ lienzo, alPerder, foto = false }) {
  const contexto = lienzo.getContext('webgl2', foto ? { alpha: true, antialias: true, preserveDrawingBuffer: true } : PIDE_3D);
  const r = new T.WebGLRenderer({ canvas: lienzo, context: contexto, alpha: true, antialias: true });
  r.toneMapping = T.NeutralToneMapping;
  const e = new T.Scene();
  const camara = new T.PerspectiveCamera(26, 1, 0.1, 40);
  camara.position.z = 5.7;
  const cromo = new T.MeshPhysicalMaterial({ color: '#eef1f8', metalness: 1, roughness: 0.13, clearcoat: 0.6, clearcoatRoughness: 0.08 });
  const esmalte = new T.MeshPhysicalMaterial({ color: '#1257ff', metalness: 0.55, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, emissive: '#0a2bd0', emissiveIntensity: 0.12 });
  const grupo = new T.Group();
  grupo.add(new T.Mesh(cuerpo(CUERPO, 34, 9), cromo));
  const azules = AZULES.map((d, k) => {
    const m = new T.Mesh(cuerpo(d, k > 1 ? 20 : 32, k > 1 ? 6 : 9), esmalte);
    grupo.add(m);
    return m;
  });
  e.add(grupo);
  const pm = new T.PMREMGenerator(r);
  let mapa = null;

  const de = { x: 0, y: 0, giro: 0, abre: foto ? 1 : 0 };
  const va = { x: 0, y: 0, giro: 0, abre: 1 };
  const vel = { x: 0, y: 0, giro: 0, abre: 0 };
  let raf = 0;
  let antes = 0;
  let viva = false;
  let respira = 0;
  let quieta = false;
  const pinta = () => {
    const h = quieta ? 0 : Math.sin(respira * 0.6);
    grupo.rotation.set(0.06 - de.y * 0.34 + h * 0.02, -0.42 + de.x * 0.62 + de.giro + h * 0.05, 0);
    grupo.position.y = h * 0.018;
    /* Al llegar, las piezas azules bajan a su sitio. */
    azules.forEach((m, k) => {
      const f = 1 - Math.min(1, Math.max(0, de.abre * (1 + k * 0.12)));
      m.position.set((k ? 0.5 : -0.2) * f, (0.55 + k * 0.12) * f, (0.9 + k * 0.25) * f);
    });
    r.render(e, camara);
  };
  const paso = (t) => {
    raf = 0;
    const dt = Math.min(0.034, (t - antes) / 1000 || 0.016);
    antes = t;
    respira += dt;
    for (const k of Object.keys(va)) {
      const duro = k === 'abre' ? 46 : 60;
      const freno = k === 'abre' ? 8.6 : 11;
      vel[k] += ((va[k] - de[k]) * duro - vel[k] * freno) * dt;
      de[k] += vel[k] * dt;
    }
    pinta();
    if (viva) raf = requestAnimationFrame(paso);
  };
  const medir = () => {
    const { clientWidth: w, clientHeight: h } = lienzo;
    if (!w) return;
    r.setPixelRatio(foto ? 1 : Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 1.75));
    r.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    if (mapa && !viva) pinta();
  };
  const ro = new ResizeObserver(medir);
  if (!foto) ro.observe(lienzo);
  const cae = (ev) => {
    ev.preventDefault();
    alPerder?.();
  };
  lienzo.addEventListener('webglcontextlost', cae);
  medir();

  return {
    vestir(paleta, noche) {
      const s = estudio(paleta, noche);
      mapa?.dispose();
      mapa = pm.fromScene(s.escena, 0.012).texture;
      s.cierra();
      e.environment = mapa;
      r.toneMappingExposure = noche ? 0.95 : 0.98;
      cromo.color.set(noche ? '#d9d5d2' : '#eef1f8');
      esmalte.emissiveIntensity = noche ? 0.22 : 0.12;
      pinta();
    },
    mira(x, y) {
      va.x = x;
      va.y = y;
    },
    gira(g) {
      va.giro = g;
    },
    andar(si) {
      viva = si && !quieta;
      if (viva && !raf) {
        antes = performance.now();
        raf = requestAnimationFrame(paso);
      }
    },
    quieta(si) {
      quieta = si;
      if (si) {
        Object.assign(de, { abre: 1 });
        viva = false;
        pinta();
      }
    },
    talla(n) {
      r.setPixelRatio(1);
      r.setSize(n, n, false);
      camara.aspect = 1;
      camara.updateProjectionMatrix();
      pinta();
    },
    desmontar() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      lienzo.removeEventListener('webglcontextlost', cae);
      grupo.traverse((o) => o.geometry?.dispose());
      cromo.dispose();
      esmalte.dispose();
      mapa?.dispose();
      pm.dispose();
      r.dispose();
    },
  };
}
