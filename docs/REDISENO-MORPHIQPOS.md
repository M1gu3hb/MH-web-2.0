# El rediseño: la página con la cara de MorphiqPOS

Diciembre de 2026 · rama `rediseno-morphiqpos` · punto de venta tomado del commit `e5c7bd6` de `MorphiqPOS-master` (sólo lectura).

La información no cambió: textos, precios, planes, preguntas, proyectos, contacto y direcciones son los de antes. Cambió todo lo demás.

![Arriba, tres pantallas del punto de venta. Abajo, tres páginas del sitio.](./rediseno/misma-casa.jpg)

## 1. El punto de venta, que es la referencia

![Mesas, orden, cocina, cobrar y el día, en teléfono.](./rediseno/pos-telefono.jpg)

| Qué | Cómo es | Dónde vive |
| --- | --- | --- |
| Color | Seis paletas (Lima, Eléctrico, Cielo, Brasa, Uva, Humo). Cada una son cinco manchas y un papel, con una esquina casi blanca donde va el título | `tokens.ts` → `PALETAS` |
| Fondo | Un lienzo WebGL de baja resolución que fluye; se funde de una paleta a otra y contesta a lo que se toca. Si el aparato va lento, se queda quieto en CSS | `fondo/fondo.tsx`, `fondo/malla.ts` |
| Tarjetas | Cristal lechoso, filo claro y sombra larga del color de la paleta. Sin desenfoque detrás: era lo más caro (17 cuadros por segundo contra 55, `NOTAS.md` §3) | `superficies-base.ts` |
| Cifras | Peso 250, enormes, con el signo y los centavos al 42 % | `ui/cifra.tsx` |
| Movimiento | Cuatro resortes: suave 170/19, vivo 380/24, firme 300/34, flotar 90/14. Primero se mueve el objeto y luego cambia el número | `tokens.ts` → `RESORTES` |
| Noche | Carbón cálido y naranja | `PALETAS[…].dark` |

El kit de cristal líquido no ve degradados hechos en CSS. En el punto de venta se resolvió pintando el fondo en un `<canvas>` (`NOTAS.md` §3). En la página el cristal va en CSS y no se enciende el motor del kit: son muchas piezas a la vez y tiene que abrir en teléfonos sencillos.

## 2. La página de antes

32 páginas, negro azulado, Syne, Exo 2 y Manrope. El sistema viejo salía en estos lugares:

| Dónde | Archivo de antes | Ahora |
| --- | --- | --- |
| Inicio, sección MorphiqPOS | `pos/SeccionPosInicio.jsx`, `Carrete.jsx` | `inicio/PosInicio.jsx`: el sistema de verdad, a todo lo ancho |
| Inicio y `/servicios`, tarjetas de servicio | `escenas/escenas.jsx` | Un objeto 3D por servicio |
| Portada de `/morphiqpos` | `TerminalAscii.jsx`, `MarcaPos.jsx`, `terminal-v1.glb` | La maqueta 3D del negocio, tocable |
| Un día completo | `DiaEnPantalla.jsx`, `pantallas.jsx` | `producto/Dia.jsx` con Mesas, Orden, Cocina, Cobrar, Corte y Día reales |
| Los cinco giros | `Giros.jsx`, `pantallas-giros.jsx` | `producto/Giros.jsx` + `pos/escenas/giros/` |
| Los ocho módulos | `Modulos.jsx` | `producto/Modulos.jsx` |
| Conexión con el sitio | `Conexion.jsx` | `producto/Conexion.jsx` |
| Arma tu POS | `Personaliza.jsx`, `CajaViva.jsx` | `producto/Arma.jsx` + `pos/escenas/CajaPropia.jsx` |
| Caja, tableta y teléfono | tarjetas con íconos | `producto/Aparatos.jsx`: tres aparatos que comparten la misma venta |
| `/servicios/sistemas`, `/soluciones/restaurantes`, `/servicios/facturacion-automatica` | `mockups/maquetas/` | `components/servicios/` |
| Proyecto MorphiqPOS: tarjeta, ficha y «Proyectos parecidos» | `proyectos/producto.jsx` | `proyectos/pos.jsx` |
| Imágenes | `public/pos/`, `public/servicios/`, `casos/morphiqpos.webp`, `og-morphiq.jpg` | Hechas de nuevo, con nombre nuevo |

El texto visible de cada página se guardó antes de empezar y se comparó al final (sección 6).

## 3. Afuera

De todo esto se tomó estructura, no aspecto.

| Referencia | Qué hace bien | Qué se tomó |
| --- | --- | --- |
| [@rondesignlab](https://dribbble.com/rondesignlab) | Un objeto o un aparato por imagen, cifras delgadas y grandes, mucho aire | Una sola pieza protagonista por pantalla |
| [Clerk](https://clerk.com) | Enseña su formulario de verdad en la portada, con el cursor usándolo | La mano que usa el sistema hasta que alguien lo toma |
| [Stream](https://getstream.io) | La demostración se puede usar y al lado dice qué probar | Las pistas debajo de cada demostración |
| [GitBook](https://www.gitbook.com) | El producto entero, grande y sin marco de adorno | El sistema a todo lo ancho en el inicio |
| [Chroma](https://www.trychroma.com) | Dos pantallas lado a lado: lo que se hace en una se ve en la otra | Menú con QR → cocina, y los tres aparatos |
| [Supademo](https://supademo.com) | Pestañas que cambian la demostración sin mover la página | Los cinco giros |
| [Checkout.com](https://www.checkout.com) | Poco texto y una acción principal | Un solo botón negro por pantalla |
| [BigCommerce](https://www.bigcommerce.com) | Saca del marco la pieza que quiere explicar | «Arma tu POS»: lo que se cambia se adelanta |

Se vieron en computadora. Documentación consultada: [React 19](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [Motion](https://motion.dev/docs/react-transitions), [liquid-glass](https://github.com/bilalgursen/liquid-glass) (MIT).

## 4. La dirección

**Regla general.** Cada sección pone su paleta y el fondo se funde al bajar. Un botón negro por pantalla. Ninguna sección repite la composición de la anterior.

| Página | Qué cambia y por qué |
| --- | --- |
| Inicio | El símbolo en metal, en 3D y con luz de estudio: sigue siendo el protagonista. Luego el sistema vivo, seis servicios en renglones (no en cuadrícula), proyectos de tamaños distintos y precios como cifras |
| `/morphiqpos` | Abre con el local en miniatura, porque en tres segundos dice «negocio». El día avanza con la hora en grande. Cada giro trae su propia pantalla |
| Arma tu POS | Computadora: controles a la izquierda y la obra a la derecha. Teléfono: todo en una pantalla, para ver a la vez lo que se cambia y el resultado |
| Servicios | Una hoja de color por servicio con su objeto. En cada ficha, la demostración está en la portada |
| Precios | La portada ya trae los precios. Los planes se leen completos, sin nada escondido |
| Proyectos | El marco es de la casa; la pantalla de adentro conserva los colores de cada cliente |
| Contacto, Sobre Morphiq y 404 | El mismo material. El teléfono es una cifra más |

**React 19 en vez de adaptar las piezas a 18.** El punto de venta usa React 19 y su kit de cristal lo pide. La página no usaba nada de lo que React 19 quitó. Así las piezas llegan tal cual y se actualizan con un comando, en lugar de mantener dos versiones.

## 5. Cómo está hecho

| Carpeta | Qué es |
| --- | --- |
| `src/pos/real/`, `src/pos/vidrio/` | Copia del punto de venta. **No se edita a mano**: la trae `scripts/traer-pos.mjs` |
| `src/pos/web/` | Lo que la página cambia. Gana sobre `real/` (lo resuelve `vite.pos.js`) |
| `src/pos/escenas/` | El escenario: una pantalla a su tamaño real, escalada, que se mide a sí misma. En un teléfono sale el diseño de teléfono |
| `src/components/piezas/`, `marco/` | Botones, títulos, precios, planes; menú, pie y fondo |
| `src/estilos/` | `tokens.css` y `piezas.css` se generan; lo demás es del sitio |

Para traer una versión nueva del punto de venta:

```bash
node scripts/traer-pos.mjs <carpeta de MorphiqPOS-master>
node scripts/pos-css.mjs
```

Si un cambio de la lista `PARCHES` ya no encaja, el script lo avisa.

- **Personas y negocios:** los nombres del ejemplo se cambian al traerlo. Tepalcate, Café Origen y Filo son inventados.
- **Objetos 3D:** `src/components/objetos/catalogo.js`. `foto.html` y `scripts/objetos.mjs` les toman la foto de respaldo, de día y de noche.
- **Imágenes de marca:** `scripts/imagenes-marca.mjs`. Se guardan un año en el navegador: si una cambia, se le sube el número.
- **Las cuatro pantallas de los otros giros** (cafetería, tienda, ferretería y estética) se construyeron desde la descripción: el zip con su código no llegó.
- `public/mh-logo.png` y `mh-logo-sm.png` no se usan en el sitio. Se dejaron por si están en una firma de correo.

Licencias que se conservan: Geist (OFL), Hugeicons gratis (MIT), liquid-glass (MIT, `src/pos/vidrio/components/liquid-glass/LICENSE`), Motion, three.js y NumberFlow (MIT).

## 6. Lo que se comprobó

@@PRUEBAS@@

## 7. Textos que ya no coinciden con el punto de venta

No se tocaron. Hay que decidir qué hacer con cada uno.

@@TEXTOS@@
