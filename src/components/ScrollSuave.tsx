import {useEffect} from 'react';
import Lenis from 'lenis';
import {useReducedMotion} from 'motion/react';

/**
 * Scroll suave.
 *
 * Es la diferencia de sensación más grande entre este sitio y las referencias
 * que miramos: displace.agency usa esto y por eso cada movimiento ligado al
 * scroll se lee deliberado en vez de seco. Además amplifica todo lo demás, que
 * es la razón real de que esté acá: un parallax sobre scroll nativo salta, el
 * mismo parallax sobre scroll interpolado respira.
 *
 * Lenis no reemplaza la barra de scroll ni mueve el documento con `transform`:
 * interpola la posición y la aplica con `scrollTo`, así que sigue emitiendo
 * eventos de scroll nativos. Por eso `useScroll` de motion lo ve sin que haya
 * que conectar nada, y `position: sticky` sigue funcionando.
 */
export const ScrollSuave = () => {
  const movimientoReducido = useReducedMotion();

  useEffect(() => {
    /* Quien pide menos movimiento no quiere que le interpolen el scroll: es
       justamente el tipo de efecto que causa mareo. Scroll nativo y listo. */
    if (movimientoReducido) return;

    const lenis = new Lenis({
      duration: 1.05,
      /* Exponencial de salida: arranca rápido y frena largo. Una curva más
         suave acá se siente como arrastre, no como inercia. */
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.6,
    });

    let cuadro = 0;
    const avanzar = (tiempo: number) => {
      lenis.raf(tiempo);
      cuadro = requestAnimationFrame(avanzar);
    };
    cuadro = requestAnimationFrame(avanzar);

    /* Los enlaces internos tienen que seguir funcionando. Sin esto el salto
       del navegador y la interpolación de Lenis pelean, y el recorrido queda a
       mitad de camino. */
    const alHacerClic = (evento: MouseEvent) => {
      if (evento.defaultPrevented || evento.button !== 0) return;
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;

      const enlace = (evento.target as Element | null)?.closest?.('a[href^="#"]');
      if (!(enlace instanceof HTMLAnchorElement)) return;

      const id = enlace.getAttribute('href');
      if (!id || id === '#') return;

      const destino = document.querySelector(id);
      if (!destino) return;

      evento.preventDefault();
      lenis.scrollTo(destino as HTMLElement, {duration: 1.2});
      /* La URL se actualiza igual, así que el enlace se puede compartir y el
         botón de atrás sigue teniendo sentido. */
      history.pushState(null, '', id);
    };

    document.addEventListener('click', alHacerClic);

    return () => {
      cancelAnimationFrame(cuadro);
      document.removeEventListener('click', alHacerClic);
      lenis.destroy();
    };
  }, [movimientoReducido]);

  return null;
};
