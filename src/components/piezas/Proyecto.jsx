/** Un proyecto: su pantalla usándose dentro del cristal de la casa y, abajo, lo que es. Lo de adentro es del cliente: no se toca. */
import { Link } from 'react-router-dom';
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';

import { rutaProyecto } from '../../content/proyectos';
import { DemoProyecto } from '../proyectos';
import { Icono } from './Icono';
import { Llega } from './index';
import '../../estilos/proyectos.css';

/** La pantalla del proyecto. La imagen se ve primero y se queda si se pidió menos movimiento; la demostración llega encima. */
export function Muestra({ proyecto, pronto = false, alt }) {
  const texto = alt ?? `Maqueta del proyecto ${proyecto.nombre}`;
  const vivo = proyecto.slug === 'morphiqpos';
  return (
    <span className="muestra" data-vivo={vivo || undefined}>
      <span className="muestra__hueco">
        {vivo && <span className="solo-lector" role="img" aria-label={texto} />}
        {proyecto.imagen && !vivo && <img src={proyecto.imagen} alt={texto} loading={pronto ? 'eager' : 'lazy'} width="760" height="480" />}
        <DemoProyecto slug={proyecto.slug} pronto={pronto} />
      </span>
    </span>
  );
}

export function Proyecto({ proyecto, i = 0, grande = false, nivel: N = 'h3' }) {
  return (
    <Llega as="article" i={i} className={`proyecto ${grande ? 'proyecto--grande' : ''}`}>
      <div className="proyecto__caja">
        <Muestra proyecto={proyecto} />
        <div className="proyecto__texto">
          <p className="proyecto__industria">{proyecto.industria}</p>
          <N className="proyecto__nombre">
            {/* El enlace cubre la tarjeta entera desde aquí: adentro de la pantalla puede haber otros. */}
            <Link to={rutaProyecto(proyecto.slug)} className="proyecto__enlace">
              {proyecto.nombre}
              <span className="proyecto__ver"><span>Ver el caso</span> <Icono i={ArrowUpRight01Icon} t={22} trazo={1.4} /></span>
            </Link>
          </N>
          <p className="proyecto__tipo">{proyecto.tipo}</p>
          <p className="proyecto__resumen">{proyecto.resumen}</p>
          {grande && proyecto.resultado && <p className="proyecto__resultado">{proyecto.resultado}</p>}
          <ul className="proyecto__etiquetas">
            {proyecto.etiquetas.slice(0, grande ? 4 : 3).map((e) => <li key={e}>{e}</li>)}
          </ul>
        </div>
      </div>
    </Llega>
  );
}
