# LandscapeAI Design System: Golden Dawn

**Name**: Golden Dawn  
**Philosophy**: Artisanal Nostalgia  
**Concept**: Evokes warmth of Mediterranean sunrise + tactile handcrafted goods

---

## Brand & Philosophy

**Visual Style**: Modern Minimalism + Organic Tactility

**Target Values**: Provenance, natural ingredients, intentional pace of life

**Approach**:
- High-end editorial layouts
- Generous whitespace
- Soft, natural textures
- Premium quality feel
- Botanical freshness

Emotional response: Comfort, premium quality, botanical freshness.

---

## Color Palette

### Primary (Terracotta)
```
#95441b - Main brand color (primary)
#b45c31 - Container variant (primary-container)
#fffbff - On primary container text (on-primary-container)
#ffb596 - Inverse (light) (inverse-primary / primary-fixed-dim)
#ffdbcd - Fixed light (primary-fixed)
#360f00 - On primary fixed, dark text on fixed surface (on-primary-fixed)
#7a3007 - On primary fixed variant (on-primary-fixed-variant)
#98471d - Surface tint (surface-tint)
#ffffff - On primary text (on-primary)
```
**Usage**: Primary actions, brand emphasis, CTAs

### Secondary (Apricot)
```
#845231 - Secondary base (secondary)
#fdbb91 - Container (light apricot) (secondary-container)
#784928 - On secondary container text (on-secondary-container)
#fab88f - Fixed dim (secondary-fixed-dim)
#ffdbc7 - Fixed light (secondary-fixed)
#311300 - On secondary fixed, dark text on fixed surface (on-secondary-fixed)
#683c1c - On secondary fixed variant (on-secondary-fixed-variant)
#ffffff - On secondary text (on-secondary)
```
**Usage**: Highlights, accents, supportive backgrounds, cards

### Tertiary (Botanical Green)
```
#44634c - Deep forest green (tertiary)
#5c7c64 - Container variant (tertiary-container)
#f6fff4 - On tertiary container text (on-tertiary-container)
#c8ebce - Fixed light (tertiary-fixed)
#adcfb3 - Fixed dim (tertiary-fixed-dim)
#03210f - On tertiary fixed, dark text on fixed surface (on-tertiary-fixed)
#2f4d38 - On tertiary fixed variant (on-tertiary-fixed-variant)
#ffffff - On tertiary text (on-tertiary)
```
**Usage**: Text, borders, high-contrast elements

### Neutral (Cream)
```
#fff8f0 - Surface (main background) (surface / background)
#fdf3df - Surface container low (surface-container-low)
#f7edda - Surface container (surface-container)
#f1e7d4 - Surface container high (surface-container-high)
#ebe1cf - Surface container highest (surface-container-highest / surface-variant)
#e3d9c6 - Surface dim (surface-dim)
#1f1b10 - On surface (text) (on-surface / on-background)
#55433b - On surface variant (on-surface-variant)
#353023 - Inverse surface (inverse-surface)
#faf0dc - Inverse on surface (inverse-on-surface)
#88726a - Outline (outline)
#dbc1b7 - Outline variant (outline-variant)
```
**Philosophy**: Cream replaces white for softer, organic paper-like feel

### Semantic
```
#ba1a1a - Error (error)
#ffffff - On error (on-error)
#ffdad6 - Error container (error-container)
#93000a - On error container (on-error-container)
```

---

## Typography

### Font Families
- **Headlines**: Libre Caslon Text (serif)
- **Body**: Work Sans (sans-serif)

### Headline Display (64px)
```
fontFamily: Libre Caslon Text
fontSize: 64px
fontWeight: 400
lineHeight: 1.1
letterSpacing: -0.02em
```
**Usage**: Hero sections, large statements

### Headline LG (48px / 36px mobile)
```
fontFamily: Libre Caslon Text
fontSize: 48px (desktop) / 36px (mobile)
fontWeight: 400
lineHeight: 1.2
```
**Usage**: Page titles, major section headings

### Headline MD (32px)
```
fontFamily: Libre Caslon Text
fontSize: 32px
fontWeight: 400
lineHeight: 1.3
```
**Usage**: Section headings, subsections

### Body LG (18px)
```
fontFamily: Work Sans
fontSize: 18px
fontWeight: 400
lineHeight: 1.6
```
**Usage**: Featured text, callouts

### Body MD (16px - Base)
```
fontFamily: Work Sans
fontSize: 16px
fontWeight: 400
lineHeight: 1.6
```
**Usage**: Standard body text, descriptions

### Label MD (14px)
```
fontFamily: Work Sans
fontSize: 14px
fontWeight: 500
lineHeight: 1.2
letterSpacing: 0.05em
textTransform: uppercase
```
**Usage**: Form labels, captions

### Label SM (12px)
```
fontFamily: Work Sans
fontSize: 12px
fontWeight: 600
lineHeight: 1.2
letterSpacing: 0.1em
textTransform: uppercase
```
**Usage**: Small labels, tags, chip text

---

## Spacing

### Base Unit: 8px

```
space-1: 8px
space-2: 16px
space-3: 24px
space-4: 32px
space-5: 40px
space-6: 48px
space-7: 56px
space-8: 64px
```

### Grid System

**Desktop (1280px max)**
- Columns: 12
- Gutter: 24px
- Margin: 64px (wide editorial feel)

**Tablet (768px)**
- Columns: 8
- Gutter: 24px
- Margin: 40px

**Mobile (< 640px)**
- Columns: 4
- Gutter: 16px
- Margin: 20px

### Vertical Rhythm
Strictly maintained in multiples of 8px. Extra padding (64px+) between major sections emphasizes minimalist brand.

---

## Border Radius

**Shape Language**: Soft and Organic (no sharp corners)

```
rounded-sm: 0.25rem (4px)
rounded: 0.5rem (8px) - buttons, inputs
rounded-md: 0.75rem (12px) - buttons, small cards
rounded-lg: 1rem (16px) - containers, larger cards
rounded-xl: 1.5rem (24px) - hero sections
rounded-full: 9999px - pill-shaped (chips, tags)
```

**Note**: Use "Squircle" (continuous curvature) math where possible to avoid mechanical look.

---

## Components

### Buttons

**Primary Button (Terracotta)**
```
background: #95441b
color: #ffffff or #44634c (text)
padding: 12px 28px (generous horizontal)
border-radius: 0.75rem
border: none
font-weight: 500
transition: all 0.2s ease
box-shadow: inset 0 -2px 4px rgba(0, 0, 0, 0.1)

:hover {
  background: #b45c31
}

:active {
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.15)
}
```

**Secondary Button (Botanical Green outline)**
```
background: transparent
color: #44634c
border: 1px solid #44634c
padding: 12px 28px
border-radius: 0.75rem
font-weight: 500

:hover {
  background: #c8ebce
}

:active {
  background: #adcfb3
}
```

### Input Fields

```
background: #f7edda (surface container)
border: 1px solid #dbc1b7 (outline variant)
border-radius: 0.5rem
padding: 12px 16px
font-family: Work Sans
font-size: 16px
color: #1f1b10
transition: all 0.2s ease

:focus {
  outline: none
  border-width: 2px
  border-color: #95441b
  background: #ffffff
}

::placeholder {
  color: #55433b
}

:disabled {
  background: #f7edda
  color: #55433b
  cursor: not-allowed
}
```

**Label**: Sits above field in label-sm uppercase styling

### Cards

```
background: #fff8f0 or #fdf3df (container low)
border: 1px solid #dbc1b7 (outline variant)
border-radius: 1rem
padding: 32px (var(--space-6))
NO drop shadow - use tonal layering instead

:hover {
  border-color: #88726a
  background: #fdf3df
}
```

**Images within cards**: 0.5rem - 1rem border radius

**Depth Philosophy**: Tonal layering + subtle outlines, no heavy shadows

### Chips & Tags (Pill-shaped)

```
background: #fdbb91 (secondary container - apricot)
color: #784928 (on secondary container - green text)
padding: 6px 16px
border-radius: 9999px
font-size: 12px
font-weight: 500
border: none
```

**Usage**: Ingredients, categories. Organic theme reinforcement.

### Modal / Dialog

```
background: #fff8f0
border: 1px solid #dbc1b7
border-radius: 1.5rem
padding: 64px
NO heavy shadow - use subtle outline

backdrop {
  background: rgba(31, 27, 16, 0.4)
}
```

### Navigation Bar

```
background: #fff8f0
border-bottom: 1px solid #dbc1b7
padding: 24px 48px
position: sticky
top: 0
z-index: 100
```

**Logo**: Libre Caslon Text, 24px, weight 400, color #95441b

**Nav Links**: 
- Work Sans, 14px, weight 500
- Color: #1f1b10
- Hover: #95441b
- Active: #95441b + bottom border

### Product Lists

```
.product-list {
  display: flex
  flex-direction: column
  gap: 32px (space-4)
}

.list-item {
  padding: 24px 0
  border-bottom: 1px solid #dbc1b7 (low-opacity green)
}

.list-item:last-child {
  border-bottom: none
}
```

Clean, generous vertical spacing. Thin horizontal dividers without visual clutter.

---

## Elevation & Depth

**Philosophy**: Avoid heavy drop shadows. Communicate depth through **Tonal Layering** + **Subtle Outlines**.

### Tonal Layers
```
Layer 0 (Base): #fff8f0
Layer 1: #fdf3df
Layer 2: #f7edda
Layer 3: #f1e7d4
Layer 4: #ebe1cf
```

### Low-Contrast Outlines
```
border: 1px solid #dbc1b7
opacity: 15-20%
```

### Soft Inner Glows (Interactive)
```
box-shadow: inset 0 -2px 4px rgba(0, 0, 0, 0.1)  /* default */
box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.15)  /* pressed */
```

---

## Canvas / Designer Styles

### Canvas Container
```
width: 100%
height: 600px
background: #f7edda (surface container)
border: 1px solid #dbc1b7
border-radius: 1rem
overflow: hidden
NO shadow - use tonal background
```

### Canvas Grid
```
background-image:
  linear-gradient(#dbc1b7 0.5px, transparent 0.5px),
  linear-gradient(90deg, #dbc1b7 0.5px, transparent 0.5px)
background-size: 20px 20px
background-color: #f7edda
```

### Plant Icon (Circle)
```
background: #c8ebce (tertiary fixed light)
border: 2px solid #44634c (tertiary)
opacity: 0.8
cursor: grab
border-radius: 50%
transition: all 0.2s ease

:hover {
  opacity: 1
  border-width: 3px
}

:active {
  cursor: grabbing
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1)
}
```

### Hardscape Element (Rectangle)
```
background: #f1e7d4 (surface container high)
border: 1px solid #88726a (outline)
opacity: 0.7
border-radius: 0.75rem
transition: all 0.2s ease

:hover {
  opacity: 0.9
}
```

### Before/After Slider
```
position: relative
overflow: hidden
border-radius: 1rem

.slider-handle {
  position: absolute
  left: 50%
  top: 0
  width: 3px
  height: 100%
  background: #95441b
  cursor: col-resize
  
  :hover {
    width: 4px
  }
}

.slider-label {
  position: absolute
  font-size: 12px
  font-weight: 600
  color: #55433b
  text-transform: uppercase
  letter-spacing: 0.1em
}
```

---

## Animations & Transitions

### Philosophy
Keep transitions snappy (0.2–0.3s). Embrace calm, intentional pace.

### Fade In
```css
animation: fadeIn 0.3s ease-in;

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

### Slide Up
```css
animation: slideInUp 0.4s ease-out;

@keyframes slideInUp {
  from {
    transform: translateY(16px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
```

### Hover Transition
```css
transition: all 0.2s ease;

:hover {
  border-color: #95441b;
  background: #fdf3df;
}
```

### Focus Ring
```css
:focus-visible {
  box-shadow: 0 0 0 3px rgba(149, 68, 27, 0.2);
}
```

---

## Accessibility

### Color Contrast (WCAG AA)
- Terracotta (#95441b) on Cream (#fff8f0): ✓ Pass (5.5:1)
- Botanical Green (#44634c) on Cream: ✓ Pass (4.8:1)
- All body text meets 4.5:1 minimum

### Focus States
```css
:focus-visible {
  outline: 2px solid #95441b;
  outline-offset: 2px;
}
```

### High Contrast Mode
```css
@media (prefers-contrast: more) {
  border-width: 2px;
  font-weight: 600;
}
```

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Implementation Tips

1. **CSS Variables**: Define all colors, spacing, typography in `:root`
2. **Mobile First**: Start 320px, enhance to tablet/desktop
3. **Component Reusability**: Build once, reuse everywhere
4. **Typography Scale**: Use defined sizes only (64, 48, 36, 32, 18, 16, 14, 12px)
5. **Spacing**: Use multiples of 8px (8, 16, 24, 32, 40, 48, 56, 64px)
6. **No Heavy Shadows**: Use tonal layering + outlines
7. **Border Radius**: 8px inputs, 16px cards, 24px pills
8. **Transitions**: Keep 0.2–0.3s for snappy feel
9. **Asymmetrical Layouts**: Mimic organic nature of plants
10. **Editorial Feel**: Generous whitespace, centered compositions

---

## File Structure

```
src/
├── styles/
│   ├── globals.css          (CSS variables, resets)
│   ├── design-tokens.css    (Color, typography, spacing)
│   ├── base.css             (Baseline element styles)
│   ├── components.css       (Button, card, input, modal)
│   ├── layout.css           (Grid, flexbox, spacing)
│   └── animations.css       (Keyframes, transitions)
├── components/
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Input.tsx
│   ├── Modal.tsx
│   ├── HeroSection.tsx
│   ├── DesignCanvas.tsx
│   └── ...
└── App.tsx
```

---

## CSS Variables Quick Reference

Complete token set — every color used anywhere in this spec. For a Next.js + Tailwind v4 implementation, define these inside an `@theme` block (not a plain `:root` block) in `app/globals.css` so Tailwind generates matching utility classes (e.g. `bg-primary`, `text-on-surface`) automatically — see the "Implementing This in Tailwind v4" section below.

```css
:root {
  /* Colors - Primary (Terracotta) */
  --color-primary: #95441b;
  --color-on-primary: #ffffff;
  --color-primary-container: #b45c31;
  --color-on-primary-container: #fffbff;
  --color-inverse-primary: #ffb596;
  --color-primary-fixed: #ffdbcd;
  --color-primary-fixed-dim: #ffb596;
  --color-on-primary-fixed: #360f00;
  --color-on-primary-fixed-variant: #7a3007;
  --color-surface-tint: #98471d;

  /* Colors - Secondary (Apricot) */
  --color-secondary: #845231;
  --color-on-secondary: #ffffff;
  --color-secondary-container: #fdbb91;
  --color-on-secondary-container: #784928;
  --color-secondary-fixed: #ffdbc7;
  --color-secondary-fixed-dim: #fab88f;
  --color-on-secondary-fixed: #311300;
  --color-on-secondary-fixed-variant: #683c1c;

  /* Colors - Tertiary (Botanical Green) */
  --color-tertiary: #44634c;
  --color-on-tertiary: #ffffff;
  --color-tertiary-container: #5c7c64;
  --color-on-tertiary-container: #f6fff4;
  --color-tertiary-fixed: #c8ebce;
  --color-tertiary-fixed-dim: #adcfb3;
  --color-on-tertiary-fixed: #03210f;
  --color-on-tertiary-fixed-variant: #2f4d38;

  /* Colors - Neutral (Cream) */
  --color-background: #fff8f0;
  --color-on-background: #1f1b10;
  --color-surface: #fff8f0;
  --color-surface-dim: #e3d9c6;
  --color-surface-bright: #fff8f0;
  --color-surface-container-lowest: #ffffff;
  --color-surface-container-low: #fdf3df;
  --color-surface-container: #f7edda;
  --color-surface-container-high: #f1e7d4;
  --color-surface-container-highest: #ebe1cf;
  --color-surface-variant: #ebe1cf;
  --color-on-surface: #1f1b10;
  --color-on-surface-variant: #55433b;
  --color-inverse-surface: #353023;
  --color-inverse-on-surface: #faf0dc;
  --color-outline: #88726a;
  --color-outline-variant: #dbc1b7;

  /* Colors - Semantic (Error) */
  --color-error: #ba1a1a;
  --color-on-error: #ffffff;
  --color-error-container: #ffdad6;
  --color-on-error-container: #93000a;

  /* Typography */
  --font-headline: 'Libre Caslon Text', Georgia, serif;
  --font-body: 'Work Sans', -apple-system, sans-serif;

  /* Spacing */
  --space-unit: 8px;
  --container-max: 1280px;
  --gutter: 24px;

  /* Border Radius */
  --rounded: 8px;
  --rounded-lg: 16px;
  --rounded-full: 9999px;
}
```

### Implementing This in Tailwind v4

Tailwind v4 reads color tokens from an `@theme` block in CSS, not a `tailwind.config.js` file. Define the same variables above inside `@theme` in `app/globals.css`:

```css
@theme {
  --color-primary: #95441b;
  --color-on-surface: #1f1b10;
  /* ...rest of the palette above */
}
```

That alone makes `bg-primary`, `text-on-surface`, `border-outline` valid utility classes — replacing arbitrary-value usage like `bg-[#95441b]` throughout the component files with semantic, centrally-defined names.

---

**Golden Dawn Design System — Maintain consistency across all touchpoints.**
