/**
 * Un caso: su nombre, su pantalla usándose a todo lo ancho y la historia completa. El color de la página sale del color del
 * proyecto; la pantalla es del cliente y no se toca.
 */
import { useParams } from 'react-router-dom';
import { LinkSquare02Icon, Tick02Icon } from '@hugeicons/core-free-icons';

import { Boton, Cabeza, Cierre, Icono, Llega, Migas, RUTAS, Seccion, Titulo } from '../components/piezas';
import { Muestra, Proyecto } from '../components/piezas/Proyecto';
import { PROYECTOS, proyectoPorSlug, rutaProyecto } from '../content/proyectos';
import { paletasDeCaso } from '../lib/color';
import { Seo, nodoCaso, nodoMigas, nodoPagina } from '../lib/seo';
import NoEncontrada from './NoEncontrada';
import '../estilos/caso.css';

function Parte({ titulo, children, className = '' }) {
  return (
    <section className={`parte ${className}`}>
      <Llega as="h2">{titulo}</Llega>
      <Llega i={1} className="parte__dice">{children}</Llega>
    </section>
  );
}

export default function ProyectoDetalle() {
  const { slug } = useParams();
  const proyecto = proyectoPorSlug(slug);

  if (!proyecto) return <NoEncontrada />;

  const ruta = rutaProyecto(proyecto.slug);
  const title = `${proyecto.tituloSeo ?? `${proyecto.nombre}: ${proyecto.tipo}`} | Morphiq`;
  const description = proyecto.resumen;
  const enDesarrollo = proyecto.estado === 'en-desarrollo';
  /* Un caso puede reunir varios sitios en vivo —las páginas de enlaces son
     tres—; el resto lleva uno o ninguno. */
  const enlaces =
    proyecto.enlaces ?? (proyecto.url ? [{ etiqueta: proyecto.etiquetaEnlace ?? 'Ver proyecto', url: proyecto.url }] : []);

  const migas = [
    { nombre: 'Inicio', path: RUTAS.inicio },
    { nombre: 'Proyectos', path: RUTAS.proyectos },
    { nombre: proyecto.nombre, path: ruta },
  ];

  const relacionados = PROYECTOS.filter(
    (p) => p.slug !== proyecto.slug && p.categorias.some((c) => proyecto.categorias.includes(c))
  ).slice(0, 2);

  const grafo = [
    nodoPagina({ path: ruta, title, description }),
    nodoMigas(migas),
    nodoCaso({ proyecto, path: ruta }),
  ];

  const [paleta, relato, parecidos, cierre] = paletasDeCaso(proyecto);
  return (
    <>
      <Seo title={title} description={description} path={ruta} grafo={grafo} />

      <Seccion paleta={paleta} className="caso">
        <div className="lienzo">
          <Migas ruta={migas} />
          <div className="caso__cabeza">
            <div>
              <Llega as="p" className="rotulo">{proyecto.industria}{enDesarrollo && <> · <strong>En desarrollo</strong></>}</Llega>
              <Titulo nivel="h1" talla="t1" lineas={proyecto.nombre} />
            </div>
            <Llega i={2} className="caso__que">
              <p className="caso__tipo">{proyecto.tipo}</p>
              <p className="guia">{proyecto.resumen}</p>
              <ul className="proyecto__etiquetas">{proyecto.etiquetas.map((e) => <li key={e}>{e}</li>)}</ul>
              {enlaces.length > 0 && (
                <ul className="acciones" aria-label={enlaces.length > 1 ? 'Verlos en línea' : undefined}>
                  {enlaces.map((e, i) => (
                    <li key={e.url}>
                      <Boton href={e.url} target="_blank" rel="noreferrer" tono={i ? 'secundario' : 'primario'} grande flecha={false} icono={LinkSquare02Icon}>{e.etiqueta}</Boton>
                    </li>
                  ))}
                </ul>
              )}
            </Llega>
          </div>
          <figure className="caso__pantalla"><Muestra proyecto={proyecto} pronto alt={`Interfaz del proyecto ${proyecto.nombre}`} /></figure>
        </div>
      </Seccion>

      <Seccion paleta={paleta} intensidad={0.9}>
        <div className="lienzo caso__resultado">
          <Llega as="p" className="rotulo">El resultado</Llega>
          <Llega as="p" i={1} className="caso__frase">{proyecto.resultado}</Llega>
        </div>
      </Seccion>

      <Seccion paleta={relato}>
        <div className="lienzo">
          <Parte titulo="El contexto"><p className="guia">{proyecto.contexto}</p></Parte>
          <Parte titulo="El problema" className="parte--problema">
            <ul>{proyecto.problema.map((p) => <li key={p}>{p}</li>)}</ul>
          </Parte>
          <Parte titulo="El objetivo"><p className="guia">{proyecto.objetivo}</p></Parte>
          <Parte titulo="La solución" className="parte--solucion">
            <ul>{proyecto.solucion.map((s) => <li key={s}><Icono i={Tick02Icon} t={20} trazo={1.6} /><span>{s}</span></li>)}</ul>
          </Parte>
          <Parte titulo="Qué se construyó" className="parte--piezas">
            <ul>{proyecto.construido.map((c) => <li key={c}>{c}</li>)}</ul>
          </Parte>
          {proyecto.tecnologias?.length > 0 && (
            <Parte titulo="Con qué está hecho" className="parte--tecnologias">
              <ul>{proyecto.tecnologias.map((t) => <li key={t}>{t}</li>)}</ul>
            </Parte>
          )}
        </div>
      </Seccion>

      {relacionados.length > 0 && (
        <Seccion paleta={parecidos}>
          <div className="lienzo">
            <Cabeza titulo="Proyectos parecidos" />
            <div className="proyectos proyectos--salto">
              {relacionados.map((p, i) => <Proyecto key={p.slug} proyecto={p} i={i} />)}
            </div>
            <Llega className="acciones acciones--pie"><Boton to={RUTAS.proyectos} tono="secundario" grande>Ver todos los proyectos</Boton></Llega>
          </div>
        </Seccion>
      )}

      <Cierre titulo={`¿Quieres algo como ${proyecto.nombre}?`} cuerpo="Cuéntanos qué tiene tu negocio de parecido y de distinto. Con eso te decimos qué costaría." servicio="otro" paleta={cierre} />
    </>
  );
}
