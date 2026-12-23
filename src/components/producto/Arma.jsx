/**
 * ARMA TU POS. Cinco pasos y todo lo que cambian está a la vista: la fachada, el sistema y el papel. Quien escribe ve su
 * letrero; quien elige un estilo ve su pantalla: el que se está cambiando se adelanta y el otro se queda atrás.
 *
 * Nada se recarga ni se borra: la venta vive aquí (`useVenta`) y la pantalla sólo la pinta. El nombre no sale del navegador.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ColorsIcon, Moon02Icon, PaintBoardIcon, ShoppingBasket01Icon, SlidersHorizontalIcon, Sun03Icon, TextFontIcon } from '@hugeicons/core-free-icons';

import { mallaCss } from '~/fondo/malla';
import { Ico } from '~/ui/base';
import { Cifra } from '~/ui/cifra';
import { Segmentado } from '~/ui/controles';
import { PapelImpreso } from '~/ui/ticket';
import { ORDEN_RUTAS, RUTAS } from '~/site/routes';
import { PALETAS } from '~/tokens';

import { POS_COLORES, POS_ESTILOS } from '../../content/morphiqpos';
import { ponerTema, useTema } from '../../lib/tema';
import { BarraPos } from '../../pos/escenas/BarraPos';
import CajaPropia, { MUESTRA, partesDe, useVenta } from '../../pos/escenas/CajaPropia';
import { Escenario, TABLETA } from '../../pos/escenas/Escenario';
import { DE_FABRICA, paletaLibre } from './colorLibre';
import { ESTILOS } from './estilos';
import Fachada from './Fachada';
import { useCerca } from './useVista';
import '../../estilos/arma.css';

const PASOS = [
  { id: 'nombre', titulo: '¿Cómo se llama tu negocio?', icono: TextFontIcon, mira: 'local' },
  { id: 'color', titulo: 'Su color', icono: ColorsIcon, mira: 'local' },
  { id: 'estilo', titulo: 'Un estilo', icono: SlidersHorizontalIcon, mira: 'sistema' },
  { id: 'luz', titulo: 'De día o de noche', icono: Sun03Icon, mira: 'local' },
  { id: 'vende', titulo: 'Ahora véndele algo: toca los productos, cobra y mira salir el ticket con tu marca.', icono: ShoppingBasket01Icon, mira: 'sistema' },
];
/** Las paradas de su barra: las del punto de venta, para verse (aquí sólo se vende). */
const PARADAS = ORDEN_RUTAS.filter((r) => ['mesas', 'orden', 'cocina', 'cobrar', 'corte', 'dashboard'].includes(r)).map((r) => ({ id: r, nombre: RUTAS[r].corto, icono: RUTAS[r].icono }));
const TELEFONO_BAJO = { ancho: 390, alto: 590 };
/* Cada gota enseña lo que va a poner: el color que se nombra, fundido en los otros de su paleta. */
const gota = (id, i, j) => {
  const { malla, acento } = PALETAS[id].light;
  return `radial-gradient(circle at 34% 30%, ${malla[i]} 0 22%, transparent 74%), linear-gradient(150deg, ${acento}, ${malla[j]})`;
};
const GOTA = { azul: gota('electrico', 1, 2), terracota: gota('humo', 2, 1), verde: gota('lima', 1, 2), ambar: gota('cielo', 2, 3), rosa: gota('brasa', 2, 1), violeta: gota('uva', 1, 2) };
const LUCES = [
  { value: 'dark', label: 'Oscuro', icon: <Ico icon={Moon02Icon} size={16} /> },
  { value: 'light', label: 'Claro', icon: <Ico icon={Sun03Icon} size={16} /> },
];

function useAncho(consulta) {
  const [si, setSi] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const m = window.matchMedia(consulta);
    const oye = () => setSi(m.matches);
    m.addEventListener('change', oye);
    return () => m.removeEventListener('change', oye);
  }, [consulta]);
  return si;
}

function Colores({ nombre, elegido, libre, alElegir, alMezclar }) {
  const tema = useTema();
  return (
    <div className="arma__colores">
      {POS_COLORES.map((c) => (
        <label key={c.id} className="arma__color" style={{ '--malla': GOTA[c.id] }}>
          <input type="radio" name={nombre} checked={elegido === c.id} onChange={() => alElegir(c.id)} />
          <i aria-hidden="true" />
          <span className="solo-lector">{c.nombre}</span>
        </label>
      ))}
      <label className="arma__color arma__color--libre" data-puesto={elegido === 'libre' || undefined} style={{ '--malla': elegido === 'libre' ? mallaCss(PALETAS[paletaLibre(libre)][tema === 'dark' ? 'light' : tema]) : undefined }}>
        <input type="color" value={libre} onClick={() => alMezclar(libre)} onChange={(e) => alMezclar(e.target.value)} />
        <i aria-hidden="true"><Ico icon={PaintBoardIcon} size={18} /></i>
        <span className="solo-lector">Otro color</span>
      </label>
    </div>
  );
}

function Estilos({ nombre, elegido, alElegir }) {
  return (
    <div className="arma__estilos">
      {POS_ESTILOS.map((e) => (
        <label key={e.id} className="arma__estilo" data-estilo={e.id}>
          <input type="radio" name={nombre} checked={elegido === e.id} onChange={() => alElegir(e.id)} />
          <span className="arma__muestra" aria-hidden="true">
            <Cifra valor={48} ya estilo={ESTILOS[e.id].ajustes.cifras ?? 'delgada'} />
          </span>
          <span>{e.nombre}</span>
        </label>
      ))}
    </div>
  );
}

export default function Arma({ paleta, alCambiarPaleta }) {
  const id = useId();
  const [caja, cerca] = useCerca('60% 0px');
  const telefono = useAncho('(max-width: 639px)');
  const tema = useTema();
  const [paso, setPaso] = useState('nombre');
  const [escrito, setEscrito] = useState('');
  const [color, setColor] = useState('azul');
  const [libre, setLibre] = useState('#0fa3a3');
  const [estilo, setEstilo] = useState('morphiq');
  const venta = useVenta();
  const nombre = escrito.trim() || 'Tu negocio';
  const mira = PASOS.find((p) => p.id === paso).mira;

  const elegir = (c) => {
    setColor(c);
    alCambiarPaleta(DE_FABRICA[c]);
  };
  /* El selector del navegador manda un color por cuadro mientras se arrastra: se arma una paleta por cuadro, no más. */
  const espera = useRef(0);
  const mezclar = useCallback(
    (hex) => {
      setLibre(hex);
      setColor('libre');
      cancelAnimationFrame(espera.current);
      espera.current = requestAnimationFrame(() => alCambiarPaleta(paletaLibre(hex)));
    },
    [alCambiarPaleta]
  );
  useEffect(() => () => cancelAnimationFrame(espera.current), []);

  const { forma, ajustes } = ESTILOS[estilo];
  const partes = useMemo(() => partesDe(venta.ticket ?? MUESTRA, nombre), [venta.ticket, nombre]);
  const medida = telefono ? TELEFONO_BAJO : TABLETA;
  const vende = () => {
    setPaso('vende');
    requestAnimationFrame(() => caja.current?.querySelector('.cp-toque')?.focus({ preventScroll: true }));
  };

  /* En el teléfono todo cabe en una pantalla. Al abrirse el teclado queda menos: se quedan el letrero y lo que se escribe. */
  const [teclado, setTeclado] = useState(false);
  useEffect(() => {
    const v = window.visualViewport;
    if (!telefono || !v) return undefined;
    const oye = () => {
      const abierto = v.height < window.innerHeight * 0.78 && document.activeElement?.id === `${id}-nombre`;
      setTeclado(abierto);
      if (abierto) requestAnimationFrame(() => caja.current?.scrollIntoView({ block: 'start' }));
    };
    v.addEventListener('resize', oye);
    return () => v.removeEventListener('resize', oye);
  }, [telefono, id, caja]);
  const ir = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (PASOS.findIndex((p) => p.id === paso) + d + PASOS.length) % PASOS.length;
    setPaso(PASOS[n].id);
    e.currentTarget.querySelectorAll('button')[n].focus();
  };

  const control = {
    nombre: (
      <input id={`${id}-nombre`} className="arma__nombre" style={{ '--largo': Math.max(10, escrito.length) }} type="text" value={escrito} maxLength={28} placeholder="Tu negocio" autoComplete="off" autoCapitalize="words" spellCheck="false" enterKeyHint="done" onChange={(e) => setEscrito(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    ),
    color: <Colores nombre={`${id}-color`} elegido={color} libre={libre} alElegir={elegir} alMezclar={mezclar} />,
    estilo: <Estilos nombre={`${id}-estilo`} elegido={estilo} alElegir={setEstilo} />,
    luz: <Segmentado etiqueta="De día o de noche" opciones={LUCES} valor={tema} alCambiar={(t) => ponerTema(t)} talla="md" />,
  };
  const dato = { color: color === 'libre' ? 'Otro color' : POS_COLORES.find((c) => c.id === color).nombre, estilo: POS_ESTILOS.find((e) => e.id === estilo).nombre };

  const cabeza = (p) =>
    p.id === 'nombre' ? (
      <label className="arma__rotulo" htmlFor={`${id}-nombre`}>{p.titulo}</label>
    ) : (
      <p className="arma__rotulo" id={`${id}-${p.id}`}>
        {p.titulo} {dato[p.id] && <em key={dato[p.id]}>{dato[p.id]}</em>}
      </p>
    );

  return (
    <div ref={caja} className="arma" data-sin-flotante="" data-mira={mira} data-paso={paso} data-telefono={telefono || undefined} data-teclado={teclado || undefined}>
      <form className="arma__pasos cristal-pieza" onSubmit={(e) => e.preventDefault()}>
        {telefono && (
          <div className="arma__indice" role="tablist" aria-label="Los cinco pasos" onKeyDown={ir}>
            <span className="arma__marca" style={{ '--n': PASOS.findIndex((p) => p.id === paso) }} aria-hidden="true" />
            {PASOS.map((p) => (
              <button key={p.id} type="button" role="tab" aria-selected={p.id === paso} tabIndex={p.id === paso ? 0 : -1} aria-label={p.titulo} onClick={() => setPaso(p.id)}>
                <Ico icon={p.id === 'luz' && tema === 'dark' ? Moon02Icon : p.icono} size={20} />
              </button>
            ))}
          </div>
        )}
        {PASOS.filter((p) => !telefono || p.id === paso).map((p) =>
          p.id === 'vende' ? (
            telefono ? (
              <p key={p.id} className="arma__paso arma__vende">{p.titulo}</p>
            ) : (
              <button key={p.id} type="button" className="arma__paso arma__vende" data-aqui={paso === 'vende' || undefined} onClick={vende}>
                <Ico icon={p.icono} size={22} />
                <span>{p.titulo}</span>
              </button>
            )
          ) : (
            <div key={p.id} className="arma__paso" role={p.id === 'nombre' ? undefined : 'group'} aria-labelledby={p.id === 'nombre' ? undefined : `${id}-${p.id}`} onFocus={() => setPaso(p.id)} onPointerDown={() => setPaso(p.id)}>
              {cabeza(p)}
              {control[p.id]}
            </div>
          )
        )}
      </form>

      <div className="arma__obra">
        <div className="arma__local" onPointerDown={telefono ? undefined : () => setPaso((x) => (PASOS.find((p) => p.id === x).mira === 'local' ? x : 'nombre'))}>
          {cerca && <Fachada nombre={nombre} paleta={paleta} noche={tema === 'dark'} />}
        </div>
        {cerca && (
          <div className="arma__papel" aria-hidden="true">
            <div className="mpos mpos--suelto" data-theme={tema} data-paleta={paleta}>
              <div className="s-recibo-sombra"><div className="s-recibo"><PapelImpreso partes={partes} suyo /></div></div>
            </div>
          </div>
        )}
        <div className="arma__sistema" onPointerDownCapture={() => mira === 'local' && setPaso('vende')} onFocusCapture={() => mira === 'local' && setPaso('vende')}>
          {cerca && (
            <Escenario
              medida={medida}
              paleta={paleta}
              ajustes={ajustes}
              forma={telefono ? 'abajo' : forma}
              negocio={nombre}
              marco={telefono ? 'telefono' : 'tableta'}
              etiqueta={`La caja de ${nombre}, en estilo ${dato.estilo} y modo ${tema === 'dark' ? 'oscuro' : 'claro'}. Agrega productos y cobra.`}
              nav={telefono ? null : <BarraPos aqui="orden" forma={forma} conLogo={false} paradas={PARADAS} />}
            >
              <CajaPropia nombre={nombre} venta={venta} />
            </Escenario>
          )}
        </div>
      </div>
    </div>
  );
}
