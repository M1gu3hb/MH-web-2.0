/** Lo que se lee en la maqueta y en la fachada: el logo de MorphiqPOS o el nombre que alguien escribe. */
import { domicilioLimpio, NEGOCIO_DE_FABRICA, partesDeDomicilio } from '~/data/negocio';

const guardadas = new Map();
const trae = (src) => {
  if (!guardadas.has(src)) {
    const img = new Image();
    img.src = src;
    guardadas.set(src, img.decode().then(() => img, () => null));
  }
  return guardadas.get(src);
};
const letras = () => Promise.all(['300', '500', '600'].map((p) => document.fonts.load(`${p} 40px Geist`)));

export async function rotulosDe(nombre = null) {
  const direccion = domicilioLimpio(NEGOCIO_DE_FABRICA.domicilio);
  const base = { nombre: nombre ?? 'MorphiqPOS', direccion, calle: partesDeDomicilio(NEGOCIO_DE_FABRICA.domicilio).calle, logo: null, tinta: null, soloLogo: false };
  if (nombre !== null) {
    await letras();
    return base;
  }
  const [logo, tinta] = await Promise.all([trae('/mpos/marca/morphiq-full-oscuro-sin-fondo.svg'), trae('/mpos/marca/morphiq-ticket-una-tinta-icon.svg'), letras()]);
  return { ...base, logo, tinta, soloLogo: Boolean(logo) };
}
