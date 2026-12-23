/**
 * /contacto: el formulario compone el mensaje y la persona lo manda por el canal que ya usa, WhatsApp o correo, que es donde
 * el equipo contesta. No hay servidor de por medio y nada sale sin que lo vea.
 *
 * `?servicio=` preselecciona lo que se busca, sólo con los valores de rutas.js: un enlace manipulado no puede meter texto en
 * el mensaje. Obligatorios, sólo el nombre y el mensaje.
 */
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CallIcon, Mail01Icon, WhatsappIcon } from '@hugeicons/core-free-icons';
import { AnimatePresence, motion as Motion } from 'motion/react';
import { track } from '@vercel/analytics';

import { Boton, Icono, Llega, RUTAS, Seccion } from '../components/piezas';
import { Elige } from '../components/piezas/Elige';
import { Portadilla } from '../components/piezas/pagina';
import { SERVICIOS_CONTACTO, servicioValido } from '../config/rutas';
import { CONTACT } from '../content';
import { pedirAvisoContacto } from '../lib/avisoContacto';
import { gmailUrl } from '../lib/correo';
import { SUAVE } from '../lib/resortes';
import { Seo, nodoMigas, nodoPagina } from '../lib/seo';
import { trackWhatsApp, whatsappUrl } from '../lib/whatsapp';
import '../estilos/contacto.css';

const MIGAS = [
  { nombre: 'Inicio', path: RUTAS.inicio },
  { nombre: 'Contacto', path: RUTAS.contacto },
];

const TITLE = 'Contacto: cuéntanos tu proyecto | Morphiq';
const DESC =
  'Cuéntanos qué necesita tu negocio y te respondemos con una propuesta y un precio cerrado. Por WhatsApp o por correo, como prefieras.';

const PRESUPUESTOS = [
  { valor: '', etiqueta: 'Prefiero no decirlo todavía' },
  { valor: 'menos-5', etiqueta: 'Menos de $5,000 MXN' },
  { valor: '5-15', etiqueta: 'Entre $5,000 y $15,000 MXN' },
  { valor: '15-40', etiqueta: 'Entre $15,000 y $40,000 MXN' },
  { valor: 'mas-40', etiqueta: 'Más de $40,000 MXN' },
  { valor: 'mensual', etiqueta: 'Busco un servicio mensual' },
];

const VACIO = { nombre: '', negocio: '', telefono: '', correo: '', servicio: '', presupuesto: '', mensaje: '' };

/** Que se abrió el otro canal; si el navegador bloqueó la ventana, aquí queda el enlace. */
function Acuse({ acuse }) {
  return (
    <AnimatePresence mode="popLayout">
      {acuse && (
        <Motion.p key={acuse.canal} className="ficha__acuse" role="status" initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={SUAVE}>
          Abriendo {acuse.canal === 'whatsapp' ? 'WhatsApp' : 'tu correo'} con el mensaje ya escrito.{' '}
          <a className="enlace" href={acuse.url} target="_blank" rel="noreferrer" data-sin-aviso="">Si no se abrió solo, ábrelo desde aquí.</a>
        </Motion.p>
      )}
    </AnimatePresence>
  );
}

function Campo({ id, etiqueta, obligatorio, error, pista, children }) {
  return (
    <div className="campo" data-mal={error ? '' : undefined}>
      <label id={`${id}-r`} htmlFor={id}>{etiqueta} {obligatorio && <span aria-hidden="true">*</span>}</label>
      {children}
      {error && <p className="campo__error" id={`error-${id}`} aria-live="polite">{error}</p>}
      {pista && <p className="campo__pista">{pista}</p>}
    </div>
  );
}

export default function Contacto() {
  const [params] = useSearchParams();
  const [datos, setDatos] = useState(VACIO);
  const [tocado, setTocado] = useState(false);
  const [enviado, setEnviado] = useState(null);

  /* Preselección desde ?servicio=, validada contra la lista blanca. */
  useEffect(() => {
    const s = params.get('servicio');
    if (s && servicioValido(s)) setDatos((d) => ({ ...d, servicio: s }));
  }, [params]);

  const cambiar = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));

  const completo = datos.nombre.trim().length > 1 && datos.mensaje.trim().length > 4;

  /** El mensaje que se manda, en el orden en que mejor se lee. */
  const mensaje = useMemo(() => {
    const etiquetaServicio = SERVICIOS_CONTACTO.find((s) => s.valor === datos.servicio)?.etiqueta;
    const etiquetaPresupuesto = PRESUPUESTOS.find((p) => p.valor === datos.presupuesto && p.valor)?.etiqueta;
    return [
      `Hola, soy ${datos.nombre.trim()}.`,
      datos.negocio.trim() && `Mi negocio: ${datos.negocio.trim()}`,
      etiquetaServicio && `Lo que busco: ${etiquetaServicio}`,
      '',
      datos.mensaje.trim(),
      '',
      etiquetaPresupuesto && `Presupuesto aproximado: ${etiquetaPresupuesto}`,
      datos.telefono.trim() && `Mi teléfono: ${datos.telefono.trim()}`,
      datos.correo.trim() && `Mi correo: ${datos.correo.trim()}`,
    ]
      .filter((l) => l !== undefined && l !== false && l !== null)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n');
  }, [datos]);

  const enviar = (canal) => {
    if (!completo) {
      setTocado(true);
      document.getElementById(datos.nombre.trim().length < 2 ? 'nombre' : 'mensaje')?.focus();
      return;
    }
    try {
      track('contacto_enviado', { canal, servicio: datos.servicio || 'sin-elegir' });
    } catch {
      /* La analítica nunca bloquea una conversión. */
    }
    /* La URL se calcula una vez y se usa dos: para abrir la ventana y para
       el enlace del acuse. Esa segunda copia es lo único que le queda a la
       persona si el navegador bloquea la emergente. */
    const url =
      canal === 'whatsapp'
        ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(mensaje)}`
        : gmailUrl(CONTACT.email, `Proyecto: ${datos.negocio.trim() || datos.nombre.trim()}`, mensaje);
    if (canal === 'whatsapp') trackWhatsApp('formulario');
    /* La ventana de confirmación va antes de salir hacia WhatsApp o el
       correo. Si por lo que sea no se pudo mostrar, se abre directo. */
    const mostrado = pedirAvisoContacto({ href: url, alContinuar: () => setEnviado({ canal, url }) });
    if (!mostrado) {
      window.open(url, '_blank', 'noopener');
      setEnviado({ canal, url });
    }
  };

  const grafo = [
    nodoPagina({ path: RUTAS.contacto, title: TITLE, description: DESC }),
    nodoMigas(MIGAS),
  ];

  const sinNombre = tocado && datos.nombre.trim().length < 2;
  const sinMensaje = tocado && datos.mensaje.trim().length < 5;
  const texto = (id, mas) => ({ id, name: id, value: datos[id], onChange: cambiar(id), ...mas });

  return (
    <>
      <Seo title={TITLE} description={DESC} path={RUTAS.contacto} grafo={grafo} />

      <Portadilla
        paleta="casa-cobalto"
        migas={MIGAS}
        rotulo="Contacto"
        titulo="Cuéntanos qué necesita tu negocio."
        resalte="tu negocio"
        entrada="Te contesta un asesor. Con lo que nos escribas aquí ya podemos decirte por dónde empezar y qué costaría."
      >
        <div className="directo">
          <p className="rotulo">O escríbenos ahora mismo</p>
          <a href={whatsappUrl('contacto')} target="_blank" rel="noreferrer" onClick={() => trackWhatsApp('contacto')}>
            <strong>{CONTACT.phone}</strong>
            <span><Icono i={WhatsappIcon} t={21} /> WhatsApp directo</span>
          </a>
          <p className="nota">Te contesta un asesor, no un bot. Normalmente el mismo día.</p>
        </div>
      </Portadilla>

      <Seccion paleta="casa-hielo" data-sin-flotante="">
        <div className="lienzo contacto">
          <form className="ficha" noValidate onSubmit={(e) => (e.preventDefault(), enviar('whatsapp'))}>
            <p className="ficha__ayuda">Solo el nombre y el mensaje son obligatorios. Lo demás nos ayuda a contestarte mejor, pero si prefieres no ponerlo, adelante.</p>
            <Campo id="nombre" etiqueta="Tu nombre" obligatorio error={sinNombre && 'Escribe tu nombre para saber cómo dirigirnos a ti.'}>
              <input {...texto('nombre')} type="text" autoComplete="name" required aria-invalid={sinNombre} aria-describedby={sinNombre ? 'error-nombre' : undefined} />
            </Campo>
            <Campo id="negocio" etiqueta="Tu negocio">
              <input {...texto('negocio')} type="text" autoComplete="organization" placeholder="Pastelería, taller, consultorio…" />
            </Campo>
            <div className="ficha__dos">
              <Campo id="telefono" etiqueta="Teléfono"><input {...texto('telefono')} type="tel" inputMode="tel" autoComplete="tel" /></Campo>
              <Campo id="correo" etiqueta="Correo"><input {...texto('correo')} type="email" inputMode="email" autoComplete="email" /></Campo>
            </div>
            <Campo id="servicio" etiqueta="¿Qué necesitas?">
              <Elige id="servicio" name="servicio" opciones={SERVICIOS_CONTACTO} valor={datos.servicio} vacio="Elige una opción" alCambiar={(v) => setDatos((d) => ({ ...d, servicio: v }))} />
            </Campo>
            <Campo id="mensaje" etiqueta="Cuéntanos un poco más" obligatorio error={sinMensaje && 'Con dos líneas nos basta para saber por dónde empezar.'}>
              <textarea {...texto('mensaje')} rows={5} required placeholder="Qué hace tu negocio, qué te está costando trabajo hoy y qué te gustaría lograr." aria-invalid={sinMensaje} aria-describedby={sinMensaje ? 'error-mensaje' : undefined} />
            </Campo>
            <Campo id="presupuesto" etiqueta="Presupuesto aproximado" pista="No es para cobrarte más. Es para proponerte algo que de verdad te alcance.">
              <Elige id="presupuesto" name="presupuesto" opciones={PRESUPUESTOS} valor={datos.presupuesto} alCambiar={(v) => setDatos((d) => ({ ...d, presupuesto: v }))} />
            </Campo>
            <div className="acciones">
              <button type="submit" className="a-boton" data-tono="primario" data-talla="grande"><Icono i={WhatsappIcon} t={20} /> Enviar por WhatsApp</button>
              <Boton tono="secundario" grande flecha={false} icono={Mail01Icon} onClick={() => enviar('correo')}>Enviar por correo</Boton>
            </div>
            <Acuse acuse={enviado} />
            <p className="nota">Se abre tu WhatsApp o tu correo con el mensaje ya escrito. Tú lo revisas antes de mandarlo, así que nada sale sin que lo veas.</p>
          </form>

          <aside className="contacto__lado">
            <Llega className="vias">
              <h2 className="t3">O escríbenos directo</h2>
              <ul>
                <li><a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer" onClick={() => trackWhatsApp('contacto-directo')}><Icono i={WhatsappIcon} t={22} /> WhatsApp · {CONTACT.phone}</a></li>
                <li><a href={`tel:+${CONTACT.whatsapp}`}><Icono i={CallIcon} t={22} /> Llamar · {CONTACT.phone}</a></li>
                <li><a href={gmailUrl(CONTACT.email)} target="_blank" rel="noreferrer"><Icono i={Mail01Icon} t={22} /> {CONTACT.email}</a></li>
              </ul>
              <p className="nota">{CONTACT.location}</p>
            </Llega>
            <Llega i={1} className="despues">
              <h2 className="t3">Qué pasa después</h2>
              <ol>
                <li>Te contesta un asesor, no un correo automático.</li>
                <li>Si hace falta, hacemos una llamada corta para entender el proyecto.</li>
                <li>Te enviamos una propuesta con alcance y precio cerrado.</li>
                <li>Si te sirve, arrancamos. Si no, no pasa nada.</li>
              </ol>
              <p className="nota">No hay insistencia ni seguimiento incómodo. Si no contestas, lo entendemos.</p>
            </Llega>
          </aside>
        </div>
      </Seccion>
    </>
  );
}
