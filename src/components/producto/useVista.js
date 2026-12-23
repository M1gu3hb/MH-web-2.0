import { useEffect, useRef, useState } from 'react';

/** Está a la vista (para que sólo trabaje lo que alguien ve). */
export function useALaVista(umbral = 0.35) {
  const ref = useRef(null);
  const [si, setSi] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSi(e.isIntersecting), { threshold: umbral });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [umbral]);
  return [ref, si];
}
/** Ya está cerca: es hora de traerlo. No regresa. */
export function useCerca(margen = '80% 0px') {
  const ref = useRef(null);
  const [cerca, setCerca] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setCerca(true), io.disconnect()), { rootMargin: margen });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margen]);
  return [ref, cerca];
}
