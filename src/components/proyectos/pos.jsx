/** MorphiqPOS en el portafolio: el sistema de verdad, usándose, a la medida del marco (16:10). */
import { useState } from 'react';

import { COMPUTADORA } from '../../pos/escenas/Escenario';
import Viva from '../../pos/escenas/Viva';
import { useALaVista } from '../producto/useVista';

const VUELTA = ['orden', 'cocina', 'cobrar', 'mesas'];
const MEDIDA = { ancho: COMPUTADORA.ancho, alto: Math.round(COMPUTADORA.ancho / 1.6) };

export function PosVivo() {
  const [caja, vista] = useALaVista(0.3);
  const [id, setId] = useState(VUELTA[0]);
  return (
    <span ref={caja} className="pos-vivo">
      <Viva id={id} medida={MEDIDA} marco="lleno" enMarcha={vista} inerte alAcabar={() => setId((x) => VUELTA[(VUELTA.indexOf(x) + 1) % VUELTA.length])} />
    </span>
  );
}
