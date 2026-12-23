/**
 * Las seis páginas de servicio. Cada bloque se pinta sólo si su contenido lo trae (src/content/servicios.js), en el orden de
 * una conversación: te reconozco el problema, qué cambia, qué se puede construir, cuánto cuesta, que ya se hizo antes y tus
 * dudas. Cada servicio tiene su color y su demostración, que se toca.
 */
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Alert02Icon } from '@hugeicons/core-free-icons';

import { Boton, Cabeza, Cierre, Icono, Llega, Pasos, Preguntas, RUTAS, Seccion, contactoCon } from '../components/piezas';
import { Cambios, Frases, Hoja, Idea, Portadilla } from '../components/piezas/pagina';
import { Plan } from '../components/piezas/Plan';
import { Proyecto } from '../components/piezas/Proyecto';
import { DemoServicio } from '../components/servicios';
import { PLANES } from '../config/pricing';
import { PROYECTOS } from '../content/proyectos';
import { PAGINAS_SERVICIO } from '../content/servicios';
import { Seo, nodoMigas, nodoPagina, nodoPreguntas, nodoServicio } from '../lib/seo';
import NoEncontrada from './NoEncontrada';
import { PALETA_DE } from './paletas';

/* Cómo se acomoda la portada de cada quien, según lo que mide su demostración. */
const FORMA = { web: 'abajo', sistemas: 'abajo', restaurantes: 'abajo', crm: 'lado', software: 'lado', facturacion: 'lado' };
/* Los colores por los que pasa la página al bajar, a partir del suyo. */
const CAMINO = {
  web: ['casa-cobalto', 'casa-hielo', 'casa-zafiro', 'casa-acero'],
  sistemas: ['casa-azul', 'casa-hielo', 'casa-cian', 'casa-acero'],
  crm: ['casa-zafiro', 'casa-hielo', 'casa-azul', 'casa-cian'],
  software: ['casa-acero', 'casa-hielo', 'casa-cian', 'casa-cobalto'],
  restaurantes: ['casa-cian', 'casa-hielo', 'casa-cobalto', 'casa-acero'],
  facturacion: ['casa-hielo', 'casa-cian', 'casa-azul', 'casa-acero'],
};

export default function ServicioDetalle() {
  const { pathname } = useLocation();
  const p = PAGINAS_SERVICIO[pathname];
  if (!p) return <NoEncontrada />;

  const [suya, dos, tres, cuatro] = CAMINO[p.id];
  const proyectos = (p.proyectos ?? []).map((slug) => PROYECTOS.find((x) => x.slug === slug)).filter(Boolean);
  const grafo = [
    nodoPagina({ path: pathname, title: p.seo.title, description: p.seo.description }),
    nodoMigas(p.migas),
    nodoServicio({ id: p.id, nombre: p.hero.titulo, tipo: p.schema.tipo, descripcion: p.schema.descripcion, path: pathname }),
    /* Las preguntas se declaran sólo porque están a la vista en la página. */
    ...(p.faq?.length ? [nodoPreguntas({ path: pathname, preguntas: p.faq })] : []),
  ];

  return (
    <>
      <Seo title={p.seo.title} description={p.seo.description} path={pathname} grafo={grafo} />

      <Portadilla
        paleta={PALETA_DE[p.id]}
        forma={FORMA[p.id]}
        migas={p.migas}
        rotulo={p.hero.eyebrow}
        titulo={p.hero.titulo}
        resalte={p.hero.resalte}
        entrada={p.hero.entrada}
        pieza={<DemoServicio id={p.id} />}
        pista={p.pista}
        acciones={
          <>
            <Boton to={contactoCon(p.hero.servicio)} grande>Cotizar mi proyecto</Boton>
            <Boton to={RUTAS.proyectos} tono="secundario" grande>Ver proyectos</Boton>
          </>
        }
      />

      {p.quees && (
        <Seccion paleta={suya}>
          <div className="lienzo"><Idea titulo={p.quees.titulo} cuerpo={p.quees.cuerpo} remate={p.quees.remate} /></div>
        </Seccion>
      )}

      {p.problemas && (
        <Seccion paleta={dos}>
          <div className="lienzo problemas">
            <Cabeza titulo={p.problemas.titulo} />
            <Frases items={p.problemas.lista} />
            {p.problemas.nota && <Llega as="p" className="nota nota--pie">{p.problemas.nota}</Llega>}
          </div>
        </Seccion>
      )}

      {p.beneficios && (
        <Seccion paleta={tres}>
          <div className="lienzo">
            <Cabeza titulo={p.beneficios.titulo} />
            <Cambios items={p.beneficios.lista} />
          </div>
        </Seccion>
      )}

      {p.ecosistema && (
        <Seccion paleta={tres}>
          <div className="lienzo">
            <Cabeza reparto titulo={p.ecosistema.titulo} entrada={p.ecosistema.entrada} />
            <Cambios items={p.ecosistema.piezas.map((x) => ({ titulo: x.nombre, cuerpo: x.cuerpo }))} />
          </div>
        </Seccion>
      )}

      {p.capacidades && (
        <Seccion paleta={tres}>
          <div className="lienzo">
            <Cabeza reparto titulo={p.capacidades.titulo} entrada={p.capacidades.entrada} />
            <Hoja grupos={p.capacidades.grupos} />
            {p.capacidades.nota && <Llega as="p" className="nota nota--pie">{p.capacidades.nota}</Llega>}
          </div>
        </Seccion>
      )}

      {p.automatizacion && (
        <Seccion paleta={dos}>
          <div className="lienzo">
            <Cabeza ancha titulo={p.automatizacion.titulo} entrada={p.automatizacion.entrada} />
            <ul className="solas">
              {p.automatizacion.ejemplos.map((x, i) => <Llega as="li" key={x} i={i % 3}>{x}</Llega>)}
            </ul>
          </div>
        </Seccion>
      )}

      {(p.remodelacion || p.editable) && (
        <Seccion paleta={dos}>
          <div className="lienzo">
            {p.remodelacion && <Idea titulo={p.remodelacion.titulo} cuerpo={p.remodelacion.cuerpo} remate={p.remodelacion.remate} />}
            {p.editable && <Idea reves titulo={p.editable.titulo} cuerpo={p.editable.cuerpo} remate={p.editable.remate} />}
          </div>
        </Seccion>
      )}

      {p.proceso && (
        <Seccion paleta={dos}>
          <div className="lienzo">
            <Cabeza titulo={p.proceso.titulo} />
            <Pasos pasos={p.proceso.pasos} />
          </div>
        </Seccion>
      )}

      {p.aviso && (
        <Seccion paleta={dos}>
          <div className="lienzo">
            <Llega as="aside" className="aviso-claro">
              <Icono i={Alert02Icon} t={44} trazo={1} />
              <div>
                <h2 className="t3">{p.aviso.titulo}</h2>
                <p className="guia">{p.aviso.cuerpo}</p>
              </div>
            </Llega>
          </div>
        </Seccion>
      )}

      {p.niveles && (
        <Seccion paleta={cuatro} id="precios">
          <div className="lienzo">
            <Cabeza reparto titulo={p.niveles.titulo} entrada={p.niveles.entrada} />
            <div className={`planes ${p.niveles.planes.length === 2 ? 'planes--dos' : 'planes--uno'}`}>
              {p.niveles.planes.map((k, i) => <Plan key={k} plan={PLANES[k]} i={i} detallada servicio={p.hero.servicio} forma={p.niveles.planes.length === 2 ? 'alta' : 'larga'} />)}
            </div>
            <Llega as="p" className="nota nota--pie">
              Todos los precios son un punto de partida y se cierran antes de empezar. <Link className="enlace" to={RUTAS.precios}>Ver todos los precios</Link>
            </Llega>
          </div>
        </Seccion>
      )}

      {proyectos.length > 0 && (
        <Seccion paleta={suya}>
          <div className="lienzo">
            <Cabeza reparto rotulo="Trabajo real" titulo="Esto ya lo construimos." resalte="ya lo construimos" entrada="Cada proyecto tiene su caso completo y, cuando está en línea, su enlace para que lo abras." />
            <div className="proyectos proyectos--salto">
              {proyectos.map((x, i) => <Proyecto key={x.slug} proyecto={x} i={i % 2} />)}
            </div>
            <Llega className="acciones acciones--pie"><Boton to={RUTAS.proyectos} tono="secundario" grande>Ver todos los proyectos</Boton></Llega>
          </div>
        </Seccion>
      )}

      {p.faq && (
        <Seccion paleta={dos}>
          <div className="lienzo lienzo--medio">
            <Cabeza titulo="Lo que suelen preguntarnos" resalte="suelen preguntarnos" />
            <Preguntas items={p.faq} />
          </div>
        </Seccion>
      )}

      <Cierre titulo={p.cierre.titulo} cuerpo={p.cierre.cuerpo} servicio={p.cierre.servicio} />
    </>
  );
}
