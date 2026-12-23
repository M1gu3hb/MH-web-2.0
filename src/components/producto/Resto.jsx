/** De los giros para abajo: llega después de la portada y del día. */
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';

import { Cabeza, Llega, Pasos, Preguntas, Seccion, Titulo, contactoCon } from '../piezas';
import { Plan } from '../piezas/Plan';
import { PLANES } from '../../config/pricing';
import { RUTAS } from '../../config/rutas';
import { POS_APARATOS, POS_CONEXION, POS_PERSONALIZA, POS_PREGUNTAS, POS_PROCESO } from '../../content/morphiqpos';
import { Aparatos } from './Aparatos';
import Arma from './Arma';
import { Conexion } from './Conexion';
import { Giros } from './Giros';
import { Modulos } from './Modulos';
import '../../pos/pos.css';
import '../../pos/escenas/escenario.css';
import '../../estilos/modulos.css';
import '../../estilos/conexion.css';
import '../../estilos/aparatos.css';

export default function Resto() {
  const [paletaGiro, setPaletaGiro] = useState('electrico');
  const [paletaMia, setPaletaMia] = useState('electrico');
  const cambiaGiro = useCallback((p) => setPaletaGiro(p), []);
  return (
    <>
      <Seccion paleta={paletaGiro} id="giros">
        <div className="lienzo">
          <Cabeza reparto rotulo="Para tu giro" titulo={['Un sistema.', 'La cara de tu negocio.']} resalte="tu negocio" entrada="La caja, el inventario y los clientes son los mismos en todos lados. Lo que cambia es cómo se vende, y eso es lo que se arma para cada giro." />
          <Giros alCambiar={cambiaGiro} />
          <Llega as="p" className="nota nota--pie">
            ¿Tu giro no está aquí? <Link className="enlace" to={contactoCon('sistema')}>Cuéntanos cómo vendes</Link> y te decimos con qué piezas se arma.
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta="cielo" id="control">
        <div className="lienzo">
          <Cabeza rotulo="Lo que controla" titulo="Que nada dependa de tu memoria." resalte="tu memoria" entrada="Cada módulo se enciende si tu negocio lo necesita. Empiezas con lo que te urge y sumas el resto sin rehacer nada." />
          <Modulos />
        </div>
      </Seccion>

      <Seccion paleta="uva" id="conectado">
        <div className="lienzo">
          <Cabeza ancha rotulo={POS_CONEXION.eyebrow} titulo={POS_CONEXION.titulo} resalte={POS_CONEXION.resalte} entrada={POS_CONEXION.entrada} />
          <Conexion />
          <Llega as="p" className="nota nota--pie">
            {POS_CONEXION.nota} <Link className="enlace" to={RUTAS.paginasWeb}>Ver páginas web</Link>
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta={paletaMia} fija id="a-tu-marca" className="seccion--arma">
        <div className="lienzo">
          <Cabeza reparto rotulo={POS_PERSONALIZA.eyebrow} titulo={POS_PERSONALIZA.titulo} resalte={POS_PERSONALIZA.resalte} entrada={POS_PERSONALIZA.entrada} />
          <Arma paleta={paletaMia} alCambiarPaleta={setPaletaMia} />
          <dl className="capas-marca">
            {POS_PERSONALIZA.capas.map((c, i) => (
              <Llega key={c.titulo} i={i}>
                <dt>{c.titulo}</dt>
                <dd>{c.cuerpo}</dd>
              </Llega>
            ))}
          </dl>
        </div>
      </Seccion>

      <Seccion paleta="lima" id="aparatos">
        <div className="lienzo">
          <Cabeza ancha rotulo={POS_APARATOS.eyebrow} titulo={POS_APARATOS.titulo} resalte={POS_APARATOS.resalte} entrada={POS_APARATOS.entrada} />
          <Aparatos />
        </div>
      </Seccion>

      <Seccion paleta="cielo" id="como">
        <div className="lienzo">
          <header className="cabeza">
            <p className="rotulo cierre__rotulo"><span>Cómo se contrata</span> <span>Cuatro pasos</span></p>
            <Titulo talla="t1" lineas={['Primero lo ves.', 'Luego decides.']} resalte="Luego decides" />
            <Llega i={1} className="cabeza__entrada"><p className="guia">Nadie compra un sistema por una descripción. Te lo enseñamos funcionando y, si te sirve, se arma para tu negocio.</p></Llega>
          </header>
          <Pasos pasos={POS_PROCESO} />
        </div>
      </Seccion>

      <Seccion paleta="humo" id="precio">
        <div className="lienzo">
          <Cabeza reparto rotulo="Cuánto cuesta" titulo="Con el precio por delante." resalte="por delante" entrada="Es un servicio mensual porque incluye que el sistema siga funcionando, actualizado y con soporte. La implementación inicial se cotiza aparte, una sola vez." />
          <div className="planes planes--dos">
            {[PLANES.pos, PLANES.ecosistema].map((p, i) => <Plan key={p.id} plan={p} i={i} detallada servicio="sistema" />)}
          </div>
          <Llega as="p" className="nota nota--pie">
            Todos los precios son un punto de partida y se cierran antes de empezar. <Link className="enlace" to={RUTAS.precios}>Ver todos los precios</Link>
          </Llega>
        </div>
      </Seccion>

      <Seccion paleta="humo" id="preguntas">
        <div className="lienzo lienzo--medio">
          <Cabeza titulo="Lo que nos preguntan antes de contratar." resalte="antes de contratar" />
          <Preguntas items={POS_PREGUNTAS} />
        </div>
      </Seccion>
    </>
  );
}
