/* La página con la que scripts/objetos.mjs fotografía los objetos. No va en el sitio. */
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

import { armarObjeto, OBJETOS } from './catalogo';

window.objetos = Object.keys(OBJETOS);
window.foto = async (id, noche, lado = 1000) => {
  await Promise.all(['300', '500', '600'].map((p) => document.fonts.load(`${p} 40px Geist`)));
  const dibujo = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  dibujo.setSize(lado, lado);
  dibujo.toneMapping = T.NeutralToneMapping;
  dibujo.shadowMap.enabled = true;
  dibujo.shadowMap.type = T.VSMShadowMap;
  const pmrem = new T.PMREMGenerator(dibujo);
  const { taller, camara } = armarObjeto(id, noche);
  taller.escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
  taller.escena.environmentIntensity = noche ? 0.2 : 0.75;
  dibujo.render(taller.escena, camara);
  const url = dibujo.domElement.toDataURL('image/png');
  taller.desmontar();
  dibujo.dispose();
  dibujo.forceContextLoss();
  return url;
};

/** El símbolo de la portada, visto como llega (para la imagen que va mientras el 3D carga). */
window.fotoSimbolo = async (noche) => {
  const { montarSimbolo } = await import('../inicio/simbolo-3d.js');
  const lienzo = document.createElement('canvas');
  const s = montarSimbolo({ lienzo, foto: true });
  s.talla(1100);
  s.quieta(true);
  s.vestir('electrico', noche);
  const u = lienzo.toDataURL('image/png');
  s.desmontar();
  return u;
};
