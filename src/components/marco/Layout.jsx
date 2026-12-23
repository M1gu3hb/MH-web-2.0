/**
 * El marco de todas las páginas: el fondo vivo detrás, el menú flotando y el pie. Al cambiar de página el contenido llega
 * desde el desenfoque, como una pantalla del punto de venta.
 */
import { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

import { AvisoContacto } from './AvisoContacto';
import { Flotante } from './Flotante';
import { Navegacion } from './Navegacion';
import { Pie } from './Pie';

const FondoVivo = lazy(() => import('./FondoVivo'));

/** El fondo se pide cuando el texto ya está pintado: en un teléfono barato, primero se lee. */
function useDespues() {
  const [ya, setYa] = useState(false);
  useEffect(() => {
    const pedir = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
    const parar = window.cancelIdleCallback ?? clearTimeout;
    const id = pedir(() => setYa(true), { timeout: 1200 });
    return () => parar(id);
  }, []);
  return ya;
}

export function Layout() {
  const { pathname } = useLocation();
  const conFondo = useDespues();

  /* Cada página es un documento nuevo: el foco vuelve al principio. */
  useEffect(() => {
    document.getElementById('contenido')?.focus?.({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      {conFondo && (
        <Suspense fallback={null}>
          <FondoVivo />
        </Suspense>
      )}
      <Navegacion />
      <main id="contenido" tabIndex={-1} key={pathname}>
        <Outlet />
      </main>
      <Pie />
      <Flotante />
      <AvisoContacto />
      {/* Al entrar desde fuera todas las páginas comparten la clave «default»: sin esto, una abre a la altura de la anterior. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
      <Analytics />
      <SpeedInsights />
    </>
  );
}
