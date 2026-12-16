# DESIGN.md — Brasa Sur (Montevideo)

## 1. Editorial Concept
Brasa Sur is a chef-driven night-time grill in Punta Carretas, Montevideo. The site avoids the look of a catalogue or generic template and instead behaves like a menu printed on dark mineral paper under the side light of an open fire: typography with a literary edge, low-key food photography, an asymmetric grid with one-pixel dividing lines, and plenty of visual silence around the fire and the food.

**Scope note (DEMO):** All copy, opening hours, prices in Uruguayan pesos ($U), the address and the WhatsApp phone number (`598XXXXXXXX`) are fictitious. The site includes `noindex` and an explicit demo notice. The site copy itself is in Spanish on purpose, since the intended audience is in Uruguay.

---

## 2. Color Palette (60 / 30 / 10 Rule)

| Role | CSS token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Main background (60%) | `--bg-canvas` | `#11100F` | Deep charcoal night canvas |
| Elevated surface (30%) | `--bg-surface` | `#1A1816` | Panels, form fields, cards |
| Secondary surface | `--bg-elevated` | `#23201D` | Hover states, active tabs |
| Primary text | `--text-primary` | `#F2ECE1` | Warm bone (contrast ~15.8:1 on `#11100F`) |
| Secondary text | `--text-muted` | `#B8AFA2` | Light ash (contrast ~8.6:1 on `#11100F`) |
| Dividers | `--border-hairline` | `rgba(242, 236, 225, 0.14)` | 1px editorial lines |
| Ember accent (10%) | `--accent-ember` | `#E26D47` | Primary CTA with `#11100F` text (contrast ~5.57:1) |
| Hover accent | `--accent-ember-hover` | `#EC7D59` | Hover / strong focus state |
| Typographic accent | `--accent-text` | `#EB7A54` | Details and underlines on `#11100F` (~6.4:1) |
| Accessible error | `--color-error` | `#F28B82` | Validation messages on a dark background (~7.5:1) |

---

## 3. Typography (2 Google Fonts families)

1. **Editorial display:** `Cormorant Garamond` (weights `500`, `600`, `500 italic`).
   - Used for `h1`, section titles, the numerals of the fire sequence and editorial quotes.
   - `text-wrap: balance` on headings to avoid orphaned lines.
2. **Body and interface:** `Plus Jakarta Sans` (weights `400`, `500`, `600`).
   - Base body size `16px` (`line-height: 1.6`, maximum measure `62ch`).
   - `font-variant-numeric: tabular-nums` is mandatory for prices, opening hours and numbering.

---

## 4. Grid, Spacing and Accessibility
- **Container:** Maximum width `1280px`, fluid side margin (`clamp(1.25rem, 4vw, 3.5rem)`).
- **Rhythm:** Sections separated by `clamp(4.5rem, 8vw, 7.5rem)` and `1px` dividers.
- **Asymmetry:** `7fr / 5fr` grids on the home page and `5fr / 7fr` in reservations and location; symmetric rows of three identical cards are not allowed.
- **WCAG AA accessibility:**
  - Minimum touch targets of `44px × 44px` on all buttons, tabs, navigation links and form controls.
  - Visible focus (`2px solid #E26D47`, `outline-offset: 3px`) during keyboard navigation.
  - Without JavaScript (`.no-js`): all content, the three stages of the fire, all menu categories and the images remain visible and navigable.

---

## 5. Motion Choreography (GSAP + ScrollTrigger 3.12.5)
- **Animated properties:** Exclusively `transform`, `opacity` and `clip-path` (GPU compositor, no reflow).
- **Home page:** Subtle opposing parallax between the bed of embers (moves down) and the main dish (moves up), tied to scroll.
- **The fire (desktop >= 900px):** A pinned scene (`pin: true`) that reveals the steps `01 Leña -> 02 Brasa -> 03 Mesa` (Firewood -> Embers -> Table). On mobile the pin is disabled so it does not hijack scrolling.
- **Gallery:** Continuous, infinite horizontal loop with touch/pointer dragging (`pointer events`) and an explicit pause/resume button.
- **Reduced motion (`prefers-reduced-motion: reduce`):** Disables parallax, pins, deferred reveals and the loop's auto-scroll.
