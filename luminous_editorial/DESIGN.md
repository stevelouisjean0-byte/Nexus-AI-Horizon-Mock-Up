---
name: Luminous Editorial
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f4'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#4e4639'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f0f1f1'
  outline: '#7f7667'
  outline-variant: '#d1c5b4'
  surface-tint: '#775a19'
  primary: '#775a19'
  on-primary: '#ffffff'
  primary-container: '#c5a059'
  on-primary-container: '#4e3700'
  inverse-primary: '#e9c176'
  secondary: '#5f5e5b'
  on-secondary: '#ffffff'
  secondary-container: '#e5e2dd'
  on-secondary-container: '#656461'
  tertiary: '#5e5e5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#a5a5a5'
  on-tertiary-container: '#3a3b3b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdea5'
  primary-fixed-dim: '#e9c176'
  on-primary-fixed: '#261900'
  on-primary-fixed-variant: '#5d4201'
  secondary-fixed: '#e5e2dd'
  secondary-fixed-dim: '#c9c6c2'
  on-secondary-fixed: '#1c1c19'
  on-secondary-fixed-variant: '#474743'
  tertiary-fixed: '#e3e2e2'
  tertiary-fixed-dim: '#c7c6c6'
  on-tertiary-fixed: '#1b1c1c'
  on-tertiary-fixed-variant: '#464747'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display-xl:
    fontFamily: Noto Serif
    fontSize: 64px
    fontWeight: '400'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Noto Serif
    fontSize: 40px
    fontWeight: '400'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '400'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 32px
  margin-mobile: 20px
  section-padding: 120px
---

## Brand & Style
The design system is rooted in the "New York Editorial" aesthetic—a blend of high-end print journalism and contemporary minimalist architecture. It targets a discerning executive audience that values clarity, intelligence, and understated prestige. The personality is authoritative yet welcoming, replacing the typical aggressive "tech" aesthetic with a warm, human-centric luxury.

The style is defined as **Minimalism with Tonal Depth**. It relies on expansive white space to denote "digital real estate" wealth, utilizing high-quality typography and a restricted, warm palette to create an atmosphere of calm confidence. There are no neon accents or heavy dark modes; instead, the system focuses on the play of light and subtle shadows to create a tactile, premium feel.

## Colors
The palette for this design system is built on a foundation of "Gallery White" and warm neutrals. 

*   **Primary (Champagne Gold):** Used sparingly for call-to-actions, active states, and subtle decorative accents to signify luxury.
*   **Secondary (Soft Parchment):** A warm, off-white used for section backgrounds to provide a soft contrast against pure white cards.
*   **Tertiary (Stone Gray):** A muted, sophisticated gray for secondary text and borders, avoiding the harshness of pure black.
*   **Neutral (Canvas White):** The primary surface color, providing the "bright and clean" foundation required for a high-end consulting aesthetic.

The color application should prioritize high-key compositions, ensuring that the interface feels airy and illuminated.

## Typography
This design system utilizes a sophisticated typographic pairing to evoke an editorial feel. **Noto Serif** is reserved for headlines and display text, providing a classic, authoritative voice that communicates heritage and wisdom. 

**Manrope** serves as the functional workhorse for body text and UI labels. Its balanced, modern proportions ensure readability across complex consulting data while maintaining a clean, professional appearance. 

Key typographic rules:
1.  **Leading:** Generous line heights are required to maintain the "breathable" feel.
2.  **Case:** Labels and small headers should occasionally use uppercase with wide tracking to denote section breaks without adding visual weight.
3.  **Color:** Use soft grays and deep charcoals rather than pure black for text to maintain the soft, luxury contrast.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy, centered within the viewport to create a sense of focus and intentionality. A 12-column grid is used for desktop, but with significantly larger gutters (32px) than standard SaaS products to emphasize white space.

The spacing rhythm is "Atmospheric," meaning that vertical padding between sections (often 120px or more) is used to separate ideas rather than using lines or dividers. Elements are grouped using generous internal padding, ensuring that nothing feels cramped. The goal is to make the user feel they are reading a high-end physical prospectus rather than a digital dashboard.

## Elevation & Depth
Depth in this design system is achieved through **Ambient Shadows** and **Tonal Layering**. 

Instead of traditional drop shadows, use highly diffused, low-opacity shadows with a subtle warm tint (matching the Champagne or Parchment tones). Surfaces are layered primarily through color: a pure white card sits upon a soft parchment background. 

Shadows should feel like natural light hitting a matte paper surface. Use a "Large & Soft" approach:
*   **X/Y Offset:** 0px or 4px.
*   **Blur:** 20px to 40px.
*   **Opacity:** 2% to 5%.

Avoid heavy borders; where separation is needed, use 1px strokes in a very light neutral tone (#E8E4DE).

## Shapes
The shape language is **Soft and Tailored**. A conservative roundedness (0.25rem to 0.5rem) is applied to cards and input fields to soften the interface without making it appear "bubbly" or juvenile. 

For high-end consulting, sharp corners can feel too aggressive, while fully rounded pill shapes can feel too casual. The selected "Soft" setting provides a professional, geometric precision that feels bespoke and carefully crafted. Decorative elements, such as image containers, may occasionally feature a larger radius or subtle organic masking to contrast the structured grid.

## Components
Consistent styling of components is vital to maintaining the luxury feel of this design system:

*   **Buttons:** Use a "Ghost" or "Solid Champagne" style. Primary buttons have a subtle gold background with white or deep-gray text. Secondary buttons use a fine 1px border. Transitions must be slow and elegant (e.g., 300ms ease-out).
*   **Inputs:** Minimalist with a bottom-border only or a very light 4-sided stroke. Focus states should use a soft glow rather than a thick high-contrast ring.
*   **Cards:** Pure white surfaces with the "Ambient Shadow" described in the Elevation section. Padding within cards should be generous (min 32px).
*   **Chips/Tags:** Small, uppercase Manrope text with a light parchment background. No heavy borders.
*   **Progress Indicators:** For AI-related features, use "shimmer" effects in light gold and white rather than spinning wheels or neon pulses.
*   **Data Visualization:** Graphs should use the warm palette (gold, stone, soft gray) with thin line weights and no harsh grid lines.

Additional recommended components: **Narrative Carousels** (for case studies) and **Executive Summaries** (stylized call-out boxes with serif quotes).