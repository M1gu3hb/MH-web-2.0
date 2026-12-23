/** MorphiqPOS en el portafolio: el sistema de verdad, usándose, a la medida del marco. En el teléfono, su diseño de teléfono. */
import { useEffect, useState } from 'react';

import { COMPUTADORA } from '../../pos/escenas/Escenario';
import Viva from '../../pos/escenas/Viva';
import { useALaVista } from '../producto/useVista';

const VUELTA = ['orden', 'cocina', 'cobrar', 'mesas'];
const MEDIDA = { ancho: COMPUTADORA.ancho, alto: Math.round(COMPUTADORA.ancho / 1.6) };
/* El marco se hace más alto en el teléfono (proyectos.css): 4 a 5. */
const CHICA = { ancho: 390, alto: 488 };
const TELEFONO = '(max-width: 639px)';

export function PosVivo() {
  const [caja, vista] = useALaVista(0.3);
  const [id, setId] = useState(VUELTA[0]);
  const [telefono, setTelefono] = useState(() => matchMedia(TELEFONO).matches);
  useEffect(() => {
    const m = matchMedia(TELEFONO);
    const oye = () => setTelefono(m.matches);
    m.addEventListener('change', oye);
    return () => m.removeEventListener('change', oye);
  }, []);
  return (
    <span ref={caja} className="pos-vivo">
      <Viva id={id} telefono={telefono} medida={telefono ? CHICA : MEDIDA} marco="lleno" enMarcha={vista} inerte alAcabar={() => setId((x) => VUELTA[(VUELTA.indexOf(x) + 1) % VUELTA.length])} />
    </span>
  );
}
