/**
 * /sobre-morphiq: con quién se trabaja y cómo. La historia, las seis reglas y el camino de un proyecto, con el número del paso
 * en grande rodando mientras se baja.
 */
import { useEffect, useRef, useState } from 'react';
import { Location01Icon, Mail01Icon } from '@hugeicons/core-free-icons';

import { Boton, Cabeza, Cierre, Icono, Llega, MarcaMorphiq, RUTAS, Seccion } from '../components/piezas';
import { Cambios, Portadilla } from '../components/piezas/pagina';
import { CONTACT } from '../content';
import { gmailUrl } from '../lib/correo';
import { Seo, nodoMigas, nodoPagina } from '../lib/seo';
import '../estilos/sobre.css';

const MIGAS = [
  { nombre: 'Inicio', path: RUTAS.inicio },
  { nombre: 'Sobre Morphiq', path: RUTAS.sobre },
];

const TITLE = 'Sobre Morphiq: el equipo detrás | Morphiq';
const DESC =
  'Somos un equipo de diseño y desarrollo en CDMX. Construimos páginas web, sistemas y automatizaciones para negocios, con precio cerrado y un asesor en cada proyecto.';

const PRINCIPIOS = [
  {
    titulo: 'Precio cerrado antes de empezar',
    cuerpo:
      'Te decimos cuánto cuesta y ese número no se mueve. Si calculamos mal, es problema nuestro. Preferimos perder margen a que descubras un cargo nuevo a mitad del proyecto.',
  },
  {
    titulo: 'Un asesor desde el primer día',
    cuerpo:
      'Tu proyecto tiene un asesor que te contesta, coordina al equipo que diseña y programa, y te mantiene al tanto. Nadie te manda de un área a otra.',
  },
  {
    titulo: 'Ves avances, no reportes',
    cuerpo:
      'Cada semana hay algo funcionando que puedes abrir. No presentaciones bonitas: producto. Y si algo no te late, se cambia cuando todavía es barato cambiarlo.',
  },
  {
    titulo: 'Te decimos cuando no nos necesitas',
    cuerpo:
      'Si con el plan más barato te alcanza, te lo decimos. Si lo que necesitas ya lo resuelve una herramienta que puedes contratar por trescientos pesos al mes, también.',
  },
  {
    titulo: 'Lo que construimos es tuyo',
    cuerpo:
      'El dominio queda a tu nombre y el proyecto es tuyo. Si mañana quieres llevártelo con otra persona, te lo llevas. No secuestramos proyectos.',
  },
  {
    titulo: 'Sin permanencia',
    cuerpo:
      'Los servicios mensuales se cancelan cuando quieras. Si seguimos con tu proyecto es porque te servimos, no porque firmaste algo hace dos años.',
  },
];

const PROCESO = [
  { titulo: 'Entender', cuerpo: 'Nos cuentas cómo funciona tu negocio hoy. Sin tecnicismos, como se lo contarías a alguien de tu familia.' },
  { titulo: 'Definir el alcance', cuerpo: 'Te decimos qué se puede hacer, qué conviene dejar para después y cuánto cuesta. Por escrito.' },
  { titulo: 'Primera dirección', cuerpo: 'Te enseñamos una propuesta visual antes de programar nada. Es el momento más barato para cambiar de idea.' },
  { titulo: 'Avances', cuerpo: 'Vas viendo el proyecto funcionando. Opinas sobre distribución, contenido, estilo, fotos y qué va primero.' },
  { titulo: 'Ajustes', cuerpo: 'Se corrige lo que haga falta dentro del alcance. No son revisiones infinitas, pero tampoco es «tómalo o déjalo».' },
  { titulo: 'Desarrollo y pruebas', cuerpo: 'Se construye lo que falta y se prueba en teléfono, tablet y computadora antes de que lo vea nadie.' },
  { titulo: 'Publicación', cuerpo: 'Sale en línea, te capacitamos si lleva panel y te acompañamos los primeros días.' },
];

/** El camino: el paso que cruza la pantalla manda y la cifra rueda hasta su número. */
function Camino({ pasos }) {
  const lista = useRef(null);
  const [va, setVa] = useState(1);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setVa(Number(e.target.dataset.n))), { rootMargin: '-46% 0px -46% 0px' });
    [...lista.current.children].forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return (
    <div className="camino">
      <div className="camino__cifra" aria-hidden="true"><span style={{ '--va': va - 1 }}>{pasos.map((p, i) => <b key={p.titulo}>{i + 1}</b>)}</span></div>
      <ol ref={lista}>
        {pasos.map((p, i) => (
          <li key={p.titulo} data-n={i + 1} data-va={va === i + 1 || undefined}>
            <span className="camino__n" aria-hidden="true">{i + 1}</span>
            <h3>{p.titulo}</h3>
            <p>{p.cuerpo}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Sobre() {
  const grafo = [nodoPagina({ path: RUTAS.sobre, title: TITLE, description: DESC }), nodoMigas(MIGAS)];
  return (
    <>
      <Seo title={TITLE} description={DESC} path={RUTAS.sobre} grafo={grafo} />

      <Portadilla
        paleta="casa-azul"
        forma="lado"
        migas={MIGAS}
        rotulo="Sobre Morphiq"
        titulo={['Somos un equipo.', 'Construimos todo esto.']}
        resalte="Construimos todo esto."
        entrada="Morphiq es un estudio de diseño y desarrollo: un equipo que diseña, programa, publica y te acompaña de principio a fin."
        acciones={
          <>
            <Boton to={RUTAS.contacto} grande>Hablemos</Boton>
            <Boton to={RUTAS.proyectos} tono="secundario" grande>Ver lo que hemos construido</Boton>
          </>
        }
        pieza={
          <div className="firma">
            <MarcaMorphiq forma="stack" nombre="Morphiq" />
            <p>Astral Morphiq Systems</p>
            <small>Diseño · Desarrollo · Sistemas</small>
          </div>
        }
      />

      <Seccion paleta="casa-hielo">
        <div className="lienzo historia">
          <Llega as="p" className="historia__abre">Empezamos haciendo páginas para negocios locales y acabamos construyendo los sistemas con los que operan por dentro. Hoy hay varios negocios cobrando, cotizando y organizando su día en cosas que construimos nosotros.</Llega>
          <div className="historia__sigue">
            <Llega as="p" i={0}>Nos pasa seguido que alguien llega pidiendo «una página» y a los diez minutos de plática resulta que lo que le duele es otra cosa: que se le caen los pedidos, que no sabe qué tiene en bodega, que cotiza tres veces lo mismo. Por eso Morphiq no vende solo páginas. Vende que tu negocio funcione mejor por dentro, y la página es la parte que se ve.</Llega>
            <Llega as="p" i={1}>Trabajamos desde la Ciudad de México. Si tu negocio está en la ciudad y hace falta, vamos a verte: entender una operación en persona ahorra semanas de malentendidos. Y si estás fuera, el proceso funciona igual por videollamada.</Llega>
            <Llega as="p" i={2}>Lo que hacemos está publicado: los proyectos de este sitio que están en línea llevan su enlace directo. Es la forma más honesta que se nos ocurre de que no tengas que creernos nada.</Llega>
          </div>
          <Llega className="historia__datos">
            <a className="enlace" href={gmailUrl(CONTACT.email)} target="_blank" rel="noreferrer"><Icono i={Mail01Icon} t={19} /> {CONTACT.email}</a>
            <span><Icono i={Location01Icon} t={19} /> {CONTACT.location}</span>
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta="casa-zafiro">
        <div className="lienzo">
          <Cabeza reparto rotulo="Cómo trabajamos" titulo="Seis cosas que no negociamos." entrada="No son valores de folleto. Son las reglas por las que puedes reclamarnos si no las cumplimos." />
          <Cambios items={PRINCIPIOS} />
        </div>
      </Seccion>

      <Seccion paleta="casa-cian" className="seccion--camino">
        <div className="lienzo">
          <Cabeza reparto rotulo="El proceso" titulo="Qué pasa desde que nos escribes hasta que sale en línea." entrada="Lo importante: no desapareces del proceso. Vas viendo y vas opinando." />
          <Camino pasos={PROCESO} />
          <Llega as="p" className="nota nota--pie">Sobre los cambios, para que no haya sorpresas: los ajustes dentro del alcance acordado van incluidos. Los que amplían el alcance se cotizan aparte, y lo hablamos antes de hacerlos, nunca en la factura final. No prometemos revisiones infinitas porque nadie que las promete las cumple.</Llega>
        </div>
      </Seccion>

      <Cierre
        titulo="¿Nos conocemos?"
        cuerpo="Cuéntanos qué hace tu negocio. Aunque todavía no sepas qué necesitas, con una plática corta salimos de dudas todos."
        servicio="otro"
        etiqueta="Hablar con un asesor"
      />
    </>
  );
}
