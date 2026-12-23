/**
 * ============================================================
 * INICIO
 * ============================================================
 * El símbolo de Morphiq en metal; el punto de venta funcionando; lo que se puede pedir; trabajo que está en línea; los precios
 * a la vista; cómo se trabaja y con quién. Los textos son los de siempre (src/content, src/config/pricing.js).
 */
import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight02Icon, ArrowUpRight01Icon, Mail01Icon, Tick02Icon } from '@hugeicons/core-free-icons';

import LogoPortada from '../components/inicio/LogoPortada';
import { Objeto } from '../components/producto/Objeto';
import { useCerca } from '../components/producto/useVista';
import { Boton, Cabeza, Cierre, Icono, Llega, MarcaMorphiq, MarcaPos, Pasos, Precio, Preguntas, RUTAS, Seccion, Titulo, contactoCon } from '../components/piezas';
import { Proyecto } from '../components/piezas/Proyecto';
import { ANCLAS_HOME } from '../config/pricing';
import { ABOUT, CONTACT, HERO, PREGUNTAS_INICIO } from '../content';
import { POS_INICIO } from '../content/morphiqpos';
import { PROYECTOS_DESTACADOS } from '../content/proyectos';
import { SERVICIOS } from '../content/servicios';
import { gmailUrl } from '../lib/correo';
import { Seo, nodoPagina, nodoPreguntas } from '../lib/seo';
import '../estilos/inicio.css';

const PosInicio = lazy(() => import('../components/inicio/PosInicio'));

const TITLE = 'Morphiq | Digitalizamos la operación de tu negocio en CDMX';
const DESC =
  'Diseñamos y construimos páginas web, puntos de venta, CRM y automatizaciones para negocios de la Ciudad de México, con precio cerrado antes de empezar.';

const PROCESO_CORTO = [
  { titulo: 'Nos cuentas', cuerpo: 'Qué hace tu negocio y qué te está costando trabajo.' },
  { titulo: 'Te proponemos', cuerpo: 'Alcance y precio cerrado, por escrito, antes de empezar.' },
  { titulo: 'Construimos', cuerpo: 'Ves avances y opinas mientras todavía es barato cambiar.' },
  { titulo: 'Sale en línea', cuerpo: 'Publicación, capacitación y acompañamiento los primeros días.' },
];

const FRENTES = [
  ['Páginas web', RUTAS.paginasWeb],
  ['Sistemas', RUTAS.sistemas],
  ['CRM', RUTAS.crmAutomatizacion],
  ['Automatización', RUTAS.crmAutomatizacion],
  ['Software a medida', RUTAS.softwareAMedida],
];

function Portada() {
  const [antes, ven, medio, necesita] = HERO.claim;
  return (
    <Seccion paleta="casa-azul" className="portada" id="inicio">
      <div className="lienzo portada__lienzo">
        <LogoPortada />
        <Titulo nivel="h1" talla="t1" className="portada__titulo" lineas={HERO.title.map((l) => l.text)} resalte={HERO.title[2].text} />
        <div className="portada__abajo">
          <Llega i={2} as="p" className="guia portada__frase">
            {antes}<em className="fuerte">{ven}</em>{medio}<em className="fuerte">{necesita}</em>
          </Llega>
          <Llega i={3} className="acciones">
            <Boton to={RUTAS.servicios} grande>Ver soluciones</Boton>
            <Boton to={RUTAS.proyectos} tono="secundario" grande>Ver proyectos</Boton>
          </Llega>
          <Llega i={4} as="ul" className="portada__frentes">
            {FRENTES.map(([n, a]) => <li key={n}><Link to={a}>{n}</Link></li>)}
          </Llega>
        </div>
        <dl className="portada__datos">
          {HERO.credentials.map((c, i) => (
            <Llega key={c.label} i={i + 3}>
              <dt>{c.label}</dt>
              <dd>{c.note}</dd>
            </Llega>
          ))}
        </dl>
        <p className="solo-lector">Morphiq. {CONTACT.location}</p>
      </div>
    </Seccion>
  );
}

function ElPos() {
  const [caja, cerca] = useCerca('90% 0px');
  return (
    <Seccion paleta="brasa" className="pos-inicio" id="morphiqpos" aria-labelledby="pos-inicio-titulo">
      <div className="lienzo">
        <div className="pos-inicio__cabeza">
          <div>
            <Llega className="pos-inicio__marca"><MarcaPos forma="full" alto={54} /><p className="firma">por Astral Morphiq Systems</p></Llega>
            <Titulo id="pos-inicio-titulo" lineas={POS_INICIO.lineas} resalte={POS_INICIO.resalte} />
          </div>
          <Llega i={1} className="pos-inicio__texto">
            <p className="rotulo">{POS_INICIO.eyebrow}</p>
            <p className="guia">{POS_INICIO.entrada}</p>
            <ul className="puntos">
              {POS_INICIO.puntos.map((p) => <li key={p}><Icono i={Tick02Icon} t={18} trazo={1.7} /> {p}</li>)}
            </ul>
            <div className="acciones">
              <Boton to={RUTAS.morphiqpos} grande>Conocer MorphiqPOS</Boton>
              <Boton to={contactoCon('sistema')} tono="secundario" grande flecha={false}>Pedir una demostración</Boton>
            </div>
          </Llega>
        </div>
      </div>
      <div ref={caja} className="pos-inicio__sitio" data-sin-flotante="">
        {cerca && <Suspense fallback={null}><PosInicio /></Suspense>}
      </div>
    </Seccion>
  );
}

/** Lo que se puede pedir: seis renglones con su objeto. Al señalar uno, su objeto se levanta y el renglón se vuelve cristal. */
function Soluciones() {
  return (
    <ul className="soluciones">
      {SERVICIOS.map((s, i) => (
        <Llega as="li" key={s.id} i={Math.min(i, 3)} className="solucion">
          <Link to={s.ruta}>
            <Objeto id={s.id} className="solucion__objeto" />
            <div className="solucion__que">
              <h3>{s.nombre}</h3>
              <p className="solucion__promesa">{s.promesa}</p>
            </div>
            <div className="solucion__mas">
              <p>{s.paraTi}</p>
              <ul>{s.puntos.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
            <span className="solucion__ver"><span>Ver el servicio</span><Icono i={ArrowRight02Icon} t={24} trazo={1.4} /></span>
          </Link>
        </Llega>
      ))}
    </ul>
  );
}

export default function Inicio() {
  const grafo = [nodoPagina({ path: RUTAS.inicio, title: TITLE, description: DESC }), nodoPreguntas({ path: RUTAS.inicio, preguntas: PREGUNTAS_INICIO })];
  return (
    <>
      <Seo title={TITLE} description={DESC} path={RUTAS.inicio} grafo={grafo} />

      <Portada />
      <ElPos />

      <Seccion paleta="casa-hielo" id="que-necesitas">
        <div className="lienzo">
          <Cabeza reparto rotulo="Empieza por aquí" titulo="¿Qué necesita tu negocio?" resalte="tu negocio" entrada="Elige lo que más se parezca a tu situación. Cada camino lleva a una explicación completa, con precios." />
          <Soluciones />
          <Llega as="p" className="nota nota--pie">
            ¿No sabes cuál? <Link className="enlace" to={RUTAS.contacto}>Cuéntanos qué te está costando trabajo</Link> y te decimos.
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta="casa-zafiro">
        <div className="lienzo">
          <Cabeza ancha rotulo="Trabajo real" titulo="Negocios que ya funcionan con esto." resalte="ya funcionan" entrada="No son maquetas de portafolio. Están en línea y los puedes abrir." />
          <div className="proyectos proyectos--salto">
            {PROYECTOS_DESTACADOS.map((p, i) => <Proyecto key={p.slug} proyecto={p} i={i % 2} />)}
          </div>
          <Llega className="acciones acciones--pie"><Boton to={RUTAS.proyectos} tono="secundario" grande>Ver el trabajo real</Boton></Llega>
        </div>
      </Seccion>

      <Seccion paleta="casa-cian" id="precios">
        <div className="lienzo">
          <Cabeza reparto rotulo="Precios" titulo="Los precios están publicados." resalte="publicados" entrada="Ninguna agencia te los enseña antes de la llamada. Aquí están, con lo que incluye cada uno y lo que lo encarece.">
            <p className="desde-chico">Desde <strong>$2,000</strong> MXN</p>
          </Cabeza>
          <Llega className="anclas">
            {ANCLAS_HOME.map((plan) => (
              <Link key={plan.id} to={RUTAS.precios} className="ancla">
                <h3>{plan.nombre}</h3>
                <Precio plan={plan} />
                <p>{plan.resumen}</p>
                <span className="ancla__ver">Ver detalle <Icono i={ArrowUpRight01Icon} t={20} /></span>
              </Link>
            ))}
          </Llega>
          <Llega className="acciones acciones--pie"><Boton to={RUTAS.precios} tono="secundario" grande>Ver todos los precios</Boton></Llega>
        </div>
      </Seccion>

      <Seccion paleta="casa-hielo">
        <div className="lienzo">
          <header className="cabeza">
            <p className="rotulo cierre__rotulo"><span>Cómo trabajamos</span> <span>Cuatro pasos</span></p>
            <Titulo talla="t1" lineas={['Aquí no se trabaja', 'a puerta cerrada.']} resalte="a puerta cerrada" />
            <Llega i={1} className="cabeza__entrada"><p className="guia">Vas viendo el proyecto y vas opinando mientras todavía es barato cambiar de idea.</p></Llega>
          </header>
          <Pasos pasos={PROCESO_CORTO} />
        </div>
      </Seccion>

      <Seccion paleta="casa-azul" className="quienes">
        <div className="lienzo quienes__lienzo">
          <div className="quienes__marca">
            <MarcaMorphiq forma="stack" nombre="Morphiq" />
            <small>{ABOUT.signature}</small>
          </div>
          <div className="quienes__texto">
            <Llega as="p" className="rotulo">Quiénes somos</Llega>
            <Titulo lineas={ABOUT.title} resalte={ABOUT.title[1]} />
            <Llega as="p" i={1} className="quienes__frase">Hacemos páginas que <em className="fuerte">venden</em> y sistemas que <em className="fuerte">ordenan.</em></Llega>
            <Llega i={2} className="corrido">{ABOUT.paragraphs.slice(0, 2).map((p) => <p key={p}>{p}</p>)}</Llega>
            <Llega i={3} className="quienes__firma">
              <strong>Morphiq</strong>
              <span>{CONTACT.role}</span>
              <a className="enlace" href={gmailUrl(CONTACT.email)} target="_blank" rel="noreferrer"><Icono i={Mail01Icon} t={18} /> {CONTACT.email}</a>
            </Llega>
            <Llega i={3} className="acciones"><Boton to={RUTAS.sobre} tono="secundario" grande>Cómo trabajamos, en detalle</Boton></Llega>
          </div>
        </div>
      </Seccion>

      <Seccion paleta="casa-acero">
        <div className="lienzo lienzo--medio">
          <Cabeza titulo="Lo que todos preguntan primero." resalte="preguntan primero" />
          <Preguntas items={PREGUNTAS_INICIO} />
        </div>
      </Seccion>

      <Cierre
        lineas={['¿Empezamos?']}
        cuerpo="Cuéntanos qué hace tu negocio y qué te está costando trabajo. Con eso ya podemos decirte por dónde empezar y cuánto costaría, aunque acabemos en la opción más barata."
        segunda={<Boton to={RUTAS.precios} tono="secundario" grande>Ver precios primero</Boton>}
        conNota={false}
      />
    </>
  );
}
