# Lessons — landing-dev

Registro de errores corregidos y el patrón para no repetirlos. Releer al
inicio de cada sesión de trabajo. Actualizar después de cada corrección
del usuario (regla de Boris Cherny).

Formato por entrada:

## YYYY-MM-DD — Título corto del error
- **Qué pasó:** descripción del error o mal enfoque.
- **Corrección:** qué se hizo en su lugar.
- **Regla derivada:** instrucción concreta para no repetirlo.

---

## 2026-09-12 — Reglas de CSS sueltas le ganan a las utilidades de Tailwind
- **Qué pasó:** `.btn-secondary` declaraba `px-6 py-3` fuera de toda capa. Las
  utilidades del marcado (`px-10 py-5`) viven en `@layer utilities`, y en la
  cascada lo sin-capa le gana a lo que está en una capa. El padding escrito en
  el JSX se ignoraba en silencio. El mismo mecanismo hizo que las bandas
  tintadas quedaran angostas, porque `.section-padding` metía `max-w-7xl` en el
  propio `<section>`.
- **Corrección:** los componentes van dentro de `@layer components`, que en
  Tailwind v4 se evalúa antes que `utilities`. Ahora el marcado manda.
- **Regla derivada:** en este proyecto, toda clase de componente se declara
  dentro de `@layer components`. Si una utilidad escrita en el JSX no tiene
  efecto, sospechar de la cascada de capas antes que de la especificidad.

## 2026-09-12 — Mezclar botón relleno y delineado sin igualar la caja
- **Qué pasó:** al crear `.btn-whatsapp` sin borde, quedó 4px más bajo que
  `.btn-secondary`, que sí tiene `border-2`. El borde cuenta en la altura.
- **Corrección:** los botones rellenos llevan `border-2 border-transparent`.
- **Regla derivada:** si en una familia de botones alguno es delineado, todos
  reservan el mismo ancho de borde, aunque sea transparente.

## 2026-09-12 — Es una página personal, no de una agencia
- **Qué pasó:** se redactó una sección como «Cómo trabajamos» y la descripción
  de Odoo decía «Implementamos Odoo», en plural corporativo.
- **Corrección:** todo pasó a primera persona del singular.
- **Regla derivada:** el sitio habla de una persona. Nunca usar «nosotros» ni
  sugerir un equipo: ser una persona concreta y local es la ventaja frente al
  perfil anónimo de marketplace, no algo que haya que disimular.

## 2026-09-12 — No inventar datos de cliente ni métricas
- **Qué pasó:** al reestructurar hacia formato comercial faltaba el caso de
  Panambí, los precios y el FAQ. Existía la tentación de rellenar con
  placeholders creíbles.
- **Corrección:** se entregó solo lo que no dependía de datos reales y se
  dejaron esas secciones sin crear.
- **Regla derivada:** números de casos, precios y testimonios se piden; no se
  estiman ni se completan con ejemplos. Un número falso en un sitio comercial
  deja mal parado al dueño cuando un prospecto lo repite.

## 2026-09-12 — El panel del navegador congela estilos y da lecturas falsas
- **Qué pasó:** se reportó que el tema claro estaba roto. En realidad el panel
  no estaba pintando: las custom properties se actualizan al instante pero
  `background-color` tiene `transition-colors`, y una transición que no avanza
  devuelve el valor viejo. Las capturas salían negras por lo mismo.
- **Corrección:** se anularon las transiciones con un `<style>` temporal antes
  de medir, y ahí los valores fueron correctos.
- **Regla derivada:** antes de declarar roto un estilo animado o con
  transición, medirlo con las transiciones desactivadas. Una captura negra o un
  valor que no cambia es, casi siempre, el panel y no la página.
- **Ampliación (2026-09-15):** volvió a pasar, y esta vez llevó a reportar como
  bug que `MotionConfig` dejaba el hero en `opacity: 0`. No era cierto: el
  panel no estaba pintando, `requestAnimationFrame` no disparaba nunca y las
  animaciones de `motion` —que corren sobre rAF— jamás avanzaban.
  **Diagnóstico rápido:** contar fotogramas con rAF durante ~600 ms. Si son
  cero, ninguna medición de animación de ese tab sirve. Conviene correrlo
  ANTES de medir cualquier cosa animada, no después de sacar conclusiones.

## 2026-09-15 — Auditar con extensiones del navegador puestas
- **Qué pasó:** el informe de Lighthouse traía Performance 94 y cifras como
  «unused JavaScript: 4.458 KiB» sobre un bundle de 418 kB. El propio informe
  avisaba que había extensiones afectando la corrida.
- **Corrección:** se volvió a auditar contra el build local sin extensiones, y
  el diagnóstico real era distinto: Accesibilidad 79 (no 82) y Best Practices
  100 en vez de 81, porque esos cuatro fallos eran de cabeceras de producción.
- **Regla derivada:** un informe hecho con extensiones sirve para saber QUÉ
  falla, no CUÁNTO. Antes de optimizar contra un número, reproducirlo en
  limpio. Si una cifra no cuadra con lo que se sabe del proyecto, sospechar de
  la medición antes que del código.

## 2026-09-15 — Un icono no es un nombre accesible
- **Qué pasó:** el botón de tema y los enlaces de GitHub y LinkedIn del pie
  llevaban solo un icono, sin texto ni `aria-label`. Para un lector de pantalla
  no tenían nombre. El CTA del nav tenía el mismo problema, pero solo en móvil,
  donde el texto se oculta y queda el icono.
- **Corrección:** `aria-label` en todos, y en el del nav uno fijo que no
  dependa del breakpoint.
- **Regla derivada:** todo control que pueda quedar sin texto visible —siempre
  o en algún breakpoint— lleva `aria-label`. Revisar en particular los que
  esconden el texto con `hidden md:inline`: una auditoría de escritorio no los
  detecta.

## 2026-09-15 — El intercambio de fuente mueve la página
- **Qué pasó:** CLS de 0.13 en producción. La traza señaló las dos fuentes:
  con `display=swap` el navegador dibuja con la de reserva y después la
  reemplaza, y ese reemplazo empuja el titular y el hero entero. En local daba
  0.03 porque no hay latencia y ya están cacheadas.
- **Corrección:** `display=optional`, que no reemplaza nunca. CLS 0.00.
- **Regla derivada:** medir el CLS con latencia real o asumir que el local
  miente. Ante un CLS sin causa visible, sospechar primero de las fuentes web.

## 2026-09-15 — Una CSP estricta rompe dependencias en silencio, y fuerte
- **Qué pasó:** al sumar `@vercel/analytics`, la pagina entera quedo en blanco.
  La libreria asigna una cadena a `script.src`, y `require-trusted-types-for
  'script'` lo bloquea lanzando un `TypeError`. Como el error sube por el
  render de React, no fallaba solo la analitica: no se montaba nada. El build
  y el lint pasaban limpios, asi que sin abrir el navegador se publicaba un
  sitio en blanco.
- **Corrección:** no aflojar la CSP, sino declarar una politica `default` de
  Trusted Types en `src/main.tsx` que solo deja pasar la URL de la analitica, y
  agregar `trusted-types default` a la CSP en `vercel.json` y en
  `vite.config.ts`.
- **Regla derivada:** despues de agregar cualquier dependencia que toque el
  DOM, cargar la pagina y mirar la consola. Con esta CSP, `lint` y `build`
  verdes no dicen nada sobre si el sitio arranca. Sospechar en particular de
  todo lo que inyecte scripts, iframes o estilos.

## 2026-09-15 — Un asset renombrado rompe el build, no solo el asset
- **Qué pasó:** el CV que se descargaba estaba corrupto —tabla de referencias
  cruzadas rota y streams dañados, cero texto extraíble— y Osmar lo reemplazó
  por uno sano. Pero el archivo nuevo vino con guiones bajos
  (`CV_Osmar_Gimenez.pdf`) y `App.tsx` importa el de guiones
  (`CV-Osmar-Gimenez.pdf`), así que el proyecto directamente dejó de compilar:
  `Could not resolve "./CV-Osmar-Gimenez.pdf"`.
- **Corrección:** renombrar el archivo nuevo al nombre con guiones, en vez de
  cambiar el import. Así git lo registra como cambio de contenido en la misma
  ruta y no como borrar+crear, y el nombre con el que se descarga no se toca:
  eso lo fija el atributo `download`, que dice `CV_Osmar_Gimenez.pdf`.
- **Regla derivada:** los assets importados desde el código se reemplazan
  conservando el nombre exacto. Y al validar un PDF no alcanza con que abra:
  el viejo reportaba «1 página» igual, pero con cero caracteres de texto.
  Verificar que extraiga contenido, no solo que tenga cabecera y `%%EOF`.

## 2026-12-21 — `transform: none` y `scaleX(1)` se leen igual
- **Qué pasó:** al verificar el hilo del proceso reporté que estaba quieto,
  leyendo el `transform` con `DOMMatrixReadOnly` y mirando el componente `a`.
  Para `transform: none` eso devuelve la matriz identidad, o sea `a === 1`:
  exactamente lo mismo que una escala real de 1. Las dos situaciones
  —«motion todavía no escribió nada» y «el valor llegó a 1»— son
  indistinguibles por esa vía. El hilo sí estaba roto, pero por otro motivo,
  y mi medición no mostraba el motivo.
- **Corrección:** leer `elemento.style.transform` (lo que motion escribió,
  como cadena) antes de convertirlo a matriz, y tratar `none` como «sin valor»
  en vez de como 1.
- **Regla derivada:** al medir un transform, distinguir siempre «sin escribir»
  de «escrito con el valor neutro». Vale para `transform`, `opacity` heredada
  y cualquier propiedad cuyo valor por defecto coincida con el estado final
  que se está buscando.

## 2026-12-21 — Un resorte persiguiendo saltos instantáneos no es la animación
- **Qué pasó:** medí el hilo del proceso con `scrollTo({behavior: 'instant'})`
  a fracciones del documento y 600 ms de espera. Dio `0 → 0 → 0 → 0,5 → 1`, y
  lo interpreté como que el valor se quedaba clavado y aparecía de golpe. No
  era eso: el `useSpring` venía persiguiendo saltos de cientos de píxeles que
  ninguna persona hace, y no llegaba al reposo entre muestra y muestra.
  Midiendo por el borde de la sección y con 1400 ms de espera, el barrido real
  es limpio: `0,02 → 0,30 → 0,60 → 0,91 → 1,00`.
- **Corrección:** posicionar por la geometría del elemento que se mide, no por
  fracción del documento, y esperar a que el resorte llegue al reposo antes de
  leer.
- **Regla derivada:** un valor pasado por `useSpring` no se mide con saltos
  instantáneos. Se mide en reposo, o no se mide. Y antes de declarar rota una
  animación ligada al scroll, revisar que el `offset` de `useScroll` esté bien
  formado: en este caso el bug real era `['start 85%', 'center 55%']`, que se
  arregló con la forma canónica `['start end', 'center center']`.

## 2026-12-21 — Correcto no es lo mismo que perceptible
- **Qué pasó:** entregué la coreografía de movimiento como terminada, con
  todo verificado: lint, build, CLS 0,00, Lighthouse, cuatro breakpoints,
  movimiento reducido. Osmar la miró y dijo «es lo mismo que está en main».
  Tenía razón. Todo lo que verifiqué era verdad y nada de eso respondía la
  pregunta que importaba, que era si el movimiento **se nota**. Medido
  después: el ñandutí del hero giraba entre 5 y 12 grados por pantalla
  completa, y los recorridos de entrada eran de 8 a 16 px.
- **Corrección:** medir la magnitud del efecto, no solo su existencia. Grados
  por pantalla de scroll, píxeles de recorrido, cuántas pantallas pasan sin
  que se mueva nada.
- **Regla derivada:** cuando el pedido es sobre una sensación («que tenga más
  movimiento», «que se vea más profesional»), la verificación tiene que
  incluir una magnitud comparable contra el estado anterior. «La animación
  existe y no rompe nada» es la mitad del trabajo. Y al elegir entre
  disciplina y efecto en un pedido así, errar del lado del efecto: achicar
  después es barato, y que no se note cuesta una ronda entera.

## 2026-12-21 — `offset` de useScroll para algo que ya está en pantalla
- **Qué pasó:** el ñandutí del hero usaba
  `offset: ['start end', 'end start']`, el rango «desde que entra hasta que
  sale». Pero el hero ya está en pantalla cuando la página carga, así que la
  primera mitad de ese recorrido se consume antes de que nadie scrollee y solo
  queda la otra. De ahí los 10 grados en vez de los 34 configurados.
- **Corrección:** `offset: ['start start', 'end start']` para cualquier
  elemento visible al cargar.
- **Regla derivada:** el `offset` de `useScroll` se elige según dónde está el
  elemento al cargar la página, no por costumbre. Para algo arriba del todo,
  `start end` regala medio rango.

## 2026-12-21 — Un z-index negativo pierde contra el fondo de su propio padre
- **Qué pasó:** monté un ñandutí de fondo en `-z-10` y no se veía. Supuse
  opacidad; era el orden de pintado. El contenedor `.min-h-screen` repetía
  `bg-brand-bg` —que `body` ya tenía— y en el algoritmo de pintado los hijos
  de z-index negativo van **antes** que los fondos de los bloques en flujo.
  Lo importante: `NandutiWeave`, la trama de fondo del proyecto, tiene el
  mismo `-z-10` y estaba tapada por lo mismo. Nunca se vio, tampoco en `main`.
- **Corrección:** sacar el `bg-brand-bg` repetido del contenedor.
- **Regla derivada:** un `-z-10` solo se ve si ningún ancestro en flujo tiene
  fondo opaco. Antes de tocar la opacidad de algo invisible, revisar con
  `elementFromPoint` qué se está pintando encima: distingue «es muy tenue» de
  «está tapado», que se arreglan de forma distinta.

## 2026-12-22 — La regla anti-IA no audita el texto que ya está
- **Qué pasó:** el `CLAUDE.md` del proyecto prohíbe las muletillas de
  consultora por nombre («potencia», «lleva al siguiente nivel», «solución
  integral»), y aun así el sitio tenía un h1 con «impulsan tu crecimiento» y
  dos tarjetas enteras llamadas «Soluciones Integrales» y «Mente Estratégica».
  La regla estaba escrita y se aplicaba solo al texto nuevo: nadie volvió a
  pasarla por lo que ya estaba.
- **Corrección:** al revisar una página por «se ve genérica», extraer TODO el
  texto visible y leerlo junto, en vez de mirar la sección que señalaron.
- **Regla derivada:** cuando un sitio tiene una sección bien escrita y otra
  genérica, el arreglo casi nunca es inventar texto nuevo: es encontrar dónde
  ya está dicho bien y subirlo. **Pero ojo**: eso sirve cuando el problema es
  el texto. Acá no lo era — ver la lección de más abajo sobre el elemento.
  Ver [[las-dos-voces]].

## 2026-12-22 — Un elemento que no agrega información es relleno, aunque sea verdad
- **Qué pasó:** la credencial del hero decía «Osmar Giménez, desarrollador de
  software». Es cierto, está bien escrito y no tiene muletillas. Pero el nav
  ya dice OSMAR.GIMENEZ y el h1 ya dice «Construyo…», así que no agregaba
  nada: ocupaba ese lugar porque las plantillas tienen un lugar ahí. Eso es
  exactamente lo que se percibe como «hecho con IA».
- **Corrección:** la prueba de las dos pulgadas — si tapo este elemento, ¿el
  visitante pierde algo? Si no, la mejor versión es que no esté.
- **Regla derivada:** «es verdad y está bien escrito» no alcanza para que algo
  merezca estar en pantalla. Un dato que ya está dos pulgadas más arriba es
  relleno. Lo mismo con siete tarjetas del mismo peso: si ninguna pesa más,
  no es un menú, es un problema de decisión.

## 2026-12-22 — Cuando dicen «esto se ve genérico», preguntar si el elemento debe existir
- **Qué pasó:** Osmar señaló la credencial del hero. Entendí «el texto es
  genérico», le pregunté qué ángulo quería y reescribí la línea con palabras
  suyas. Volvió a decir que era genérica, aclarando: **«me refiero al elemento
  en sí»**. La pastilla sobre el h1 —ícono, texto, separador, chip de
  ubicación— es la firma de las plantillas generadas, diga lo que diga adentro.
  Peor: el comentario que yo mismo había dejado en ese bloque decía «Una línea,
  no dos píldoras», o sea que una sesión antes ya había intentado arreglarlo
  cambiándole la forma. Dos intentos de arreglar el contenido de un espacio
  cuyo problema era existir.
- **Corrección:** antes de preguntar *qué poner*, probar *sacarlo* y mirar. Son
  treinta segundos y contestan la pregunta de verdad.
- **Regla derivada:** «se ve genérico» puede apuntar al texto o al componente,
  y son arreglos opuestos. Si al reescribir el texto sigue sonando igual, el
  problema era el componente. Patrones que son la firma en sí, independientes
  de su contenido: la pastilla sobre el titular, el par de chips con ícono
  antes del CTA, la grilla de tres tarjetas iguales, el punto que late.
- **Señal de alarma para mí:** cuando convierto una pregunta de «¿esto debería
  estar?» en una de «¿qué escribimos acá?», estoy asumiendo la respuesta sin
  haberla probado. Lo mismo que con el volumen del movimiento: verifiqué todo
  menos lo único que importaba.
