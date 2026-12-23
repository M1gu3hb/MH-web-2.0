/** Qué hace la mano en cada pantalla. Son los pasos de una persona del restaurante, en el orden en que pasan. */
export const GUIONES = {
  async mesas(m) {
    await m.espera(1700);
    await m.toca('Mesa 14', { luego: 2600 });
    await m.toca('Atender', { luego: 1500 });
    await m.toca('Cerrar', { luego: 1800 });
  },
  async orden(m) {
    await m.espera(900);
    await m.toca('Agregar Guacamole', { luego: 700 });
    await m.toca('Postres', { luego: 800 });
    await m.toca('css:.mpos-rueda [aria-label^="Agregar"]', { luego: 800 });
    await m.toca('Enviar a cocina', { luego: 5200 });
  },
  async cocina(m) {
    await m.espera(1000);
    await m.toca('1 Arrachera', { luego: 800 });
    await m.toca('Sale', { luego: 2600 });
  },
  async cobrar(m) {
    await m.espera(1000);
    await m.toca('$4,000', { luego: 900 });
    await m.toca('Cobrar', { luego: 3600 });
    await m.toca('Imprimir ticket', { luego: 9000 });
  },
  async corte(m) {
    await m.espera(1000);
    await m.teclea('11414.5');
    await m.espera(1600);
  },
  async dashboard(m) {
    await m.espera(1200);
    await m.rueda(420, 1600);
  },
};
