/**
 * /proyectos: todo lo construido, usándose. Cada pantalla se enciende cuando se acerca; el filtro cambia lo que se ve sin
 * recargar nada.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion as Motion } from 'motion/react';

import { Boton, Cierre, Llega, RUTAS, Seccion } from '../components/piezas';
import { Portadilla } from '../components/piezas/pagina';
import { Proyecto } from '../components/piezas/Proyecto';
import { DOMINIO } from '../config/rutas';
import { CATEGORIAS, PROYECTOS, rutaProyecto } from '../content/proyectos';
import { VIVO } from '../lib/resortes';
import { Seo, nodoMigas, nodoPagina } from '../lib/seo';

const MIGAS = [
  { nombre: 'Inicio', path: RUTAS.inicio },
  { nombre: 'Proyectos', path: RUTAS.proyectos },
];

/* El índice decía «Once piezas» cuando ya eran catorce: un número escrito a
   mano se queda viejo en cuanto entra un proyecto. Se cuenta de la lista y
   se escribe en letra, en femenino porque son piezas. */
const UNIDADES = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const ESPECIALES = {
  10: 'diez', 11: 'once', 12: 'doce', 13: 'trece', 14: 'catorce', 15: 'quince',
  16: 'dieciséis', 17: 'diecisiete', 18: 'dieciocho', 19: 'diecinueve', 20: 'veinte',
  21: 'veintiuna', 22: 'veintidós', 23: 'veintitrés', 26: 'veintiséis',
};
const DECENAS = { 3: 'treinta', 4: 'cuarenta' };

function piezasEnLetra(n) {
  let palabra;
  if (ESPECIALES[n]) palabra = ESPECIALES[n];
  else if (n < 10) palabra = UNIDADES[n];
  else if (n < 30) palabra = `veinti${UNIDADES[n - 20]}`;
  else if (DECENAS[Math.floor(n / 10)]) {
    const resto = n % 10;
    palabra = `${DECENAS[Math.floor(n / 10)]}${resto ? ` y ${UNIDADES[resto]}` : ''}`;
  } else return `${n} piezas`;
  return `${palabra.charAt(0).toUpperCase()}${palabra.slice(1)} ${n === 1 ? 'pieza' : 'piezas'}`;
}

const TITLE = 'Proyectos: sitios y sistemas construidos | Morphiq';
const DESC =
  'Páginas web, puntos de venta, CRM y software que hemos construido para negocios reales. Cada caso con su problema, su solución y su enlace.';

/** Todos los nombres en una cinta que avanza lo que se baja; también se arrastra con el dedo. */
function Cinta() {
  const cinta = useRef(null);
  useEffect(() => {
    if (document.documentElement.dataset.movimiento === 'calma') return undefined;
    let raf = 0;
    let antes = scrollY;
    const mueve = () => {
      raf = 0;
      const n = cinta.current;
      const r = n?.getBoundingClientRect();
      if (r && r.bottom > 0 && r.top < innerHeight) n.scrollLeft += (scrollY - antes) * 0.9;
      antes = scrollY;
    };
    const pide = () => (raf ||= requestAnimationFrame(mueve));
    addEventListener('scroll', pide, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', pide);
    };
  }, []);
  return (
    <ul ref={cinta} className="nombres" tabIndex={0} aria-label="Los proyectos, por su nombre">
      {PROYECTOS.map((p) => (
        <li key={p.slug}>
          <span>{p.industria}</span>
          <strong>{p.nombre}</strong>
        </li>
      ))}
    </ul>
  );
}

export default function Proyectos() {
  const [filtro, setFiltro] = useState('todos');

  /* Solo se ofrecen las categorías que tienen al menos un proyecto. */
  const categorias = useMemo(
    () =>
      CATEGORIAS.filter(
        (c) => c.id === 'todos' || PROYECTOS.some((p) => p.categorias.includes(c.id))
      ),
    []
  );

  const visibles = useMemo(
    () => (filtro === 'todos' ? PROYECTOS : PROYECTOS.filter((p) => p.categorias.includes(filtro))),
    [filtro]
  );

  const grafo = [
    nodoPagina({ path: RUTAS.proyectos, title: TITLE, description: DESC }),
    nodoMigas(MIGAS),
    {
      '@type': 'ItemList',
      '@id': `${DOMINIO}${RUTAS.proyectos}#lista`,
      name: 'Proyectos de Morphiq',
      numberOfItems: PROYECTOS.length,
      itemListElement: PROYECTOS.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.nombre,
        url: `${DOMINIO}${rutaProyecto(p.slug)}`,
      })),
    },
  ];

  return (
    <>
      <Seo title={TITLE} description={DESC} path={RUTAS.proyectos} grafo={grafo} />

      <Portadilla
        paleta="casa-zafiro"
        migas={MIGAS}
        rotulo="Trabajo real"
        titulo="Negocios que ya están funcionando con esto."
        resalte="ya están funcionando"
        entrada={`${piezasEnLetra(PROYECTOS.length)}. Unas son encargos de negocios que hoy trabajan con ellas; otras son producto propio, que construimos para resolvernos algo a nosotros primero. Ninguna es una maqueta de portafolio: cada una se enseña funcionando, y la que está en línea lleva su enlace para que la abras.`}
        acciones={
          <>
            <Boton to={RUTAS.contacto} grande>Quiero algo parecido</Boton>
            <Boton to={RUTAS.servicios} tono="secundario" grande>Ver servicios</Boton>
          </>
        }
      />

      <Seccion paleta="casa-hielo" className="todos-los-proyectos">
        <Cinta />
        <div className="lienzo">
          {categorias.length > 2 && (
            <div className="filtros" role="group" aria-label="Filtrar proyectos por tipo">
              {categorias.map((c) => (
                <button key={c.id} type="button" aria-pressed={filtro === c.id} onClick={() => setFiltro(c.id)}>
                  {filtro === c.id && <Motion.span layoutId="filtro-proyectos" className="filtros__puesto" transition={VIVO} aria-hidden="true" />}
                  <span>{c.etiqueta}</span>
                </button>
              ))}
            </div>
          )}
          <h2 className="solo-lector">Todos los proyectos</h2>
          <div className="proyectos proyectos--indice" key={filtro}>
            {visibles.map((p, i) => <Proyecto key={p.slug} proyecto={p} i={i % 2} grande={i % 5 === 0 || i % 5 === 1 || i % 5 === 4} />)}
          </div>
          <Llega as="aside" className="fuera-de-vista">
            <p>
              No todo lo que hemos construido está aquí. Los sistemas internos de un negocio —cajas, inventarios, paneles de dueño— no se pueden enseñar en público, y son buena parte del trabajo. Detrás de cada caso hay alguien que decidió confiarnos el suyo.
            </p>
            <Boton to={RUTAS.contacto} tono="secundario" grande>Cuéntanos qué necesitas</Boton>
          </Llega>
        </div>
      </Seccion>

      <Cierre
        titulo="¿Viste alguno que se parezca a lo que necesitas?"
        cuerpo="Dinos cuál y qué tiene tu negocio de distinto. Con eso te decimos qué costaría algo así para ti."
        servicio="otro"
      />
    </>
  );
}
