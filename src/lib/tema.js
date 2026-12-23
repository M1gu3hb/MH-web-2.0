/**
 * De día y de noche. El tema vive en <html data-theme>, igual que en el punto de venta; se decide antes de pintar (index.html)
 * y se recuerda en este navegador. De día por omisión, aunque el aparato esté en oscuro: así lo pidió la marca.
 */
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

import { releer } from '~/site/prefs';

const CLAVE = 'morphiq-tema';
const BARRA = { light: '#f6f7f1', dark: '#15110e' };
const oyentes = new Set();

export const tema = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

export function useTema() {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    tema,
    () => 'light'
  );
}

function poner(t) {
  const d = document.documentElement;
  d.setAttribute('data-theme', t);
  d.style.colorScheme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BARRA[t]);
  try {
    localStorage.setItem(CLAVE, t);
  } catch {
    /* Sin almacenamiento, el tema dura lo que dure la página. */
  }
  releer();
  oyentes.forEach((f) => f());
}

const sinMovimiento = () => document.documentElement.getAttribute('data-movimiento') === 'calma';

/** Cambia el tema; la noche (o el día) se abre desde donde se tocó. */
export function ponerTema(t, desde) {
  if (t === tema()) return;
  if (!document.startViewTransition || sinMovimiento() || !desde) return poner(t);
  const r = desde.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const lejos = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const d = document.documentElement;
  d.style.setProperty('--tema-x', `${x}px`);
  d.style.setProperty('--tema-y', `${y}px`);
  d.style.setProperty('--tema-r', `${Math.ceil(lejos)}px`);
  d.setAttribute('data-tema-cambia', '');
  const v = document.startViewTransition(() => flushSync(() => poner(t)));
  v.finished.finally(() => d.removeAttribute('data-tema-cambia'));
}

export const alternarTema = (desde) => ponerTema(tema() === 'dark' ? 'light' : 'dark', desde);
