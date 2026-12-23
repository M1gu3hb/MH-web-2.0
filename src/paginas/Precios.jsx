/**
 * /precios. Primero los números; luego se elige qué se busca y se ven sólo esos planes. El ancla de la dirección
 * (/precios#crm) abre su familia y lleva a su plan: esas direcciones están en los datos estructurados.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { InformationCircleIcon } from '@hugeicons/core-free-icons';
import { motion as Motion } from 'motion/react';

import { Boton, Cabeza, Cierre, Icono, Llega, Precio, Preguntas, RUTAS, Seccion } from '../components/piezas';
import { Portadilla } from '../components/piezas/pagina';
import { Plan } from '../components/piezas/Plan';
import { AVISO_IVA, PLANES, PLANES_SISTEMAS, PLANES_WEB, rutaDelPlan } from '../config/pricing';
import { DOMINIO } from '../config/rutas';
import { PREGUNTAS_PRECIOS } from '../content';
import { VIVO } from '../lib/resortes';
import { Seo, nodoMigas, nodoOferta, nodoPagina, nodoPreguntas } from '../lib/seo';
import '../estilos/precios.css';

const MIGAS = [
  { nombre: 'Inicio', path: RUTAS.inicio },
  { nombre: 'Precios', path: RUTAS.precios },
];

const TITLE = 'Precios: páginas web desde $2,000 MXN | Morphiq';
const DESC =
  'Precios de partida para páginas web, punto de venta, CRM, mantenimiento y ecosistemas completos. Todo con «desde» visible y el precio final cerrado antes de empezar.';

const FAMILIAS = [
  {
    id: 'web',
    etiqueta: 'Quiero una página web',
    ayuda: 'Presencia, catálogo, formularios',
    planes: PLANES_WEB,
  },
  {
    id: 'sistemas',
    etiqueta: 'Quiero ordenar mi operación',
    ayuda: 'Punto de venta, CRM, ecosistema',
    planes: PLANES_SISTEMAS,
  },
];

/* Qué familia trae el plan que pide el ancla; sin ancla, la de páginas web. */
function familiaDelAncla() {
  try {
    const id = decodeURIComponent(window.location.hash.replace('#', ''));
    if (!id) return 'web';
    const dueña = FAMILIAS.find((f) => f.planes.some((p) => p.id === id));
    return dueña?.id ?? 'web';
  } catch {
    return 'web';
  }
}

const SIEMPRE = [
  ['Precio cerrado antes de empezar.', 'Si nos equivocamos al calcular, es problema nuestro.'],
  ['Un asesor desde el primer día.', 'No hay cadena de correos ni pases de un área a otra.'],
  ['Ves avances durante el proceso.', 'No desaparecemos tres semanas.'],
  ['Lo que se construye es tuyo.', 'Dominio y proyecto quedan a tu nombre.'],
  ['Sin contrato de permanencia.', 'Los servicios mensuales se cancelan cuando quieras.'],
];

export default function Precios() {
  const [familia, setFamilia] = useState(familiaDelAncla);
  const activa = FAMILIAS.find((f) => f.id === familia);

  /* El navegador busca el ancla antes de que exista la tarjeta: el salto se repite ya montada. */
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.replace('#', ''));
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, []);

  const grafo = [
    nodoPagina({ path: RUTAS.precios, title: TITLE, description: DESC }),
    nodoMigas(MIGAS),
    {
      '@type': 'OfferCatalog',
      '@id': `${DOMINIO}${RUTAS.precios}#catalogo`,
      name: 'Precios de Morphiq',
      url: `${DOMINIO}${RUTAS.precios}`,
      itemListElement: Object.values(PLANES).map((p) =>
        nodoOferta({
          nombre: p.nombre,
          descripcion: p.resumen,
          desde: p.desde,
          ruta: rutaDelPlan(p),
        })
      ),
    },
    nodoPreguntas({ path: RUTAS.precios, preguntas: PREGUNTAS_PRECIOS }),
  ];

  return (
    <>
      <Seo title={TITLE} description={DESC} path={RUTAS.precios} grafo={grafo} />

      <Portadilla
        paleta="casa-azul"
        migas={MIGAS}
        rotulo="Precios"
        titulo="Cuánto cuesta, sin que tengas que preguntar."
        resalte="sin que tengas que preguntar"
        entrada="Todos los precios son de partida y el final se cierra antes de empezar. Nunca a mitad del proyecto."
        antes={
          <ul className="tarifa">
            {[PLANES.webEsencial, PLANES.webProfesional, PLANES.crm, PLANES.mantenimiento].map((plan) => (
              <li key={plan.id}>
                <span>{plan.nombre}</span>
                <Precio plan={plan} />
              </li>
            ))}
          </ul>
        }
        acciones={
          <>
            <Boton to={RUTAS.contacto} grande>Pedir cotización</Boton>
            <Boton to={RUTAS.servicios} tono="secundario" grande>Ver servicios</Boton>
          </>
        }
      />

      <Seccion paleta="casa-hielo">
        <div className="lienzo">
          <Cabeza reparto titulo="¿Qué estás buscando?" entrada="Elige por dónde va tu necesidad y te enseñamos solo lo que aplica." />
          <div className="familia-elige" role="group" aria-label="Elige qué tipo de solución buscas">
            {FAMILIAS.map((f) => (
              <button key={f.id} type="button" aria-pressed={familia === f.id} onClick={() => setFamilia(f.id)}>
                {familia === f.id && <Motion.span layoutId="familia-precio" className="familia-elige__puesta" transition={VIVO} aria-hidden="true" />}
                <span><strong>{f.etiqueta}</strong> <small>{f.ayuda}</small></span>
              </button>
            ))}
          </div>

          <div className="planes planes--familia" key={familia}>
            {activa.planes.map((plan, i) => <Plan key={plan.id} id={plan.id} plan={plan} i={i} detallada forma={i === 2 ? 'larga' : 'alta'} />)}
          </div>

          <Llega as="aside" className="lo-que-es-desde">
            <Icono i={InformationCircleIcon} t={40} trazo={1} />
            <div>
              <p className="guia">
                <strong>Lo que «desde» significa aquí:</strong> es el precio real del alcance más sencillo de ese plan, no un gancho. Si tu proyecto cabe ahí, ese es tu precio. Cada tarjeta te dice además qué encarece el proyecto, para que lo sepas antes de escribirnos y no en la llamada.
              </p>
              <p className="nota">{AVISO_IVA}</p>
            </div>
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta="casa-zafiro">
        <div className="lienzo">
          <Cabeza reparto titulo="Y tres que se cotizan aparte" entrada="Porque dependen tanto del caso que publicar un número sería inventarlo." />
          <div className="planes planes--hoja">
            {[PLANES.ecosistema, PLANES.restaurantes, PLANES.facturacion].map((plan, i) => <Plan key={plan.id} id={plan.id} plan={plan} i={i} detallada />)}
          </div>
          <Llega as="p" className="nota nota--pie">
            ¿Tienes un restaurante? Hay una página entera dedicada a eso. <Link className="enlace" to={RUTAS.restaurantes}>Ver soluciones para restaurantes</Link>
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta="casa-cian">
        <div className="lienzo">
          <Cabeza titulo="Lo que va incluido siempre, elijas lo que elijas" />
          <ul className="siempre">
            {SIEMPRE.map(([a, b], i) => (
              <Llega as="li" key={a} i={i % 3}>
                <strong>{a}</strong> <span>{b}</span>
              </Llega>
            ))}
          </ul>
        </div>
      </Seccion>

      <Seccion paleta="casa-acero">
        <div className="lienzo lienzo--medio">
          <Cabeza titulo="Lo que todos preguntan del precio" />
          <Preguntas items={PREGUNTAS_PRECIOS} />
        </div>
      </Seccion>

      <Cierre
        titulo="¿Cuál te queda?"
        cuerpo="Cuéntanos qué hace tu negocio y qué necesitas resolver. Te decimos cuál de estos te toca y cuánto costaría el tuyo en concreto."
        servicio="otro"
        etiqueta="Pedir mi cotización"
      />
    </>
  );
}
