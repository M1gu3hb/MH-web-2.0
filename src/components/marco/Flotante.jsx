/**
 * El atajo a WhatsApp: llega cuando ya se bajó de la portada y se quita donde estorba (el cierre, el pie, «arma tu POS»).
 * En teléfono y tableta no tapa lo que se está leyendo: se guarda al bajar y vuelve al subir.
 */
import { useEffect, useState } from 'react';
import { WhatsappIcon } from '@hugeicons/core-free-icons';
import { AnimatePresence, motion as Motion } from 'motion/react';

import { VIVO } from '../../lib/resortes';
import { trackWhatsApp, whatsappUrl } from '../../lib/whatsapp';
import { Icono } from '../piezas/Icono';

export function Flotante() {
  const [aLaVista, setALaVista] = useState(false);
  useEffect(() => {
    let raf = 0;
    let y = window.scrollY;
    let sube = false;
    const medir = () => {
      raf = 0;
      const h = window.innerHeight;
      const va = window.scrollY - y;
      if (Math.abs(va) > 6) {
        sube = va < 0;
        y = window.scrollY;
      }
      const lee = window.innerWidth < 1100 && !sube;
      const estorba = [...document.querySelectorAll('[data-sin-flotante], .pie')].some((n) => {
        const r = n.getBoundingClientRect();
        return r.top < h * 0.96 && r.bottom > h * 0.55;
      });
      setALaVista(window.scrollY > h * 0.75 && !estorba && !lee);
    };
    const pedir = () => (raf ||= requestAnimationFrame(medir));
    pedir();
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
    };
  }, []);
  return (
    <AnimatePresence>
      {aLaVista && (
        <Motion.a
          className="flotante a-flotante"
          data-vidrio=""
          href={whatsappUrl('floating')}
          target="_blank"
          rel="noreferrer"
          aria-label="Escribir por WhatsApp"
          onClick={() => trackWhatsApp('floating')}
          initial={{ opacity: 0, y: 26, scale: 0.86 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.92, transition: { duration: 0.18 } }}
          transition={VIVO}
        >
          <span><b>Hablemos</b></span>
          <Icono i={WhatsappIcon} t={22} />
        </Motion.a>
      )}
    </AnimatePresence>
  );
}
