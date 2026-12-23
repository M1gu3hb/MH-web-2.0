# MH Web 2.0

Sitio insignia de **Morphiq** (Astral Morphiq Systems): una experiencia editorial
y táctil para presentar desarrollo web, punto de venta, CRM, automatizaciones y
software a la medida para negocios.

En producción: [www.morphiq.com.mx](https://www.morphiq.com.mx/)

## Cómo es

- El mismo diseño que MorphiqPOS: malla de color viva, cristal, cifras enormes y delgadas y objetos en 3D.
- De día por omisión, con botón de noche.
- El punto de venta que se ve es el de verdad, hecho con su propio código (`src/pos/`).
- El texto se pinta primero; el 3D llega después y tiene imagen de respaldo.
- Con «reducir movimiento» todo se entiende igual.
- Contacto por WhatsApp y por correo.

## Stack

- React 19 + Vite 6 + React Router 7
- Motion y three.js
- Hugeicons, Geist y Geist Mono (servidas desde el propio sitio)
- CSS propio. Lo del punto de venta se genera con `scripts/pos-css.mjs`

## Desarrollo

```bash
npm install
npm run dev
npm run lint
npm run build
```

`npm run build` compila con Vite y después ejecuta `scripts/sitemap.mjs`, que
sella el `<lastmod>` del sitemap con la fecha del último commit. Si no hay git a
mano usa la fecha del build, y nunca corta el despliegue.

## Despliegue

Vercel publica lo que haya en `main`. Un push a esa rama es un despliegue.

## SEO e indexación

Lo que está montado y conviene no romper sin querer:

| Pieza | Dónde | Nota |
| --- | --- | --- |
| `robots.txt` | `public/robots.txt` | Abre todo y declara el sitemap |
| `sitemap.xml` | `public/sitemap.xml` | El `lastmod` lo sella el build |
| `meta robots` + canonical | `index.html` | `index, follow` y canonical autorreferente |
| JSON-LD | `index.html` | Un solo `@graph`: Organization, Person, WebSite, WebPage, 5 Service, OfferCatalog y FAQPage |
| Nombres | `index.html` | `name` es Morphiq; `alternateName`, Astral Morphiq Systems. Igual en Organization, WebSite y `og:site_name` |
| Favicon | `public/favicon*` | Cuadrados 1:1 sacados del símbolo del hero. Google descarta el favicon que no lo es |
| Imagen social | `public/og-morphiq-v2.jpg` | 1200×630 |
| `<noscript>` | `index.html` | Red de seguridad para rastreadores que no ejecutan JavaScript |
| `noindex` en `*.vercel.app` | `vercel.json` | Evita que la copia de Vercel compita con el dominio real |

## Documentación

Empieza por [docs/REDISENO-MORPHIQPOS.md](./docs/REDISENO-MORPHIQPOS.md). El resto está en el [índice](./docs/INDEX.md).

## Contacto

Astral Morphiq Systems  
contacto@morphiq.com.mx  
WhatsApp: 55 2311 8153  
Ciudad de México
