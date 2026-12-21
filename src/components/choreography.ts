import { stagger, type Variants } from 'motion/react';

/**
 * Coreografía del sitio.
 *
 * Las duraciones y curvas viven acá y en ningún otro lado: si cada sección
 * elige las suyas, el sitio se lee como varios objetos distintos en vez de uno.
 *
 * Presupuesto: este es un sitio de marketing que se ve una vez por visita, no
 * una interfaz de uso diario, así que los pasos van de 100 a 150 ms sobre
 * entradas de 500 a 600 ms. En una UI de producto eso sería lentísimo; acá el
 * movimiento es parte del mensaje.
 *
 * Regla que gobierna todo esto: **una sola entrada por contenedor**. O entra la
 * sección, o se escalonan sus hijos. Las dos cosas obligan al visitante a
 * esperar dos capas de animación antes de poder usar la página.
 */

/** La curva de todo el sitio: ease-out marcado. */
export const EASE = [0.2, 0.7, 0.2, 1] as const;

/**
 * Contenedor que escalona a sus hijos.
 *
 * El escalonado lleva su propia curva, así que los retrasos se van acortando
 * en vez de ser todos iguales. Un intervalo constante se lee como metrónomo;
 * uno que se comprime se lee como ola.
 */
export const grupo = (paso = 0.1, espera = 0): Variants => ({
  oculto: {},
  visible: {
    transition: {
      delayChildren: stagger(paso, {startDelay: espera, ease: 'easeOut'}),
    },
  },
});

/**
 * Hijo de un grupo escalonado.
 *
 * `distancia` es lo que distingue jerarquía: el protagonista recorre más
 * camino que el acompañante, y la decoración no se mueve, solo aparece.
 */
export const hijo = (distancia = 12, duracion = 0.55): Variants => ({
  oculto: {opacity: 0, y: distancia},
  visible: {opacity: 1, y: 0, transition: {duration: duracion, ease: EASE}},
});

/**
 * Hijo con su propio tiempo de entrada, en vez de heredar la posición que le
 * toca en el DOM.
 *
 * `grupo` reparte los retrasos por orden de marcado, y eso solo sirve cuando
 * el orden visual coincide con el de importancia. En el hero no coincide: la
 * credencial va arriba en el marcado pero es decoración, y el titular va
 * debajo pero es el protagonista —y además es el elemento LCP, así que
 * retrasarlo castiga la métrica—. Con `beat` el orden lo decide la jerarquía.
 */
export const beat = (
  espera: number,
  distancia = 12,
  duracion = 0.55,
): Variants => ({
  oculto: {opacity: 0, y: distancia},
  visible: {
    opacity: 1,
    y: 0,
    transition: {duration: duracion, delay: espera, ease: EASE},
  },
});

/** Decoración: aparece sin desplazarse. */
export const decoracion: Variants = {
  oculto: {opacity: 0},
  visible: {opacity: 1, transition: {duration: 0.4, ease: EASE}},
};

/**
 * Los cuatro tiempos del hero, en orden de importancia y no de marcado.
 *
 * Los intervalos se comprimen (80, 70, 60 ms) para que se lea como ola y no
 * como metrónomo. El titular arranca en 0: es el protagonista y es el LCP.
 *
 * `reducido` colapsa la coreografía en vez de acortarla, que es la diferencia
 * que importa: `MotionConfig reducedMotion="user"` quita los `transform`, pero
 * **deja los retrasos**. Sin esto, quien pide menos movimiento igual se queda
 * mirando aparecer las cosas de a una.
 */
export const heroEn = (reducido: boolean | null) => ({
  titular: beat(0, 16, 0.6),
  credencial: {
    oculto: {opacity: 0},
    visible: {
      opacity: 1,
      transition: {duration: 0.4, delay: reducido ? 0 : 0.08, ease: EASE},
    },
  } satisfies Variants,
  bajada: beat(reducido ? 0 : 0.15, 10, 0.5),
  acciones: beat(reducido ? 0 : 0.21, 8, 0.5),
});

/** Contenedor que solo agrupa: cada hijo del hero trae su propio tiempo. */
export const sinReparto: Variants = {oculto: {}, visible: {}};

/** Protagonista: recorre más y dura un poco más. */
export const protagonista = hijo(16, 0.6);

/** Acompañante: menos recorrido. */
export const acompanante = hijo(10, 0.5);

/**
 * El viewport compartido de los reveals.
 *
 * `once` porque una sección que vuelve a animarse cada vez que se pasa por
 * encima cansa; el margen negativo dispara un poco antes de que el borde
 * entre, para que la animación no arranque recién cuando ya se está mirando.
 */
export const AL_ENTRAR = {once: true, margin: '-80px'} as const;
