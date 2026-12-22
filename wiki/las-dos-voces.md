---
date: 2026-12-22
type: article
tags: [copy, ux, diseno, voz, landing-motion]
---

# Las dos voces

Osmar miró el hero y dijo que la línea «Osmar Giménez, desarrollador de
software · Desde Paraguay» **olía a hecho con IA**. Tenía razón, y al recorrer
la página entera el problema resultó más grande que esa línea: el sitio tiene
dos voces, y la buena ya estaba escrita.

## La voz que funciona

En la sección de servicios, cada tarjeta encabeza con el problema **dicho por
el cliente**:

> «Mi sistema va lento» · «Hago todo a mano y pierdo tiempo» ·
> «Necesito que mis sistemas hablen entre sí»

Eso es imposible de confundir con IA. Nadie genera eso por descuido: sale de
haber escuchado a un cliente real decirlo. «Sobre mí» tiene la misma voz:
*«sin agencia, sin ejecutivo de cuentas en el medio, sin un equipo que nunca
llegás a conocer»*.

## La voz de plantilla

Mil píxeles más arriba, el h1:

> «Construyo soluciones tecnológicas que **impulsan tu crecimiento**»

Y la sección «¿Por qué elegir mi trabajo?», con dos tarjetas que no decían
nada: **«Soluciones Integrales»** y **«Mente Estratégica»**, con cuerpos como
*«trayectoria comprobada»* y *«soluciones de alto rendimiento que generan
impacto»*.

El propio `CLAUDE.md` del proyecto prohíbe ese registro por nombre: *«sin
muletillas (potencia, lleva al siguiente nivel, solución integral)»*. Estaba
escrito y aun así se coló, porque la regla se aplica al escribir texto nuevo y
nadie vuelve a auditar el que ya está.

## La prueba de las dos pulgadas

La credencial del hero fallaba por una razón distinta de la muletilla, y vale
aislarla porque se repite:

**No agregaba información que no estuviera ya en pantalla.** El nav dice
OSMAR.GIMENEZ. El h1 dice «Construyo…». La credencial decía «Osmar Giménez,
desarrollador de software». Ocupaba ese lugar **porque las plantillas tienen
un lugar ahí**, no porque hubiera algo que decir.

Y «Desde Paraguay» como chip de ubicación convertía en metadato lo que el
`CLAUDE.md` define como **la ventaja competitiva**: ser una persona concreta y
de Paraguay frente al perfil anónimo de marketplace.

La prueba: *si tapo esta línea, ¿el visitante pierde algo?* Si la respuesta es
no, la mejor versión de esa línea es que no esté.

## Corrección: el problema era el elemento, no el texto

Lo anterior es cierto y **no era lo que Osmar estaba señalando**. Cuando dijo
que esa parte olía a IA, yo entendí «el texto es genérico» y le pregunté qué
ángulo quería. Reescribí la línea con sus propias palabras y volvió a decir:

> «es super genérico de páginas generadas con IA»

Y tenía razón. **La pastilla sobre el h1 es el gesto de plantilla, diga lo que
diga adentro.** Ícono + texto + separador + chip de ubicación, justo encima del
titular: eso es la firma de `v0`, de Lovable y de cada plantilla de Framer. El
contenido no la rescata.

Lo que termina de probarlo está en el propio código. El comentario que
acompañaba ese bloque decía:

> *«Una línea, no dos píldoras.»*

O sea que en una sesión anterior yo ya había intentado quitarle el aire de
plantilla **cambiándole la forma**. Y después le cambié **el texto**. Dos
intentos de arreglar el contenido de un espacio cuyo problema era existir.

El arreglo fue borrarlo. El hero arranca por el titular, como hacen las tres
referencias que miramos (harryjatkins, displace.agency, interfere).

Y estaba duplicado: la sección de contacto tenía dos píldoras `rounded-full`
con ícono, y una decía «Mentalidad Resolutiva» —el mismo relleno que ya
habíamos sacado de «¿Por qué elegir mi trabajo?»—. El dato real que tenía la
otra quedó, pero como línea de texto.

## Lo estructural que apareció de paso

Midiendo la página para esto salieron dos cosas que no eran de redacción:

- **4.072 px entre el hero y contacto sin un CTA contextual.** Había botón
  flotante de WhatsApp, pero genérico. Quien leía «Mi sistema va lento» y
  pensaba «ese soy yo» no tenía forma de decir *ese*. Ahora cada tarjeta manda
  su propio mensaje con el problema ya escrito, y de paso dice por analítica
  qué problema trae la gente.
- **Siete servicios del mismo peso**, en la sección más grande (1.902 px).
  Siete opciones iguales no son un menú: son un problema de decisión. La
  primera y la última pasan a doble ancho, usando el orden que el proyecto ya
  tenía, y la grilla cierra exacta en vez de dejar una tarjeta huérfana.

Sacar las dos tarjetas vacías bajó la página 516 px. Eso era relleno.

## Lo que sigue pendiente

El **h1** tiene el mismo problema que tenía la credencial, y encima contradice
la regla 2 del proyecto: vende tecnología («soluciones tecnológicas») en vez
de arrancar por el problema del cliente, justo al revés que las tarjetas de
abajo. No se puede arreglar sin datos de Osmar, por la regla de no inventar.

Ver [[decisiones-pendientes]] y [[coreografia-de-movimiento]].
