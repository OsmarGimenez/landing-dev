---
date: 2026-12-21
type: article
tags: [animacion, motion, scroll, lenis, accesibilidad, rendimiento, landing-motion]
status: vigente
---

# Coreografía de movimiento

Todo el criterio de animación del sitio vive en
`src/components/choreography.ts`. No es una preferencia de orden: si cada
sección elige sus propias duraciones y curvas, el sitio se lee como varios
objetos distintos en vez de uno.

Se aplicó en la rama `landing-motion`. Ver [[las-dos-ramas]].

## Las tres reglas que ordenan todo

### 1. Una sola entrada por contenedor

O entra la sección, o se escalonan sus hijos. Nunca las dos.

Antes, cada sección entraba completa con `sectionVariants` (`opacity: 0,
y: 30`). Agregarle encima un escalonado de hijos parece «más movimiento», pero
lo que produce es que el visitante espere **dos capas** de animación antes de
poder usar la página.

La solución fue vaciar `sectionVariants`: dejó de ser una entrada y pasó a ser
solo un orquestador de tiempos.

```ts
// Antes: la sección aparecía
const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
};

// Ahora: la sección solo reparte
const sectionVariants = grupo(0.11);
```

### 2. El intervalo uniforme está prohibido

Si todos los hijos tienen el mismo retraso, el grupo se mueve como metrónomo.
Un intervalo constante le hace al grupo lo que `linear` le hace a un elemento
solo.

`stagger()` de motion acepta una curva, y eso resuelve el problema sin
cálculos a mano. Con `stagger(0.12, { ease: 'easeOut' })` sobre cuatro hijos:

| Hijo | Retraso | Intervalo |
|---|---|---|
| 1 | 0 ms | — |
| 2 | 182 ms | 182 ms |
| 3 | 329 ms | 147 ms |
| 4 | 435 ms | 107 ms |

Los intervalos se cierran. Eso es lo que separa una ola de una fila.

### 3. El orden lo decide la jerarquía, no el marcado

`stagger()` reparte por orden de DOM, y eso solo sirve cuando el orden visual
coincide con el de importancia. **En el hero no coincide:** la credencial va
primero en el marcado pero es decoración; el titular va después pero es el
protagonista.

Y hay una razón que no es estética: **el titular es el elemento LCP.** Mientras
está en `opacity: 0` no cuenta como pintado, así que darle el paso 1 del
escalonado le suma ~180 ms a la métrica.

Por eso existe `beat(espera, distancia, duracion)`, que le da a cada hijo su
propio tiempo en vez de heredar su posición:

```ts
export const heroEn = (reducido: boolean | null) => ({
  titular:    beat(0, 16, 0.6),                    // protagonista y LCP
  credencial: { /* solo fade, 80 ms */ },          // decoración
  bajada:     beat(reducido ? 0 : 0.15, 10, 0.5),
  acciones:   beat(reducido ? 0 : 0.21, 8, 0.5),
});
```

Los cuatro roles, siguiendo el reparto de Emil Kowalski: **protagonista**
(recorre más y dura más), **acompañante** (menos recorrido), **decoración**
(aparece sin desplazarse) y **estático** (no se anima).

## Lo que está ligado al scroll

Cuatro cosas se mueven con el recorrido, no con un reloj:

- **El ñandutí del hero.** Tres capas giran a distinta velocidad (34, −26 y 48
  grados). Las rotaciones se componen con el `nanduti-spin` de CSS que ya
  tenían los soles internos. Ver [[nanduti-generativo]].
- **Los diagramas de servicio.** Se dibujan solos al entrar en vista, con
  `stroke-dasharray` y un `useInView` de disparo único.
- **El hilo del subrayado del titular.** Se teje con `pathLength` a los 550 ms,
  justo antes de que el h1 cierre a los 600. Arrancarlo al mismo tiempo lo
  convierte en dos movimientos; arrancarlo al final lo convierte en uno solo.
- **El hilo que une los tres pasos del proceso.** Crece con `scaleX` a medida
  que se lee la sección, así que el recorrido de la página es el recorrido del
  proceso.

## Movimiento reducido: colapsar, no acortar

`MotionConfig` con `reducedMotion="user"` **no alcanza**, y conviene saber
exactamente qué deja afuera:

1. **Quita los `transform`, pero deja los retrasos.** Quien pide menos
   movimiento igual se queda mirando aparecer las cosas de a una. Por eso
   `heroEn()` recibe el flag y pone los retrasos en cero, y `grupo()` recibe
   paso `0`.
2. **No toca un `style` atado a un `MotionValue`.** El hilo del proceso seguía
   creciendo con el scroll. Se resuelve cambiando la fuente del valor:

```tsx
const hiloQuieto = useMotionValue(1);
const hiloProceso = movimientoReducido ? hiloQuieto : avanceSuave;
```

La regla del criterio es **colapsar la coreografía, no acortarla**: sin
desplazamiento, sin esperas, todo junto. Los diagramas se entregan ya
dibujados; el hilo del proceso, ya tejido.

## El volumen importa tanto como el criterio

La primera versión de esto era correcta y no se notaba. Osmar la miró y dijo
«es lo mismo que está en main». Tenía razón, y el número lo confirmó: **el
ñandutí del hero giraba entre 5 y 12 grados por pantalla completa de scroll.**

La causa no eran los grados sino el `offset` de `useScroll`:

```ts
// Mal: el hero YA está en pantalla al cargar, así que la primera mitad del
// recorrido se consume antes de que nadie scrollee.
offset: ['start end', 'end start']

// Bien: el rango completo cae dentro de lo que realmente se recorre.
offset: ['start start', 'end start']
```

Con eso, los mismos 155 grados que antes eran 10. **Para un elemento que ya
está visible al cargar, `start end` desperdicia medio rango.**

Los recorridos de entrada también subieron, de 8-16 px a 20-44 px. A 8 px no
se percibe que algo entró: se percibe que ya estaba.

## Movimiento continuo, no solo entradas

El hueco más grande no era el tamaño de los efectos sino **dónde** estaban.
Las entradas pasan una sola vez, y en todo el largo del medio de la página no
se movía nada mientras se baja.

Dos piezas lo cubren:

- **`NandutiFondo`** — dos capas fijas contrarrotando, atadas al scroll de
  todo el documento. Gira 50 grados por pantalla y no se detiene nunca. Solo
  en escritorio (`hidden lg:block`).
- **`Paralaje`** — envoltura reutilizable que mueve su contenido más rápido o
  más lento que la página. Los tres encabezados de sección la usan con
  `distancia={-28}`.

## Scroll suave con Lenis

Es lo que usa displace.agency y la diferencia de sensación más grande respecto
de las referencias. La razón real de que esté no es el scroll en sí: **es que
amplifica todo lo demás.** Un paralaje sobre scroll nativo salta; el mismo
paralaje sobre scroll interpolado respira.

Lenis no reemplaza la barra ni mueve el documento con `transform`: interpola la
posición y la aplica con `scrollTo`, así que sigue emitiendo eventos nativos.
Por eso `useScroll` lo ve sin conectar nada y `position: sticky` sigue andando.

Con movimiento reducido no se monta: interpolar el scroll es justamente el tipo
de efecto que causa mareo.

## El bug que la trama de fondo tenía desde siempre

Al montar el ñandutí de fondo no se veía nada. No era la opacidad: el
contenedor `.min-h-screen` repetía `bg-brand-bg`, que **`body` ya tenía**, y un
hijo de z-index negativo se pinta *antes* que el fondo de un bloque en flujo.

Lo importante es que `NandutiWeave` —la trama de fondo que el proyecto tiene
desde el principio, también en `-z-10`— estaba tapada por lo mismo. **Nunca se
vio, tampoco en `main`.** Se renderizaba en cada carga, invisible.

Sacar el `bg-brand-bg` repetido del contenedor arregla las dos cosas de una.

## El costo

| | `main` | Coreografía | + Lenis | + volumen |
|---|---|---|---|---|
| Bundle | 426,51 kB | 428,78 kB | 455,76 kB | 456,89 kB |
| Gzip | 141,21 kB | 141,34 kB | 148,56 kB | 148,87 kB |
| CLS | 0,00 | 0,00 | 0,00 | 0,00 |

La coreografía entera costó **+2,27 kB**, porque `motion` ya estaba y solo se
animan `transform` y `opacity`. **Lenis costó +27 kB**, que es más de lo que yo
había estimado: el import ya es el mínimo del paquete y no hay camino más
liviano.

Eso deja el sitio en **148,87 kB gzip contra un presupuesto de 150** para una
landing. Entra, pero raspando, y vale tenerlo presente antes de sumar cualquier
otra cosa. Si el peso llegara a pesar más que la sensación, un `lerp` propio en
`rAF` hace el 80% de Lenis en ~1 kB. Ver
[[historia-de-optimizacion-del-bundle]] y [[lighthouse-100]].

## Un cambio que no es de movimiento

El titular pasó de peso 800 a 600. Las tres referencias que se miraron van en
400, 400 y 550: el peso muy alto en un display grande se lee como plantilla; el
peso medio con tracking cerrado se lee como editorial.

## Lo que había mal de antes

`RevealText` animaba palabra por palabra con retraso uniforme. Son las dos
cosas que el criterio prohíbe, juntas: texto que hay que leer mientras se
mueve, y escalonado de metrónomo. En un subtítulo de 25 palabras tardaba
1,25 segundos en terminar de aparecer. Ahora es una sola entrada.
