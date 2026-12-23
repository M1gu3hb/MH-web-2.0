# MorphiqPOS en el sitio

La página del producto, **`/morphiqpos`**, y todo lugar donde el punto de venta aparece. El diseño y sus razones están en [REDISENO-MORPHIQPOS.md](./REDISENO-MORPHIQPOS.md).

| Pieza | Dónde |
| --- | --- |
| La página | `src/paginas/MorphiqPos.jsx`; lo que va debajo de «Un día completo» llega aparte en `src/components/producto/Resto.jsx` |
| Todos los textos | `src/content/morphiqpos.js`. Los usan la página, la sección del inicio y el HTML del build |
| Una pantalla del sistema, viva | `src/pos/escenas/Viva.jsx` (`id`: mesas, orden, cocina, cobrar, corte o dashboard) |
| Lo que hace la mano en cada pantalla | `src/pos/escenas/guiones.js` |
| Los otros cuatro giros | `src/pos/escenas/giros/` |
| La maqueta y la fachada en 3D | `src/components/producto/Maqueta.jsx` y `Fachada.jsx`, sobre `src/pos/real/maqueta/` |

## Arma tu POS

`src/components/producto/Arma.jsx`

- **Nombre.** Hasta 28 letras. Sólo vive en la memoria de la página: no se guarda ni se manda.
- **Color.** Cada nombre es una paleta (`colorLibre.js` → `DE_FABRICA`). El color libre arma la suya y corrige la luz para que siempre se lea.
- **Estilo.** Ocho combinaciones de ajustes que existen en el panel del punto de venta (`estilos.js`). Para cambiar una, se cambian sus ajustes, no su CSS.
- **Día o noche.** Es el tema del sitio.
- **La venta.** `useVenta` en `CajaPropia.jsx`. Vive fuera de la pantalla: cambiar nombre, color o estilo no la borra.

## Reglas

- Se habla como equipo. Ni nombres propios ni primera persona del singular.
- Ningún cliente ni persona real en las pantallas. Tepalcate, Café Origen y Filo son inventados.
- Los únicos números son los que se pueden contar en el producto.
- La pantalla no toma el control de la página: no desplaza, no roba el foco y se detiene cuando no se ve.
