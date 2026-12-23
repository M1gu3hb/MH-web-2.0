/**
 * LA MANO: quien enseña una pantalla sin que nadie la toque. Mueve un cursor hasta el botón de verdad, lo oprime y el punto
 * de venta contesta como siempre: no hay animaciones aparte, lo que se ve es el sistema trabajando.
 */
const corta = () => new DOMException('se detuvo', 'AbortError');

export function crearMano({ caja, cursor, senal, escala, tactil }) {
  const vivo = () => {
    if (senal.aborted) throw corta();
  };
  const espera = (ms) =>
    new Promise((ok, no) => {
      if (senal.aborted) return no(corta());
      const id = setTimeout(ok, ms);
      senal.addEventListener('abort', () => (clearTimeout(id), no(corta())), { once: true });
      return undefined;
    });
  const seVe = (n) => {
    const r = n.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  /** Por su nombre accesible (o el principio), o por selector con «css:». */
  const busca = (que) => {
    if (que instanceof Element) return que;
    if (que.startsWith('css:')) return [...caja.querySelectorAll(que.slice(4))].find(seVe) ?? null;
    // Primero lo de la pantalla; la barra de abajo o de lado, al final («Cobrar» también es una parada).
    const todos = [...caja.querySelectorAll('button, a, [role="button"], [role="radio"], [role="option"], label')];
    const es = (n) => seVe(n) && !n.disabled && (n.getAttribute('aria-label') || n.innerText || '').replace(/\s+/g, ' ').trim().startsWith(que);
    return todos.find((n) => !n.closest('.a-nav') && es(n)) ?? todos.find(es) ?? null;
  };
  const hasta = async (que, ms = 2400) => {
    const fin = performance.now() + ms;
    for (;;) {
      vivo();
      const n = busca(que);
      if (n) return n;
      if (performance.now() > fin) return null;
      await espera(90);
    }
  };
  const rueda = () => caja.querySelector('.mpos-rueda');
  /** Baja (o sube) la pantalla hasta que el botón quede a la mano. */
  const acerca = async (n) => {
    const r = rueda();
    if (!r?.contains(n)) return;
    const k = escala();
    const a = n.getBoundingClientRect();
    const b = r.getBoundingClientRect();
    const [arriba, abajo] = [(a.top - b.top) / k, (a.bottom - b.top) / k];
    const alto = b.height / k;
    if (arriba > 70 && abajo < alto - 90) return;
    r.scrollTo({ top: r.scrollTop + arriba - alto * 0.42, behavior: 'smooth' });
    await espera(560);
  };
  const donde = (n, fx = 0.5, fy = 0.5) => {
    const k = escala();
    const a = n.getBoundingClientRect();
    const b = caja.getBoundingClientRect();
    return [(a.left - b.left + a.width * fx) / k, (a.top - b.top + a.height * fy) / k];
  };
  const mueve = async (n, { fx, fy, ms = 720 } = {}) => {
    const [x, y] = donde(n, fx, fy);
    cursor.style.setProperty('--ms', `${ms}ms`);
    cursor.style.translate = `${x}px ${y}px`;
    cursor.dataset.visto = '';
    await espera(ms);
  };
  const mano = {
    espera,
    busca,
    hasta,
    async ve(que, o) {
      const n = await hasta(que);
      if (!n) return null;
      await acerca(n);
      await mueve(n, o);
      return n;
    },
    async toca(que, { luego = 420, ...o } = {}) {
      const n = await mano.ve(que, o);
      if (!n) return null;
      cursor.dataset.oprime = '';
      n.dataset.mano = '';
      await espera(130);
      vivo();
      n.click();
      delete cursor.dataset.oprime;
      delete n.dataset.mano;
      await espera(luego);
      return n;
    },
    async teclea(cifras, paso = 190) {
      for (const c of String(cifras)) await mano.toca(`css:[data-tecla="${c}"]`, { ms: tactil ? 170 : 210, luego: paso - 100 });
    },
    async rueda(top, ms = 900) {
      rueda()?.scrollTo({ top, behavior: 'smooth' });
      await espera(ms);
    },
    esconde() {
      delete cursor.dataset.visto;
    },
  };
  return mano;
}
