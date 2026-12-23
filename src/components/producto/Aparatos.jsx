/**
 * LOS APARATOS: tres pantallas del mismo sistema y una sola venta. Se cobra en la computadora y, en ese momento, la mesa
 * cambia en la tableta y la venta entra al corte en el teléfono: las tres leen la misma sesión, no hay nada preparado.
 */
import { BrowserIcon, ChefHatIcon, CloudIcon, ComputerIcon, ServerStack03Icon, Tablet01Icon } from '@hugeicons/core-free-icons';

import { POS_APARATOS } from '../../content/morphiqpos';
import { COMPUTADORA } from '../../pos/escenas/Escenario';
import Viva from '../../pos/escenas/Viva';
import { Icono, Llega } from '../piezas';
import { useALaVista, useCerca } from './useVista';

const ICONOS = [ComputerIcon, Tablet01Icon, ChefHatIcon, BrowserIcon];

export function Aparatos() {
  const [cerca, yaCerca] = useCerca('50% 0px');
  const [vista, aLaVista] = useALaVista(0.4);
  return (
    <>
      <div className="aparatos" ref={cerca} data-sin-flotante="">
        <div className="aparatos__mesa" ref={vista}>
          <div className="aparato aparato--computadora">{yaCerca && <Viva id="cobrar" medida={COMPUTADORA} marco="computadora" enMarcha={aLaVista} limpia />}</div>
          <div className="aparato aparato--tableta">{yaCerca && <Viva id="mesas" enMarcha={false} demuestra={false} inerte />}</div>
          <div className="aparato aparato--telefono">{yaCerca && <Viva id="corte" telefono enMarcha={false} demuestra={false} inerte />}</div>
        </div>
      </div>
      <dl className="aparatos__lista">
        {POS_APARATOS.lista.map((a, i) => (
          <Llega key={a.nombre} i={i}>
            <dt><Icono i={ICONOS[i]} t={30} trazo={1.1} />{a.nombre}</dt>
            <dd>{a.nota}</dd>
          </Llega>
        ))}
      </dl>
      <div className="hospedaje">
        {POS_APARATOS.hospedaje.map((h, i) => (
          <Llega key={h.titulo} i={i} className="hospedaje__opcion">
            <Icono i={i ? ServerStack03Icon : CloudIcon} t={132} trazo={0.55} className="hospedaje__dibujo" />
            <h3 className="t3">{h.titulo}</h3>
            <p>{h.cuerpo}</p>
          </Llega>
        ))}
      </div>
    </>
  );
}
