/**
 * LOS OCHO ESTILOS: cada uno es una combinación de ajustes que el punto de venta ya tiene en su panel (site/prefs.ts →
 * Personal): el cristal, los bordes, el fondo, las cifras y dónde va la navegación. Ninguno inventa nada que el sistema no
 * sepa hacer.
 */
export const ESTILOS = {
  /* Como viene de fábrica. */
  morphiq: { forma: 'lateral', ajustes: {} },
  /* Todo transparente: se ve el color a través de cada tarjeta. */
  cristal: { forma: 'abajo', ajustes: { transparencia: 0.8, desenfoque: true, desenfoqueRadio: 14, bordes: 'todas', bordeTecnica: 'biselFino', bordeFuerza: 0.9, cifraPeso: 180, colorCategoria: false } },
  /* Piezas gruesas, con canto de metal y cifras de tambor. */
  relieve: { forma: 'lateral', ajustes: { transparencia: 0.12, bordes: 'todas', bordeTecnica: 'metal', bordeFuerza: 1, bordeGrosor: 3, cifras: 'tambor', cifraPeso: 330, fondoIntensidad: 0.7 } },
  /* Números de báscula y bordes apagados: para leer de lejos. */
  taller: { forma: 'lateral', ajustes: { transparencia: 0.2, bordes: 'no', brillo: false, cifras: 'segmentos', cifraPeso: 260, fondoEstilo: 'grano', fondoSaturacion: 0.8 } },
  /* Cada tarjeta lleva el color de lleno. */
  bloque: { forma: 'abajo', ajustes: { relleno: 'todas', rellenoFuerza: 1, rellenoDireccion: 'diagonal', bordes: 'no', cifras: 'contorno', cifraPeso: 420, fondoIntensidad: 0.5 } },
  /* Matriz de puntos en todas las cifras. */
  terminal: { forma: 'lateral', ajustes: { transparencia: 0.55, bordes: 'todas', bordeTecnica: 'lados', bordeFuerza: 0.7, cifras: 'matriz', colorCategoria: false, fondoEstilo: 'grano', fondoIntensidad: 0.62, fondoSaturacion: 0.8 } },
  /* Casi sin color: papel, tinta y una letra inclinada. */
  papel: { forma: 'abajo', ajustes: { transparencia: 0, bordes: 'no', brillo: false, cifras: 'cursiva', cifraPeso: 300, fondoIntensidad: 0.16, fondoSaturacion: 0.8, colorCategoria: false } },
  /* La sala a oscuras: aurora al fondo y puntos finos. */
  noche: { forma: 'lateral', ajustes: { transparencia: 0.66, bordes: 'todas', bordeTecnica: 'opuestas', bordeFuerza: 1, cifras: 'matrizFina', colorCategoria: false, fondoEstilo: 'aurora', fondoSaturacion: 1.25 } },
};
