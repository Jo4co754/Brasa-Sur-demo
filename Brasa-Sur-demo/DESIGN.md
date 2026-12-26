# DESIGN.md — Brasa Sur (Montevideo)

## 1. Concepto Editorial
Brasa Sur es una parrilla nocturna de autor en Punta Carretas, Montevideo. El sitio evita la estética de catálogo o plantilla genérica para comportarse como una carta impresa en papel mineral oscuro bajo luz lateral de fogón: tipografía con nervio literario, fotografía gastronómica de bajo perfil lumínico, retícula asimétrica con líneas divisorias de un píxel y mucho silencio visual alrededor del fuego y la comida.

**Nota de alcance (DEMO):** Todos los textos, horarios, precios en pesos uruguayos ($U), dirección y teléfono de WhatsApp (`598XXXXXXXX`) son ficticios. El sitio incluye `noindex` y aviso explícito de demostración.

---

## 2. Paleta de Color (Regla 60 / 30 / 10)

| Rol | Token CSS | Hex | Uso |
| :--- | :--- | :--- | :--- |
| Fondo principal (60%) | `--bg-canvas` | `#11100F` | Lienzo nocturno carbón profundo |
| Superficie elevada (30%) | `--bg-surface` | `#1A1816` | Paneles, campos de formulario, tarjetas |
| Superficie secundaria | `--bg-elevated` | `#23201D` | Estados hover, pestañas activas |
| Texto principal | `--text-primary` | `#F2ECE1` | Hueso cálido (contraste ~15.8:1 sobre `#11100F`) |
| Texto secundario | `--text-muted` | `#B8AFA2` | Ceniza clara (contraste ~8.6:1 sobre `#11100F`) |
| Divisores | `--border-hairline` | `rgba(242, 236, 225, 0.14)` | Líneas editoriales 1px |
| Acento brasa (10%) | `--accent-ember` | `#E26D47` | CTA primario con texto `#11100F` (contraste ~5.57:1) |
| Acento hover | `--accent-ember-hover` | `#EC7D59` | Estado hover / foco intenso |
| Acento tipográfico | `--accent-text` | `#EB7A54` | Detalles y subrayados sobre `#11100F` (~6.4:1) |
| Error accesible | `--color-error` | `#F28B82` | Mensajes de validación sobre fondo oscuro (~7.5:1) |

---

## 3. Tipografía (2 familias de Google Fonts)

1. **Display Editorial:** `Cormorant Garamond` (pesos `500`, `600`, `500 italic`).
   - Se utiliza en `h1`, títulos de sección, numerales del recorrido del fuego y citas editoriales.
   - `text-wrap: balance` en encabezados para evitar líneas huérfanas.
2. **Cuerpo e Interfaz:** `Plus Jakarta Sans` (pesos `400`, `500`, `600`).
   - Cuerpo base `16px` (`line-height: 1.6`, medida máxima `62ch`).
   - `font-variant-numeric: tabular-nums` obligatorio en precios, horarios y numeración.

---

## 4. Retícula, Espaciado y Accesibilidad
- **Contenedor:** Ancho máximo `1280px`, margen lateral adaptable (`clamp(1.25rem, 4vw, 3.5rem)`).
- **Ritmo:** Secciones separadas por `clamp(4.5rem, 8vw, 7.5rem)` y divisores de `1px`.
- **Asimetría:** Grillas `7fr / 5fr` en portada y `5fr / 7fr` en reservas y ubicación; se prohíben filas simétricas de tres tarjetas idénticas.
- **Accesibilidad WCAG AA:**
  - Objetivos táctiles mínimos de `44px × 44px` en todos los botones, pestañas, enlaces de navegación y controles de formulario.
  - Foco visible (`2px solid #E26D47`, `outline-offset: 3px`) en navegación por teclado.
  - Sin JavaScript (`.no-js`): todo el contenido, las tres etapas del fuego, todas las categorías de la carta y las imágenes permanecen visibles y navegables.

---

## 5. Coreografía de Movimiento (CSS + IntersectionObserver, sin librerías)
Tesis: **el fuego sube y las líneas se escriben.** Una sola capa de movimiento, igual en celular, tablet y desktop.

- **Propiedades animadas:** Exclusivamente `transform`, `opacity` y `clip-path`. Sin GSAP ni scripts de terceros (CSP `script-src 'self'`).
- **Seguridad de carga:** `js/boot.js` marca `.js` en `<head>`. Sin JS todo el contenido queda visible; con JS, si falla la capa de entradas, `revealAll()` lo muestra igual.
- **Portada (momento principal):** El título entra palabra por palabra con máscara; el plato se aclara y se asienta; suben chispas de brasa (9 en celular, 16 en pantallas ≥ 768px) y una luz de fogón parpadea abajo a la derecha. Paralaje suave del lecho de brasas y del plato con el scroll. Los loops se pausan fuera de pantalla.
- **Línea de sección:** Cada sección dibuja su filete de 1px de izquierda a derecha y deja una marca de brasa de 64px. Es el motivo de la web.
- **El fuego:**
  - Desktop (≥ 900px y ≥ 620px de alto): escena fijada con `position: sticky` y progreso por scroll (`01 Leña -> 02 Brasa -> 03 Mesa`). Se puede saltar a cada paso con el botón.
  - Tablet y celular: pasos apilados (en tablet, texto e imagen lado a lado en zigzag). La línea de cada paso se llena de brasa al leerlo, el paso activo cambia de color y la imagen tiene paralaje interno.
- **Carta:** Tinta que se desliza bajo la pestaña activa (y la centra en celular); los platos entran escalonados en cada cambio de pestaña.
- **Galería:** Loop continuo con arrastre táctil/puntero, inercia al soltar, pausa fuera de pantalla, reanudación 1,2 s después de tocar y botón de pausa.
- **Celular:** Barra fija «Reservar mesa» al alcance del pulgar (aparece al salir de la portada y se oculta en Reservas); menú con panel y enlaces escalonados; el mapa pide un toque antes de moverse para no atrapar el scroll.
- **Feedback:** Presión en botones (`scale .975`), errores de formulario que entran con fundido, check dibujado al preparar la reserva.
- **Movimiento reducido (`prefers-reduced-motion: reduce`):** Sin desplazamientos, chispas, luz parpadeante, paralaje ni auto-desplazamiento. Quedan fundidos cortos y cambios de color.
