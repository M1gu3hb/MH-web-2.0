/** El 404 no es un callejón: es otro sitio desde donde elegir. No se indexa, pero sus enlaces sí se siguen. */
import { Link } from 'react-router-dom';
import { ArrowRight02Icon } from '@hugeicons/core-free-icons';

import { Boton, Icono, Llega, RUTAS, Seccion } from '../components/piezas';
import { Portadilla } from '../components/piezas/pagina';
import { Objeto } from '../components/producto/Objeto';
import { SERVICIOS } from '../content/servicios';
import { Seo } from '../lib/seo';
import '../estilos/servicios.css';
import '../estilos/perdida.css';

export default function NoEncontrada() {
  return (
    <>
      <Seo title="Página no encontrada | Morphiq" description="La página que buscas no existe o cambió de dirección." path="/404" noindex />

      <Portadilla
        paleta="casa-acero"
        forma="lado"
        rotulo="Error 404"
        titulo="Esta página no existe."
        entrada="O cambió de sitio. Desde aquí puedes seguir a donde ibas."
        acciones={
          <>
            <Boton to={RUTAS.inicio} grande>Ir al inicio</Boton>
            <Boton to={RUTAS.contacto} tono="secundario" grande>Contactar</Boton>
          </>
        }
        pieza={<div className="perdida" aria-hidden="true"><span>4</span><span>0</span><span>4</span></div>}
      />

      <Seccion paleta="casa-hielo">
        <div className="lienzo">
          <ul className="salidas">
            {SERVICIOS.map((s, i) => (
              <Llega as="li" key={s.id} i={i % 3}>
                <Link to={s.ruta}>
                  <Objeto id={s.id} />
                  <h2>{s.nombre}</h2>
                  <p className="salidas__promesa">{s.promesa}</p>
                  <p>{s.paraTi}</p>
                  <ul>{s.puntos.map((p) => <li key={p}>{p}</li>)}</ul>
                  <span className="salidas__ver">Ver el servicio <Icono i={ArrowRight02Icon} t={19} /></span>
                </Link>
              </Llega>
            ))}
          </ul>
        </div>
      </Seccion>
    </>
  );
}
