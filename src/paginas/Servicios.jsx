/**
 * /servicios: el mapa completo. El inicio hace elegir rápido; aquí se compara: qué te pasa, qué te toca y desde cuánto.
 */
import { Link } from 'react-router-dom';
import { ArrowRight02Icon } from '@hugeicons/core-free-icons';

import { Boton, Cabeza, Cierre, Icono, Llega, RUTAS, Seccion } from '../components/piezas';
import { Idea, Portadilla } from '../components/piezas/pagina';
import { Objeto } from '../components/producto/Objeto';
import { PLANES, precioEnLinea } from '../config/pricing';
import { PAGINAS_SERVICIO, SERVICIOS } from '../content/servicios';
import { Seo, nodoMigas, nodoPagina, nodoServicio } from '../lib/seo';
import { PALETA_DE } from './paletas';
import '../estilos/servicios.css';

const MIGAS = [
  { nombre: 'Inicio', path: RUTAS.inicio },
  { nombre: 'Servicios', path: RUTAS.servicios },
];

const TITLE = 'Servicios: web, sistemas, CRM y software | Morphiq';
const DESC =
  'Todo lo que Morphiq construye para negocios: páginas web, punto de venta, CRM y automatización, software a medida y soluciones para restaurantes. Con precios de partida.';

/** La tabla de decisión. Cada fila es una situación real, no una categoría. */
const SITUACIONES = [
  {
    situacion: 'Necesito que me encuentren y me escriban.',
    servicio: 'Páginas web',
    ruta: RUTAS.paginasWeb,
    desde: precioEnLinea(PLANES.webEsencial),
  },
  {
    situacion: 'Vendo de mostrador y llevo la cuenta a mano.',
    servicio: 'Sistemas para negocios',
    ruta: RUTAS.sistemas,
    desde: precioEnLinea(PLANES.pos),
  },
  {
    situacion: 'Cotizo mucho y se me pierden los clientes.',
    servicio: 'CRM y automatización',
    ruta: RUTAS.crmAutomatizacion,
    desde: precioEnLinea(PLANES.crm),
  },
  {
    situacion: 'Ningún programa hace lo que necesito.',
    servicio: 'Software a medida',
    ruta: RUTAS.softwareAMedida,
    desde: 'Según el proyecto',
  },
  {
    situacion: 'Tengo un restaurante y quiero ordenarlo todo.',
    servicio: 'Restaurantes',
    ruta: RUTAS.restaurantes,
    desde: 'Según la solución',
  },
];

/** Un frente: su color, su objeto saliéndose de la hoja y lo que resuelve. */
function Frente({ s, i }) {
  return (
    <Llega as="article" i={i % 2} className={`frente frente--${s.id}`} data-paleta-de={PALETA_DE[s.id]}>
      <Link to={s.ruta} className="frente__liga" aria-labelledby={`frente-${s.id}`} tabIndex={-1} />
      <Objeto id={s.id} className="frente__objeto" />
      <div className="frente__texto">
        <h3 id={`frente-${s.id}`}><Link to={s.ruta}>{s.nombre}</Link></h3>
        <p className="frente__promesa">{s.promesa}</p>
        <p className="frente__para">{s.paraTi}</p>
        <ul>{s.puntos.map((p) => <li key={p}>{p}</li>)}</ul>
        <span className="frente__ver" aria-hidden="true">Ver el servicio <Icono i={ArrowRight02Icon} t={20} /></span>
      </div>
    </Llega>
  );
}

export default function Servicios() {
  const grafo = [
    nodoPagina({ path: RUTAS.servicios, title: TITLE, description: DESC }),
    nodoMigas(MIGAS),
    ...Object.entries(PAGINAS_SERVICIO).map(([ruta, p]) => nodoServicio({ id: p.id, nombre: p.hero.titulo, tipo: p.schema.tipo, descripcion: p.schema.descripcion, path: ruta })),
  ];
  return (
    <>
      <Seo title={TITLE} description={DESC} path={RUTAS.servicios} grafo={grafo} />

      <Portadilla
        paleta="casa-cian"
        migas={MIGAS}
        rotulo="Servicios"
        antes={
          <ul className="familia" aria-hidden="true">
            {SERVICIOS.map((s) => <li key={s.id}><Link to={s.ruta} tabIndex={-1}><Objeto id={s.id} pronto /></Link></li>)}
          </ul>
        }
        titulo="Todo lo que podemos construir para tu negocio."
        resalte="para tu negocio"
        entrada="Cinco frentes. Se pueden contratar por separado o funcionar juntos, que es cuando de verdad se nota."
        acciones={
          <>
            <Boton to={RUTAS.contacto} grande>No sé cuál necesito</Boton>
            <Boton to={RUTAS.precios} tono="secundario" grande>Ver precios</Boton>
          </>
        }
      />

      <Seccion paleta="casa-cian">
        <div className="lienzo">
          <Cabeza reparto titulo="Empieza por tu situación, no por la categoría." resalte="tu situación" entrada="Nadie se levanta pensando «necesito un CRM». Se levanta pensando «otra vez se me pasó marcarle»." />
          <Llega className="decide" role="table" aria-label="Qué servicio corresponde a cada situación">
            <div className="decide__cabeza" role="row">
              <span role="columnheader">Si te pasa esto…</span>
              <span role="columnheader">Te toca</span>
              <span role="columnheader">Desde</span>
            </div>
            {SITUACIONES.map((s) => (
              <Link key={s.ruta} to={s.ruta} className="decide__fila" role="row">
                <span className="decide__pasa" role="cell">{s.situacion}</span>
                <span className="decide__toca" role="cell">{s.servicio} <Icono i={ArrowRight02Icon} t={20} /></span>
                <span className="decide__desde" role="cell">{s.desde}</span>
              </Link>
            ))}
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta="casa-azul">
        <div className="lienzo">
          <Cabeza reparto titulo="Los seis frentes, en detalle." resalte="Los seis frentes">
            <p className="guia"><strong>6</strong> frentes · un precio de partida cada uno</p>
          </Cabeza>
          <div className="frentes">
            {SERVICIOS.map((s, i) => <Frente key={s.id} s={s} i={i} />)}
          </div>
        </div>
      </Seccion>

      <Seccion paleta="casa-zafiro">
        <div className="lienzo">
          <Idea
            titulo="Y cuando funcionan juntos"
            cuerpo="Una venta en el punto de venta baja el inventario, aparece en el tablero del dueño y suma al historial del cliente en el CRM. Una solicitud de tu página entra sola como prospecto. Eso es un ecosistema: no más herramientas, sino las mismas hablándose."
            remate="En proyectos de ecosistema completo la página web va incluida dentro del paquete."
          >
            <div className="acciones"><Boton to={RUTAS.precios} tono="secundario" grande>Ver Ecosistema Empresarial</Boton></div>
          </Idea>
        </div>
      </Seccion>

      <Cierre
        titulo="¿No sabes cuál te toca?"
        cuerpo="Cuéntanos qué hace tu negocio y qué te está costando más trabajo. Con eso te decimos por dónde empezar, aunque sea por lo más barato."
        servicio="otro"
      />
    </>
  );
}
