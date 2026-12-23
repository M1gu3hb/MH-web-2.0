/**
 * MORPHIQPOS, la página del producto. Todo lo que se ve del punto de venta es el punto de venta: sus pantallas, su maqueta
 * y sus piezas, vivas (src/pos). Los textos viven en content/morphiqpos.js y config/pricing.js.
 *
 * El orden es el de las preguntas: qué es → cómo se usa un día → ¿sirve para mi giro? → qué controla → ¿se conecta con mi
 * página? → ¿de verdad es a mi medida? → ¿en qué aparatos? → cómo se contrata y cuánto cuesta → dudas → quiero verlo.
 */
import { Suspense, lazy, useEffect, useRef } from 'react';
import { ArrowDown02Icon } from '@hugeicons/core-free-icons';

import { Boton, Cabeza, Cierre, Icono, Llega, MarcaPos, Migas, Seccion, Titulo, contactoCon } from '../components/piezas';
import { Dia } from '../components/producto/Dia';
import Maqueta from '../components/producto/Maqueta';
import { Seo, nodoMigas, nodoPagina, nodoPreguntas } from '../lib/seo';
import { PLANES } from '../config/pricing';
import { DOMINIO, RUTAS } from '../config/rutas';
import { POS_CIERRE, POS_CINTA, POS_HERO, POS_MIGAS, POS_PREGUNTAS, POS_SEO } from '../content/morphiqpos';
import '../estilos/producto.css';

const Resto = lazy(() => import('../components/producto/Resto'));

/* El producto, descrito para un buscador. El precio va como «desde», igual que en /precios. */
function nodoProducto() {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${DOMINIO}${RUTAS.morphiqpos}#producto`,
    name: 'MorphiqPOS',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Punto de venta',
    operatingSystem: 'Web, Windows, Android',
    description: POS_SEO.description,
    url: `${DOMINIO}${RUTAS.morphiqpos}`,
    inLanguage: 'es-MX',
    publisher: { '@id': `${DOMINIO}/#organizacion` },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'MXN',
      availability: 'https://schema.org/InStock',
      priceSpecification: { '@type': 'PriceSpecification', minPrice: PLANES.pos.desde, priceCurrency: 'MXN' },
    },
  };
}

/** Qué es cada objeto de la maqueta, con palabras que ya están en la página, y a qué parte lleva. */
const OBJETOS = {
  negocio: { nombre: 'Tu marca', a: 'a-tu-marca' },
  cocina: { nombre: 'Pantalla de cocina', a: 'dia-cocina' },
  insumos: { nombre: 'Control de inventario', a: 'control' },
  avisos: { nombre: 'Avisa cuando está listo', a: 'dia-cocina' },
  cobro: { nombre: 'Pagos mixtos y propina', a: 'dia-cobro' },
  aparatos: { nombre: 'Computadora de caja', a: 'aparatos' },
  ticket: { nombre: 'El ticket con tu logo', a: 'dia-cobro' },
  cajas: { nombre: 'Arqueo por caja', a: 'dia-corte' },
  personas: { nombre: 'Usuarios y permisos', a: 'control' },
  salon: { nombre: 'Mapa de mesas', a: 'dia-mesas' },
  portal: { nombre: 'Menú con QR', a: 'conectado' },
  datos: { nombre: 'Compras y proveedores', a: 'control' },
  apariencia: { nombre: '100 % a tu marca', a: 'a-tu-marca' },
};
const irA = (id) => document.getElementById(id)?.scrollIntoView({ behavior: document.documentElement.dataset.movimiento === 'calma' ? 'auto' : 'smooth', block: id.startsWith('dia-') ? 'center' : 'start' });

/** Los giros pasan al ritmo de la página: se mueven lo que se baja. Es adorno; en texto están más abajo. */
function Cinta() {
  const caja = useRef(null);
  const pista = useRef(null);
  useEffect(() => {
    if (document.documentElement.dataset.movimiento === 'calma') return undefined;
    let raf = 0;
    const mueve = () => {
      raf = 0;
      const r = caja.current.getBoundingClientRect();
      const k = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      if (k > -0.2 && k < 1.2) pista.current.style.transform = `translate3d(${(-k * (pista.current.scrollWidth - r.width) * 0.82).toFixed(1)}px,0,0)`;
    };
    const pide = () => (raf ||= requestAnimationFrame(mueve));
    mueve();
    window.addEventListener('scroll', pide, { passive: true });
    window.addEventListener('resize', pide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', pide);
      window.removeEventListener('resize', pide);
    };
  }, []);
  return (
    <div className="cinta" ref={caja} aria-hidden="true">
      <div className="cinta__pista" ref={pista}>{POS_CINTA.map((g) => <span key={g}>{g}</span>)}</div>
    </div>
  );
}

export default function MorphiqPos() {
  const grafo = [
    nodoPagina({ path: RUTAS.morphiqpos, title: POS_SEO.title, description: POS_SEO.description }),
    nodoMigas(POS_MIGAS),
    nodoProducto(),
    nodoPreguntas({ path: RUTAS.morphiqpos, preguntas: POS_PREGUNTAS }),
  ];
  return (
    <>
      <Seo title={POS_SEO.title} description={POS_SEO.description} path={RUTAS.morphiqpos} grafo={grafo} />

      <Seccion paleta="lima" className="portada-pos">
        <div className="lienzo portada-pos__lienzo">
          <Migas ruta={POS_MIGAS} />
          <Llega className="portada-pos__marca"><MarcaPos forma="full" alto={48} /></Llega>
          <p className="solo-lector">MorphiqPOS, por Astral Morphiq Systems</p>
          <Titulo nivel="h1" talla="t1" lineas={POS_HERO.lineas} resalte={POS_HERO.resalte} />
          <div className="portada-pos__maqueta">
            <Maqueta paleta="lima" objetos={OBJETOS} alElegir={(id) => irA(OBJETOS[id].a)} />
          </div>
          <div className="portada-pos__abajo">
            <Llega i={2}>
              <p className="rotulo" style={{ marginBottom: 10 }}>{POS_HERO.eyebrow}</p>
              <p className="guia">{POS_HERO.entrada}</p>
            </Llega>
            <Llega i={3} className="acciones">
              <Boton to={contactoCon('sistema')} grande>Pedir una demostración</Boton>
              <a className="a-boton" data-tono="secundario" data-talla="grande" href="#un-dia" onClick={(e) => (e.preventDefault(), irA('un-dia'))}>
                Ver cómo funciona
                <Icono i={ArrowDown02Icon} t={19} />
              </a>
            </Llega>
          </div>
        </div>
      </Seccion>

      <Seccion paleta="lima" intensidad={0.7} style={{ paddingBlock: 0 }}>
        <dl className="lienzo datos-pos">
          {POS_HERO.datos.map((d, i) => (
            <Llega key={d.etiqueta} i={i}>
              <dt><b className="a-cifra">{d.valor}</b> <span>{d.etiqueta}</span></dt>
              <dd>{d.nota}</dd>
            </Llega>
          ))}
        </dl>
        <Cinta />
      </Seccion>

      <Seccion paleta="electrico" id="un-dia" style={{ paddingBottom: 0 }}>
        <div className="lienzo">
          <Cabeza reparto rotulo="Así se usa" titulo="Un día completo, sin soltar el sistema." resalte="sin soltar el sistema" entrada="Baja y míralo trabajar: de la primera mesa al cierre, con las pantallas que usa cada persona de tu equipo." />
        </div>
        <Dia />
      </Seccion>

      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
        <Resto />
      </Suspense>

      <Cierre
        paleta="brasa"
        rotulo="Demostración"
        kicker="Sin compromiso"
        lineas={POS_CIERRE.lineas}
        resalte={POS_CIERRE.resalte}
        cuerpo={POS_CIERRE.cuerpo}
        servicio="sistema"
        etiqueta="Pedir una demostración"
        segunda={<Boton to={RUTAS.precios} tono="secundario" grande>Ver precios primero</Boton>}
        conNota={false}
        fondo={<div className="cierre__marca cierre__marca--pos" aria-hidden="true"><MarcaPos forma="icon" alto={420} /></div>}
      />
    </>
  );
}
