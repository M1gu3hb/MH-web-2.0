/**
 * EL ESCENARIO: donde vive una pantalla del punto de venta dentro de la página.
 *
 * La pantalla se pinta a su medida real (una tableta acostada de 1194 × 834, o un teléfono de 390 × 780) y se acerca o se
 * aleja entera para caber en el hueco. Por dentro cree que ésa es su ventana: sus cortes por ancho y alto preguntan por el
 * escenario (`@container escena`), así que en un teléfono sale el diseño de teléfono, no la computadora encogida.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { mallaCss } from '~/fondo/malla';
import { Ajustes, atributosDe, prefs, usePrefs } from '~/site/prefs';
import { Letrero } from '~/site/negocio-vivo';
import { PALETAS } from '~/tokens';

import { Capas, Escena, ponerMedida } from '../web/escena';
import { ponerPantalla } from '../web/rueda';
import { crearMano } from './guion';
import '../pos.css';
import './escenario.css';

export const TABLETA = { ancho: 1194, alto: 834 };
export const COMPUTADORA = { ancho: 1366, alto: 860 };
export const TELEFONO = { ancho: 390, alto: 780 };

export function Escenario({ medida = TABLETA, paleta = 'lima', ajustes = null, negocio = null, marco = 'tableta', nav = null, children, className = '', refCaja, inerte = false, etiqueta, guion = null, enMarcha = true, clave, forma, alAcabar, repite = false }) {
  const hueco = useRef(null);
  const mia = useRef(null);
  const [escala, setEscala] = useState(0);
  const tema = usePrefs().tema === 'dark' || ajustes?.tema === 'dark' ? 'dark' : 'light';
  const { ancho, alto } = medida;

  useLayoutEffect(() => {
    const nodo = hueco.current;
    if (!nodo) return undefined;
    const medir = () => setEscala(nodo.clientWidth / ancho);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(nodo);
    return () => ro.disconnect();
  }, [ancho]);

  /* La que está en marcha contesta por todas a quien pregunta cuánto mide «la ventana». */
  useLayoutEffect(() => {
    if (!enMarcha) return;
    ponerMedida(medida);
    ponerPantalla(mia.current);
  }, [medida, enMarcha]);

  /* La demostración: mientras corre, la pantalla no recibe foco (no le quita el lugar a quien lee). Al primer toque de la
     persona la mano se va y la pantalla es suya. */
  const cursor = useRef(null);
  const acaba = useRef(alAcabar);
  useEffect(() => {
    acaba.current = alAcabar;
  });
  const [capas, setCapas] = useState(null);
  const [tomada, setTomada] = useState(false);
  const demuestra = !!guion && !tomada;
  useEffect(() => setTomada(false), [clave]);
  useEffect(() => {
    const caja = mia.current;
    if (!guion || !demuestra || !enMarcha || !escala || !caja || prefs().movimiento === 'calma') return undefined;
    const corte = new AbortController();
    const mano = crearMano({ caja, cursor: cursor.current, senal: corte.signal, escala: () => caja.getBoundingClientRect().width / ancho, tactil: ancho < 640 });
    (async () => {
      do await guion(mano);
      while (repite && !corte.signal.aborted);
    })().then(() => acaba.current?.()).catch((e) => e.name !== 'AbortError' && console.warn('[demostración]', e)).finally(() => !corte.signal.aborted && mano.esconde());
    return () => {
      corte.abort();
      mano.esconde();
    };
    // `escala` sólo cuenta para saber si ya hay medida.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guion, demuestra, enMarcha, !escala, ancho, clave]);
  const tomar = (e) => {
    if (!demuestra || !e.nativeEvent.isTrusted) return;
    const { clientX: x, clientY: y } = e;
    setTomada(true);
    requestAnimationFrame(() => requestAnimationFrame(() => document.elementFromPoint(x, y)?.closest?.('button, a, [role="button"], label')?.click()));
  };

  const { attrs, vars } = useMemo(() => atributosDe({ ...prefs(), ...(ajustes ?? {}) }), [ajustes]);
  const colores = PALETAS[paleta][tema];
  const estilo = ajustes?.fondoEstilo ?? 'fluida';
  const lateral = (forma ?? (ancho >= 1024 ? 'lateral' : 'abajo')) === 'lateral';
  /* Al cambiar de pantalla el color nuevo se funde sobre el anterior. */
  const malla = mallaCss(colores, estilo);
  const mallas = useRef([]);
  if (mallas.current.at(-1) !== malla) mallas.current = [...mallas.current, malla].slice(-2);

  return (
    <div
      className={`escenario escenario--${marco} ${className}`}
      style={{ '--esc-forma': `${ancho} / ${alto}`, '--esc-k': escala || 0.0001, '--esc-sombra': colores.sombra }}
      role="group"
      aria-label={etiqueta}
      inert={inerte || undefined}
    >
      <div ref={hueco} className="escenario__hueco" onClick={tomar} data-demuestra={demuestra || undefined}>
        <Escena.Provider value={medida}>
          <Ajustes.Provider value={ajustes}>
            <Letrero.Provider value={negocio}>
              <div
                ref={(n) => {
                  mia.current = n;
                  if (typeof refCaja === 'function') refCaja(n);
                  else if (refCaja) refCaja.current = n;
                }}
                className="mpos"
                inert={demuestra || undefined}
                data-theme={tema}
                data-paleta={paleta}
                data-forma-nav={lateral ? 'lateral' : 'abajo'}
                data-lateral={lateral ? 'iconos' : undefined}
                data-lenis-prevent-touch=""
                {...attrs}
                style={{ ...vars, width: ancho, height: alto, visibility: escala ? undefined : 'hidden' }}
              >
                {mallas.current.map((m) => <div key={m} className="mpos-malla" style={{ background: m, opacity: ajustes?.fondoIntensidad, filter: ajustes?.fondoSaturacion ? `saturate(${ajustes.fondoSaturacion})` : undefined }} aria-hidden="true" />)}
                {nav}
                <Capas.Provider value={capas}>
                  <div className="mpos-rueda" data-rueda="">
                    <div className="a-app">
                      <div className="a-principal a-columna">{children}</div>
                    </div>
                  </div>
                </Capas.Provider>
                <div ref={setCapas} className="mpos-capas" />
                {guion && <span ref={cursor} className="mano" data-tactil={ancho < 640 || undefined} aria-hidden="true" />}
              </div>
            </Letrero.Provider>
          </Ajustes.Provider>
        </Escena.Provider>
      </div>
    </div>
  );
}
