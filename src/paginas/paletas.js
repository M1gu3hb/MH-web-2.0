/** El azul de cada servicio: el de su hoja en /servicios y el de su página. Todos salen de src/lib/casa.js. */
export const PALETA_DE = { web: 'casa-cobalto', sistemas: 'casa-azul', crm: 'casa-zafiro', software: 'casa-acero', restaurantes: 'casa-cian', facturacion: 'casa-hielo' };

/**
 * El color con que abre cada página. Va en su HTML (scripts/paginas-html.mjs) para que el fondo sea el suyo antes de que
 * llegue React. La casa es azul; MorphiqPOS, el producto, conserva los colores del punto de venta.
 */
export const PALETA_PORTADA = { Inicio: 'casa-azul', MorphiqPos: 'lima', Servicios: 'casa-cian', Precios: 'casa-azul', Proyectos: 'casa-zafiro', Sobre: 'casa-azul', Contacto: 'casa-cobalto', NoEncontrada: 'casa-acero' };
