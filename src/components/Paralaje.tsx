import {useRef, type ReactNode} from 'react';
import {motion, useReducedMotion, useScroll, useTransform} from 'motion/react';

type Props = {
  children: ReactNode;
  /** Píxeles que recorre de más (positivo) o de menos (negativo) que la página. */
  distancia?: number;
  className?: string;
};

/**
 * Paralaje ligado al scroll.
 *
 * Las entradas pasan una sola vez; esto no para. Es lo que hace que la página
 * se sienta viva mientras se baja en vez de solo en los puntos donde algo
 * aparece.
 *
 * `distancia` negativa = se queda atrás, como si estuviera más lejos.
 * Positiva = se adelanta. Dos elementos de la misma sección con signos
 * distintos es lo que produce la sensación de profundidad.
 */
export const Paralaje = ({children, distancia = -40, className = ''}: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const movimientoReducido = useReducedMotion();

  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const desplazamiento = useTransform(scrollYProgress, [0, 1], [-distancia, distancia]);
  const quieto = useTransform(scrollYProgress, () => 0);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{y: movimientoReducido ? quieto : desplazamiento}}
    >
      {children}
    </motion.div>
  );
};
