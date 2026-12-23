// Las preferencias del punto de venta, para la página: los mismos nombres y valores que site/prefs.ts, sin guardar nada y
// sin sonido. El tema y el movimiento son los del sitio (atributos de <html>). Una pantalla puede llevar las suyas
// (`Ajustes`, abajo): así «arma tu POS» cambia de estilo sin tocar al resto.
import { createContext, useContext, useSyncExternalStore } from 'react'

import { ESTILOS_FONDO, REVELACIONES, type EstiloFondo, type Revelacion } from '~/fondo/malla'
import type { Movimiento, PaletaId, Tema } from '~/tokens'

type Familia = 'seda' | 'cine' | 'soundLab'
type Teclado = string
type CambiosDeSonido = Record<string, never>

void ESTILOS_FONDO

// Lo que el visitante elige en MorphiqPOS y se recuerda: tema, intensidad de movimiento, paleta fija (o la de
// cada pantalla), cómo se pinta el fondo y con qué transición se cambia de pantalla.
// El tema y el movimiento ya están puestos en <html> antes de pintar (assets/head.js).

export type ModoFondo = 'auto' | 'webgl' | 'css'
export type Transicion = 'gradiente' | 'liquida'
/** La barra flotante: vidrio del kit que mira la página en cada cuadro, vidrio que la mira al moverse, o cristal lechoso de CSS. */
export type VidrioBarra = 'vivo' | 'quieto' | 'cristal'

/** Dónde se aplica un detalle: en ninguna tarjeta, solo en las destacadas o en todas. */
export type Alcance = 'no' | 'destacadas' | 'todas'
/** Las técnicas del borde de gradiente (partes/materiales.css). */
export type TecnicaBorde = 'mascara' | 'esquina' | 'bisel' | 'lados' | 'esquinas' | 'fundido' | 'biselFino' | 'metal' | 'opuestas'
export const TECNICAS_BORDE: readonly TecnicaBorde[] = ['mascara', 'esquina', 'bisel', 'lados', 'esquinas', 'fundido', 'biselFino', 'metal', 'opuestas']
/** Hacia dónde se difumina el relleno de gradiente: de arriba hacia abajo, de lado a lado, de esquina a esquina o sólo en dos esquinas. */
export type DireccionRelleno = 'vertical' | 'horizontal' | 'diagonal' | 'esquinas'
export const DIRECCIONES_RELLENO: readonly DireccionRelleno[] = ['vertical', 'horizontal', 'diagonal', 'esquinas']
export type { EstiloFondo, Revelacion }
export { REVELACIONES }
export type EstiloCifras = 'delgada' | 'cursiva' | 'contorno' | 'apilada' | 'tambor' | 'segmentos' | 'matriz' | 'matrizFina'
export const ESTILOS_CIFRAS: readonly EstiloCifras[] = ['delgada', 'cursiva', 'contorno', 'apilada', 'tambor', 'segmentos', 'matriz', 'matrizFina']
/** Cómo pasa una cifra de un valor a otro: cada estilo a su manera (la rueda, el tambor, los puntos), contando, fundiéndose o de golpe. */
export type CambioCifras = 'rueda' | 'cuenta' | 'fundido' | 'sin'
export const CAMBIOS_CIFRAS: readonly CambioCifras[] = ['rueda', 'cuenta', 'fundido', 'sin']
/** Cómo se dibujan los estados y las comparaciones (ui/estado.tsx): ninguno lleva ficha ni punto. */
export type EstiloEstados = 'tipo' | 'grabado' | 'luz' | 'canto' | 'instrumento'
export const ESTILOS_ESTADOS: readonly EstiloEstados[] = ['tipo', 'grabado', 'luz', 'canto', 'instrumento']
/** Cómo llegan los avisos (ui/aviso.tsx): desde la barra flotante, como gota, o con el Toaster del kit. */
export type EstiloAvisos = 'barra' | 'llegar'
export const ESTILOS_AVISOS: readonly EstiloAvisos[] = ['barra', 'llegar']
/** Qué tan rápido abren los menús del kit: «rápido» (250 ms al abrir, 200 al cerrar) o el tiempo con que se hizo el kit. */
export type TempoMenus = 'rapido' | 'kit'
export const TEMPOS_MENUS: readonly TempoMenus[] = ['rapido', 'kit']
/** Cómo se elige la forma de pago: en una lista que estira el cuello desde su botón, o en botones a la vista. */
export type FormaPago = 'lista' | 'botones'
export const FORMAS_PAGO: readonly FormaPago[] = ['lista', 'botones']
/** Dónde va la estación en Cocina: en botones a la vista, o dentro del menú de filtros. */
export type FiltroCocina = 'botones' | 'menu'
export const FILTROS_COCINA: readonly FiltroCocina[] = ['botones', 'menu']
/** Dónde va la navegación: abajo (cápsula flotante), a un lado (barra lateral) o según el aparato. */
export type Navegacion = 'auto' | 'abajo' | 'lateral'
export const NAVEGACIONES: readonly Navegacion[] = ['auto', 'abajo', 'lateral']
/** La barra lateral: con nombres, plegada a íconos, o según el ancho. Recuerda lo último que se eligió con su botón. */
export type Lateral = 'auto' | 'nombres' | 'iconos'
export const LATERALES: readonly Lateral[] = ['auto', 'nombres', 'iconos']
/** El engrane de la cabecera: «menu» abre los ajustes rápidos (menú líquido) y lleva la pantalla completa; «botones», el panel directo, con la pantalla completa aparte. */
export type Cabecera = 'menu' | 'botones'
export const CABECERAS: readonly Cabecera[] = ['menu', 'botones']

/** La leyenda de estados en Mesas: menú líquido que sale de su botón, o pliegue al pie del plano que se desliza. */
export type LeyendaMesas = 'menu' | 'plegable'
export const LEYENDAS_MESAS: readonly LeyendaMesas[] = ['menu', 'plegable']
/** Cómo suena este aparato: nada, el mismo sonido 9 dB más bajo, o como viene. */
export type PerfilSonido = 'apagado' | 'suave' | 'normal'
export const PERFILES_SONIDO: readonly PerfilSonido[] = ['apagado', 'suave', 'normal']
/** Cuánto responde el fondo: un poco, lo de diseño o más. */
export type RespuestaFondo = 'sutil' | 'normal' | 'expresiva'
export const RESPUESTAS_FONDO: readonly RespuestaFondo[] = ['sutil', 'normal', 'expresiva']
/** Cuándo vibra el aparato con lo que pasa (sonido/tacto.ts): nunca, sólo si el sonido está prendido, o siempre. */
export type Vibracion = 'apagada' | 'conSonido' | 'siempre'
export const VIBRACIONES: readonly Vibracion[] = ['apagada', 'conSonido', 'siempre']
/** Cuándo se pide que la pantalla no se apague (site/despierta.ts): nunca, en Cocina o todo el turno. */
export type PantallaEncendida = 'no' | 'cocina' | 'turno'
export const PANTALLAS_ENCENDIDAS: readonly PantallaEncendida[] = ['no', 'cocina', 'turno']
/** Lo que contesta el otro lado en este POS de ejemplo (site/idavuelta.ts): la cocina al mandarle una comanda… */
export type SimCocina = 'recibe' | 'sinRespuesta' | 'respuestaPerdida'
export const SIM_COCINA: readonly SimCocina[] = ['recibe', 'sinRespuesta', 'respuestaPerdida']
/** …a qué paso cocina la cocina simulada (segundos para verlo completo, o minutos como en un servicio)… */
export type RitmoCocina = 'demo' | 'real'
export const RITMOS_COCINA: readonly RitmoCocina[] = ['demo', 'real']
/** …y la terminal de tarjeta al mandarle un cobro. */
/** Cómo está la caja al abrir la página: con el turno de ejemplo ya abierto, o cerrada (hay que abrirla para cobrar). */
export type CajaAlEmpezar = 'abierta' | 'cerrada'
export const CAJAS_AL_EMPEZAR: readonly CajaAlEmpezar[] = ['abierta', 'cerrada']
/** Cómo se parte una cuenta por omisión: en partes iguales o cada quien lo suyo. */
export type ModoDividir = 'iguales' | 'platillos'
export const MODOS_DIVIDIR: readonly ModoDividir[] = ['iguales', 'platillos']
export type SimTerminal = 'aprueba' | 'rechaza' | 'sinRespuesta'
export const SIM_TERMINAL: readonly SimTerminal[] = ['aprueba', 'rechaza', 'sinRespuesta']

export const ANIMACIONES = ['gota', 'estirar', 'cobro', 'construccion', 'graficas', 'morph', 'indicador'] as const
export type Animacion = (typeof ANIMACIONES)[number]

/** Personalización del aspecto: configuración de producto (luego vive en «Personalización» del POS). */
export type Personal = {
  /** 0–0.85, paso 0.01: cuánto deja ver el cristal de las tarjetas. */
  transparencia: number
  /** Desenfoque real (backdrop-filter) detrás de las tarjetas. */
  desenfoque: boolean
  /** px 4–40: radio del desenfoque real. */
  desenfoqueRadio: number
  /** Bordes de gradiente. */
  bordes: Alcance
  bordeTecnica: TecnicaBorde
  /** 0–1: intensidad del borde. */
  bordeFuerza: number
  /** px 1–4: grosor del borde. */
  bordeGrosor: number
  /** Una luz que recorre el borde muy despacio (sólo en las destacadas; Auto la apaga primero). */
  bordeLuz: boolean
  /** Tarjeta con relleno de gradiente que se difumina hacia el cristal. */
  relleno: Alcance
  rellenoDireccion: DireccionRelleno
  /** 0–1: cuánto color lleva el relleno y hasta dónde llega antes de volverse cristal. */
  rellenoFuerza: number
  /** Brillo especular en el filo superior. */
  brillo: boolean
  /** Con la transparencia alta, la tarjeta se lee como pieza de vidrio: canto que refracta, brillo fino y esmerilado. */
  vidrioso: boolean
  /** Fichas de vidrio líquido del kit (WebGL). */
  fichasLiquidas: boolean
  /** La comanda de «Tomar orden» es un cuerpo de vidrio líquido del kit, y la gota de cada platillo se funde en ella. */
  comandaLiquida: boolean
  /** Los menús, listas y hojas salen del propio botón como vidrio líquido del kit; apagado, un cristal sencillo. */
  menusLiquidos: boolean
  /** Un tinte más sobre el vidrio de los menús, ya abiertos, para que la página de atrás no se lea entre las filas. */
  veloMenus: boolean
  tempoMenus: TempoMenus
  formaPago: FormaPago
  filtroCocina: FiltroCocina
  cabecera: Cabecera
  leyendaMesas: LeyendaMesas
  /** Gradiente por categoría de la carta. */
  colorCategoria: boolean
  /** 0–1: cuánto se nota el fondo. */
  fondoIntensidad: number
  /** 0.4–1.6: saturación del fondo. */
  fondoSaturacion: number
  fondoEstilo: EstiloFondo
  /** 0–1: cuánto fluye el fondo (velocidad y amplitud juntas). En «calma» se queda quieto. */
  fondoMovimiento: number
  /** El fondo responde a lo que pasa (fondo/reaccion.ts): una luz desde donde pasó, un color que llega y se va. */
  fondoReacciona: boolean
  /** Cuánto: sutil, normal o expresiva. */
  fondoRespuesta: RespuestaFondo
  /** Los susurros: la luz chiquita de lo que pasa a cada rato (agregar, tachar, una mesa servida). */
  fondoSusurros: boolean
  /** Los estados que duran minutos (una mesa que llama, una comanda atrasada) inclinan el color del fondo. */
  fondoLentos: boolean
  animaciones: Record<Animacion, boolean>
  cifras: EstiloCifras
  /** 150–450: el peso de las cifras grandes (Geist es variable). */
  cifraPeso: number
  /** 0.3–0.7 em: el tamaño de los centavos respecto al número. */
  cifraDecimales: number
  /** 0.3–0.7 em: el del signo de pesos y la unidad (%, min). */
  cifraMoneda: number
  cifraCambio: CambioCifras
  estados: EstiloEstados
  avisos: EstiloAvisos
  /** La forma de la navegación (site/nav.ts) y, de lado, si va con nombres o plegada a íconos. */
  navegacion: Navegacion
  lateral: Lateral
  /** Cómo se abre el gradiente al entrar con el PIN: desde el teclado (iris), subiendo (domo) o en diagonal (cortina). */
  revelacion: Revelacion
  /** El sonido (sonido/gestor.ts): la familia, el perfil, el volumen 0–100, el teclado de cifras (Sound Lab) y lo cambiado. */
  familia: Familia
  sonido: PerfilSonido
  volumen: number
  teclado: Teclado
  /** Sólo lo que difiere de fábrica, por familia: momento → sonido de sus opciones. */
  sonidos: CambiosDeSonido
  /** Este aparato (panel → «Este aparato»): vibrar, no dejar que la pantalla se apague y avisar con la app cerrada. */
  vibracion: Vibracion
  pantallaEncendida: PantallaEncendida
  avisosFuera: boolean
  /** La ida y vuelta de ejemplo (site/idavuelta.ts): qué contestan la cocina y la terminal, y a qué paso se cocina. */
  simCocina: SimCocina
  ritmoCocina: RitmoCocina
  simTerminal: SimTerminal
  /** Hace como que este aparato se quedó sin red: lo que se manda espera en cola. */
  sinConexion: boolean
  /** Con Cocina abierta, otros meseros mandan comandas de ejemplo. */
  llegadas: boolean
  /** El modo automático: cocina y el resto del salón se mueven solos. Apagado, sólo pasa lo que se hace a mano. */
  modoAutomatico: boolean
  /** La caja y la gerencia: cómo arranca la caja, hasta qué descuento (%) no hace falta el PIN de gerencia y cómo se divide. */
  cajaAlEmpezar: CajaAlEmpezar
  topeDescuento: number
  dividir: ModoDividir
  /** La guía breve de cada pantalla la primera vez que se entra. */
  guias: boolean
}

/** Completa: con el 3D vivo y el vidrio que corre en la tarjeta de video. Ligera: las mismas pantallas, sin eso. */
export type Version = 'completa' | 'ligera'

export type Prefs = {
  version: Version
  tema: Tema
  movimiento: Movimiento
  /** `null`: cada pantalla usa su paleta. */
  paleta: PaletaId | null
  fondo: ModoFondo
  transicion: Transicion
  barra: VidrioBarra
} & Personal

/** Cuánto se renuncia a lo vistoso en el modo Auto: 0 nada; 1 sin fichas ni comanda líquidas ni luz que viaja en los bordes; 2 además sin desenfoque real ni menús líquidos; 3 además barra en cristal CSS; 4 además fondo CSS. */
export type Ahorro = 0 | 1 | 2 | 3 | 4

const TODAS_ANIMACIONES = Object.fromEntries(ANIMACIONES.map((a) => [a, true])) as Record<Animacion, boolean>

export const PERSONAL_DEF: Readonly<Personal> = Object.freeze({
  transparencia: 0.4,
  desenfoque: false,
  desenfoqueRadio: 18,
  bordes: 'destacadas',
  bordeTecnica: 'esquina',
  bordeFuerza: 0.6,
  bordeGrosor: 1.5,
  bordeLuz: true,
  relleno: 'no',
  rellenoDireccion: 'diagonal',
  rellenoFuerza: 0.6,
  brillo: true,
  vidrioso: true,
  fichasLiquidas: false,
  comandaLiquida: true,
  menusLiquidos: true,
  veloMenus: true,
  tempoMenus: 'rapido',
  formaPago: 'lista',
  filtroCocina: 'botones',
  cabecera: 'menu',
  leyendaMesas: 'menu',
  colorCategoria: true,
  fondoIntensidad: 1,
  fondoSaturacion: 1,
  fondoEstilo: 'fluida',
  fondoMovimiento: 0.5,
  fondoReacciona: true,
  fondoRespuesta: 'normal',
  fondoSusurros: true,
  fondoLentos: true,
  animaciones: Object.freeze({ ...TODAS_ANIMACIONES }),
  cifras: 'delgada',
  cifraPeso: 250,
  cifraDecimales: 0.42,
  cifraMoneda: 0.42,
  cifraCambio: 'rueda',
  estados: 'tipo',
  avisos: 'barra',
  navegacion: 'auto',
  lateral: 'auto',
  revelacion: 'iris',
  familia: 'seda',
  sonido: 'suave',
  volumen: 70,
  teclado: 'thock',
  sonidos: Object.freeze({}),
  vibracion: 'conSonido',
  pantallaEncendida: 'cocina',
  avisosFuera: false,
  simCocina: 'recibe',
  ritmoCocina: 'demo',
  simTerminal: 'aprueba',
  sinConexion: false,
  llegadas: true,
  modoAutomatico: true,
  cajaAlEmpezar: 'abierta',
  topeDescuento: 10,
  dividir: 'iguales',
  guias: true,
} as Personal)


const raiz = () => document.documentElement
const leer = (): Prefs => {
  const d = raiz()
  const mov = d.getAttribute('data-movimiento')
  return {
    version: 'completa',
    tema: d.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    movimiento: mov === 'calma' || mov === 'viva' ? mov : 'normal',
    paleta: null,
    fondo: 'auto',
    transicion: 'gradiente',
    barra: 'cristal',
    ...PERSONAL_DEF,
    // En la página: nada de tarjeta de video dentro de las pantallas, ni guías, ni sonido, ni comandas que lleguen solas.
    comandaLiquida: false,
    menusLiquidos: false,
    sonido: 'apagado',
    guias: false,
    llegadas: false,
    lateral: 'iconos',
    pantallaEncendida: 'no',
  }
}

let actual: Prefs | null = null
const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach((o) => o())
export const prefs = (): Prefs => (actual ??= leer())
export function alCambiarPrefs(cb: () => void) {
  oyentes.add(cb)
  return () => void oyentes.delete(cb)
}

/** Lo que una pantalla lleva distinto del resto. */
export const Ajustes = createContext<Partial<Prefs> | null>(null)
const mezclas = new WeakMap<Partial<Prefs>, { base: Prefs; suma: Prefs }>()
function con(propios: Partial<Prefs> | null, base: Prefs): Prefs {
  if (!propios) return base
  const m = mezclas.get(propios)
  if (m?.base === base) return m.suma
  const suma = { ...base, ...propios }
  mezclas.set(propios, { base, suma })
  return suma
}
export function usePrefs(): Prefs {
  const propios = useContext(Ajustes)
  return con(propios, useSyncExternalStore(alCambiarPrefs, prefs, prefs))
}

/** El sitio cambió el tema o el movimiento en <html>: las pantallas lo toman. */
export function releer() {
  const n = leer()
  const p = prefs()
  actual = { ...p, tema: n.tema, movimiento: n.movimiento }
  avisar()
}
export function setPrefs(cambio: Partial<Prefs>) {
  actual = { ...prefs(), ...cambio }
  avisar()
}
export const setPersonal = <K extends keyof Personal>(k: K, v: Personal[K]) => setPrefs({ [k]: v } as Partial<Prefs>)

export const seMueve = () => prefs().movimiento !== 'calma' && document.visibilityState === 'visible'
export const animacionActiva = (a: Animacion) => prefs().animaciones[a] && seMueve()
export function useAnimacion(a: Animacion): boolean {
  const leerA = () => animacionActiva(a)
  return useSyncExternalStore(alCambiarPrefs, leerA, leerA)
}

// ─── Ahorro: si la página va lenta, el fondo se queda quieto en CSS ─────────
let nivel: Ahorro = 0
export const ahorro = () => nivel
export function setAhorro(n: Ahorro) {
  if (n === nivel) return
  // Aquí no hay vidrios que apagar antes: el primer aviso ya deja el fondo en CSS.
  nivel = n > 0 ? 4 : 0
  cache = null
  avisar()
}
export const useAhorro = () => useSyncExternalStore(alCambiarPrefs, ahorro, ahorro)
let cache: { base: Prefs; e: Prefs } | null = null
export function efectivo(): Prefs {
  const p = prefs()
  if (cache?.base === p) return cache.e
  const e: Prefs = nivel === 0 ? p : { ...p, bordeLuz: false, fondo: 'css' }
  cache = { base: p, e }
  return e
}
export function useEfectivo(): Prefs {
  const propios = useContext(Ajustes)
  return con(propios, useSyncExternalStore(alCambiarPrefs, efectivo, efectivo))
}

const si = (b: boolean) => (b ? 'si' : 'no')
/** Los atributos y variables con que se pinta un estilo: van en el escenario que lo lleva (o en <html>, para todos). */
export function atributosDe(e: Prefs): { attrs: Record<string, string | undefined>; vars: Record<string, string | number> } {
  return {
    attrs: {
      'data-desenfoque': si(e.desenfoque),
      'data-bordes': e.bordes,
      'data-borde-tecnica': e.bordeTecnica,
      'data-borde-luz': si(e.bordeLuz),
      'data-relleno': e.relleno,
      'data-relleno-dir': e.rellenoDireccion,
      'data-brillo': si(e.brillo),
      'data-vidrioso': si(e.vidrioso),
      'data-esmerilado': e.vidrioso && e.transparencia >= 0.5 ? '' : undefined,
      'data-fondo-estilo': e.fondoEstilo,
      'data-comanda-liquida': 'no',
      'data-fichas-liquidas': 'no',
      'data-color-categoria': si(e.colorCategoria),
      'data-cifras': e.cifras,
      'data-estados': e.estados,
      'data-avisos': e.avisos,
    },
    vars: {
      '--a-transparencia': e.transparencia,
      '--a-desenfoque': `${e.desenfoqueRadio}px`,
      '--a-borde-fuerza': e.bordeFuerza,
      '--a-borde-grosor': `${e.bordeGrosor}px`,
      '--a-relleno-fuerza': e.rellenoFuerza,
      '--a-fondo-intensidad': e.fondoIntensidad,
      '--a-fondo-saturacion': e.fondoSaturacion,
      '--a-cifra-peso': e.cifraPeso,
      '--a-cifra-dec': e.cifraDecimales,
      '--a-cifra-mon': e.cifraMoneda,
    },
  }
}
