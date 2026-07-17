---
name: Cyber-Kawaii Desktop
colors:
  surface: '#1e0041'
  surface-dim: '#1e0041'
  surface-bright: '#492578'
  surface-container-lowest: '#170035'
  surface-container-low: '#290055'
  surface-container: '#2f015d'
  surface-container-high: '#391268'
  surface-container-highest: '#452074'
  on-surface: '#eddcff'
  on-surface-variant: '#d7c0d1'
  inverse-surface: '#eddcff'
  inverse-on-surface: '#401a6f'
  outline: '#9f8b9b'
  outline-variant: '#524250'
  surface-tint: '#ffaaf9'
  primary: '#ffadf9'
  on-primary: '#5a005f'
  primary-container: '#ff77ff'
  on-primary-container: '#75007b'
  inverse-primary: '#a21ba8'
  secondary: '#d3fbff'
  on-secondary: '#00363a'
  secondary-container: '#00eefc'
  on-secondary-container: '#00686f'
  tertiary: '#d0bfff'
  on-tertiary: '#39078f'
  tertiary-container: '#b79eff'
  on-tertiary-container: '#4a249f'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffd6f8'
  primary-fixed-dim: '#ffaaf9'
  on-primary-fixed: '#37003a'
  on-primary-fixed-variant: '#7f0086'
  secondary-fixed: '#7df4ff'
  secondary-fixed-dim: '#00dbe9'
  on-secondary-fixed: '#002022'
  on-secondary-fixed-variant: '#004f54'
  tertiary-fixed: '#e8ddff'
  tertiary-fixed-dim: '#cfbdff'
  on-tertiary-fixed: '#21005d'
  on-tertiary-fixed-variant: '#502ca5'
  background: '#1e0041'
  on-background: '#eddcff'
  surface-variant: '#452074'
typography:
  display-lg:
    fontFamily: Space Grotesk
    fontSize: 72px
    fontWeight: '700'
    lineHeight: '1.0'
    letterSpacing: -0.04em
  display-mobile:
    fontFamily: Space Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.0'
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
  body-lg:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Space Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
  label-pixel:
    fontFamily: Courier Prime
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1.0'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
  window-padding: 12px
---

## Brand & Style
The design system embodies a "Retro-Kawaii OS" aesthetic, blending the high-energy grit of Neo-Tokyo with the sugary optimism of Y2K digital culture. It targets a Gen-Z audience seeking nostalgia, expressive digital identity, and "virtual pet" interaction models. 

The style is a hybrid of **Brutalism** and **Tactile Pop**. It utilizes hard-edged pixel precision for structural elements and "puffy" skeuomorphism for interactive components. The UI should feel like a sentient, adorable operating system—saturated, high-contrast, and intentionally over-the-top.

## Colors
The palette is built on "Candy-Cyber" saturations. The background has shifted to a deep, mystical **Midnight Grape** (#2E005D), creating a more immersive and atmospheric "digital void" for the neon elements to pop against.

- **Primary (Bubblegum Pink):** #FF77FF. Used for primary actions, character motifs, and "active" states.
- **Secondary (Sky Blue):** #00F0FF. Used for information containers, window headers, and links.
- **Tertiary (Soft Mutant Purple):** #9E7EF8. Used for auxiliary notifications, special status highlights, and "mystical" UI elements.
- **Neutral (Midnight Grape):** #2E005D. Derived from the neutral palette, used as the core foundation for surfaces and background depths.
- **Contrast Black:** #000000, strictly for hard drop shadows and pixel-perfect strokes.

## Typography
The system uses **Space Grotesk** for its technical yet approachable geometric structure. For a "pixel-art" feel in titles, use heavy letter-spacing compression and ensure "Display" sizes are set to `uppercase`. 

**Courier Prime** is used for metadata, system logs, and "technical" labels to evoke the feeling of early desktop terminals. For Large Headings, apply a 2px text-stroke in Black with a 4px offset hard shadow in Primary Pink to simulate a 3D pixel effect.

## Layout & Spacing
The layout follows a **Window-Based Fluid Grid**. Elements are treated as "draggable" window modules rather than static blocks. 

- **Grid:** 8-column (mobile) and 12-column (desktop) grid using 16px gutters.
- **Rhythm:** All spacing must be a multiple of 4px to align with the pixel-art grid. 
- **The Stardust Pattern:** Backgrounds should utilize a repeating 4x4 pixel dot pattern (10% opacity) or a "starry" texture to prevent flat voids against the deep purple background.
- **Safe Areas:** Interactive elements require a minimum 8px "breathable" zone from the window edge.

## Elevation & Depth
In this design system, depth is achieved through **Hard Layering** and **Skeuomorphic Inflation** rather than soft shadows.

1.  **Level 0 (Desktop):** Midnight Grape background with pixel-grid pattern.
2.  **Level 1 (Window):** High-contrast background with a 2px solid black border and a 4px offset black shadow (no blur).
3.  **Level 2 (Puffy Element):** Buttons and active cards use a "bubble" effect—an internal light-source bevel (top-left) in a lighter tint of the base color and a darker shade (bottom-right) to create a squishy, plastic feel.
4.  **Level 3 (Overlay):** Floating "stickers" or character sprites that cast long, diagonal 45-degree pixelated shadows.

## Shapes
The shape language is a contrast between **Rigid Pixels** and **Puffy Curves**. 

- **Containers:** Rectangular with 0.5rem (8px) corners to maintain the "window" feel.
- **Interactive Elements:** Buttons and toggles use `rounded-xl` (1.5rem) or full pill-shapes to achieve the "bubble" Y2K look. 
- **Borders:** All primary containers must have a 2px solid black stroke.
- **Icons:** Must be rendered on a 24px or 32px pixel grid; no anti-aliasing on the edges of custom pixel-art icons.

## Components

### Window Containers
The primary organizational unit. Must include a "Title Bar" in a contrasting color (e.g., Secondary Blue) with three circular "Window Controls" (dots) on the left.

### Bubble Buttons
High-saturation pill shapes. Use a 2px white "glint" or inner glow at the top-left to create a plastic texture. On `hover`, the button should shift its hard shadow from 4px to 2px, simulating a physical "press."

### Pixel Chips
Used for tags or status. These are strictly rectangular with 0px radius, using the **Tertiary Soft Mutant Purple** background and **Label-Pixel** typography.

### Input Fields
Backgrounds should be a dark-tinted purple (derived from the Midnight Grape base). Use a blinking underscore cursor (`_`) instead of a vertical line to lean into the retro-OS aesthetic.

### Character Motifs
Incorporate "Tamagotchi-style" pixel sprites at the corner of cards or as loading indicators. These should utilize the Primary Pink and Secondary Blue palette to maintain brand cohesion.

### Lists
Lists are styled as "System Files." Use horizontal 1px dotted lines between items. Each list item should have a small 16px pixel icon prefix.