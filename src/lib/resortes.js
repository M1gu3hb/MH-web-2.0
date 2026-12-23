/** Los resortes del punto de venta (tokens.ts → RESORTES), en la forma que pide Motion. */
import { RESORTES } from '~/tokens';

const de = ({ rigidez, amortiguacion, masa }) => ({ type: 'spring', stiffness: rigidez, damping: amortiguacion, mass: masa });
export const SUAVE = de(RESORTES.suave);
export const VIVO = de(RESORTES.vivo);
export const FIRME = de(RESORTES.firme);
export const FLOTAR = de(RESORTES.flotar);
