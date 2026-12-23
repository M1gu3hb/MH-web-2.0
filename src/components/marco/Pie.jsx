/** El pie: una sola hoja de cristal con el logo grande, todas las páginas y los casos. Enlaza el sitio entero. */
import { Link } from 'react-router-dom';
import { ArrowUp02Icon, Call02Icon, Location01Icon, Mail01Icon, WhatsappIcon } from '@hugeicons/core-free-icons';

import { CONTACT } from '../../content';
import { MENU, RUTAS } from '../../config/rutas';
import { PROYECTOS, rutaProyecto } from '../../content/proyectos';
import { gmailUrl } from '../../lib/correo';
import { trackWhatsApp, whatsappUrl } from '../../lib/whatsapp';
import { Icono } from '../piezas/Icono';
import { MarcaMorphiq } from './Marca';

const SERVICIOS = MENU.find((e) => e.hijos)?.hijos ?? [];
const PAGINAS = MENU.filter((e) => !e.hijos && e.href !== RUTAS.inicio);

export function Pie() {
  return (
    <footer className="pie">
      <div className="pie__hoja" data-theme="dark" data-paleta="casa-azul">
        <div className="pie__alto">
          <Link className="pie__marca" to={RUTAS.inicio} aria-label="Morphiq. Ir al inicio">
            <MarcaMorphiq forma="full" nombre="" />
          </Link>
          <p className="pie__lema t3">
            Diseño que vende.
            <br />
            Sistemas que ordenan.
          </p>
        </div>

        <div className="pie__columnas">
          <nav aria-label="Servicios">
            <h2 className="rotulo">Servicios</h2>
            <ul>
              {SERVICIOS.map((s) => (
                <li key={s.href}><Link to={s.href}>{s.etiqueta}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Páginas">
            <h2 className="rotulo">El sitio</h2>
            <ul>
              {PAGINAS.map((p) => (
                <li key={p.href}><Link to={p.href}>{p.etiqueta}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="pie__contacto">
            <h2 className="rotulo">Contacto</h2>
            <ul>
              <li>
                <a href={whatsappUrl('footer')} target="_blank" rel="noreferrer" onClick={() => trackWhatsApp('footer')}>
                  <Icono i={WhatsappIcon} t={18} />WhatsApp · {CONTACT.phone}
                </a>
              </li>
              <li><a href={`tel:+${CONTACT.whatsapp}`}><Icono i={Call02Icon} t={18} />Llamar · {CONTACT.phone}</a></li>
              <li><a href={gmailUrl(CONTACT.email)} target="_blank" rel="noreferrer"><Icono i={Mail01Icon} t={18} />{CONTACT.email}</a></li>
              <li><span><Icono i={Location01Icon} t={18} />{CONTACT.location}</span></li>
            </ul>
          </div>
        </div>

        <nav className="pie__casos" aria-label="Casos">
          <h2 className="rotulo">Casos</h2>
          <ul className="corrido">
            {PROYECTOS.map((p) => (
              <li key={p.slug}><Link to={rutaProyecto(p.slug)}>{p.nombre}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="pie__base">
          <p>© {new Date().getFullYear()} {CONTACT.studio} · Morphiq</p>
          <button type="button" className="con-flecha" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Volver arriba
            <Icono i={ArrowUp02Icon} t={17} />
          </button>
        </div>
      </div>
    </footer>
  );
}
