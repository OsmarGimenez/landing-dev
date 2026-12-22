---
date: 2026-09-12
type: article
tags: [git, ramas, landing-cv, main, landing-motion, historia]
status: vigente
---

# Las ramas del sitio

Este repo mantiene dos versiones vivas del sitio. No son «vieja y nueva» en el
sentido de que una esté para borrar: son dos piezas con propósitos distintos.

Desde 2026-12-21 hay además una tercera rama, `landing-motion`, que no es una
versión distinta del sitio sino una propuesta sobre `main`. Está al final.

## `landing-cv` — la versión currículum

- **Commit:** `f75e9c9`
- **Congelada.** No recibe cambios; existe como respaldo de lo que había antes
  del giro comercial.

Habla de Osmar: stack, años, certificaciones. El visitante lo *evalúa*.

Seis secciones: hero → servicios → por qué elegirme → **descargar CV** → tech
stack → contacto. La sección de descarga del CV ocupaba una pantalla entera y
era el bloque más grande de la página.

Detalles que la distinguen:

- **Arranca en inglés** (`useState<'en' | 'es'>('en')`). Pensada para un
  público de reclutadores, no de clientes locales.
- **Sin WhatsApp.** La constante no existía.
- **Doce dependencias**, entre ellas `express`, `better-sqlite3`, `dotenv` y
  `@google/genai` — restos de experimentos que nunca llegaron al frontend
  pero seguían declarados.

## `main` — la versión comercial

Habla del problema del cliente y del resultado. El visitante *compra*.

El reordenamiento fue el cambio de fondo, más que el diseño:

| CV | Comercial |
|---|---|
| Hero «yo construyo» | Hero con problema y WhatsApp |
| Servicios técnicos | Servicios por problema del cliente |
| Por qué elegirme | (se mantiene, pero baja) |
| Descargar CV | Cómo trabajo |
| Tech Stack | Sobre mí, con el CV adentro |
| Contacto | Stack, al final |

El CV no desapareció: bajó de posición. Dejó de ser la oferta y pasó a ser el
respaldo, como un enlace discreto dentro de «Sobre mí».

Otros cambios: arranca en español, WhatsApp es el CTA principal, y quedan
cuatro dependencias.

## `landing-motion` — la propuesta de movimiento

- **Commit:** `a62d4e9`, salida de `main` en `8b83cf9`
- **Abierta.** No es una tercera versión del sitio: es `main` con coreografía
  de movimiento, a la espera de decidir si se fusiona.

Mismo contenido, mismas secciones, mismos textos. Lo único que cambia es cómo
se mueve, más el peso del titular, que bajó de 800 a 600. El criterio completo
está en [[coreografia-de-movimiento]].

Lo verificado antes de commitear: CLS 0,00 igual que `main`, accesibilidad y
SEO en 100, sin desborde en los cuatro breakpoints, y +2,27 kB de bundle.

Si se fusiona, esta sección se reescribe y la rama se archiva. Si no, se
conserva como `landing-cv`: a un `git checkout` de distancia.

## Por qué se conserva `landing-cv`

Tres razones prácticas:

1. **Respaldo.** Si el giro comercial no funciona, el punto de retorno está a
   un `git checkout` de distancia.
2. **Sigue sirviendo para postularse.** Para una búsqueda laboral, la versión
   CV en inglés es la apropiada; la comercial no.
3. **Referencia.** `git diff landing-cv main` muestra el cambio completo de
   enfoque en un solo comando.

## Reglas

- **No tocar `landing-cv`.** Está congelada a propósito. Si alguna vez hace
  falta actualizarla, sale de ahí una rama nueva.
- **Nada de force push** en ninguna de las tres.
- El vault (`raw/`, `wiki/`, `outputs/`, `docs/`, `tasks/`) vive en `main` y en
  lo que sale de `main`. `landing-cv` es anterior a que existiera, y así queda:
  las notas documentan las tres ramas desde un solo lugar.

Relacionado: [[historia-de-optimizacion-del-bundle]] cuenta cómo se redujo el
peso en `main`, que es una de las diferencias más grandes entre ambas.


## 2026-12-22: se fue `main`

El repo ya no tiene `main`. Quedan tres ramas `landing-*` y la de producción
es **`landing-motion`**.

| Rama | Rol | Estado |
|---|---|---|
| `landing-motion` | Producción. Donde se trabaja. | Viva |
| `landing-estatica` (`8b83cf9`) | Lo que era `main` antes del movimiento | Congelada |
| `landing-cv` (`f75e9c9`) | Versión currículum, para postularse | Congelada |

### Por qué «estática» y no «comercial»

`landing-motion` **también** es la versión comercial: mismo contenido, mismo
tono, los mismos servicios dichos con las palabras del cliente. Lo único que
las distingue es el movimiento. Llamarla `landing-comercial` habría dejado dos
ramas comerciales y ningún nombre que dijera cuál es cuál.

### No se perdió nada al borrar `main`

`landing-motion` salió de `main` y nunca divergió:

```bash
git log origin/landing-motion..origin/main   # vacío
```

O sea que toda la historia de `main` ya vivía dentro de `landing-motion`.
`landing-estatica` no rescata contenido: es un **marcador con nombre** al
último commit antes de que arrancara la coreografía, para poder volver ahí sin
ir a buscar un SHA en el reflog.

### El orden importaba

Borrar `main` de una no se podía, y por dos razones distintas:

1. **GitHub no deja borrar la rama por defecto.** Hay que mover el default
   primero.
2. **Vercel desplegaba desde `main`.** Si se borra antes de repuntar Vercel, el
   sitio sigue sirviendo el último despliegue pero la configuración apunta a
   una rama muerta y no puede volver a desplegar.

El orden seguro fue: crear `landing-estatica` → repuntar Vercel a
`landing-motion` → mover el default de GitHub → recién ahí borrar `main`.
