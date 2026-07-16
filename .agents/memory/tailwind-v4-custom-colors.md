---
name: Tailwind v4 custom color tokens
description: How to define custom brand colors in a Tailwind v4 project using @theme inline
---

## Rule
In Tailwind v4, custom colors are defined in CSS via `@theme inline { --color-name: value; }` — NOT in `tailwind.config.ts`. This makes them available as utility classes like `bg-navy`, `text-cyan`, etc.

**Why:** Tailwind v4 uses CSS-first configuration. The `tailwind.config.ts` `theme.extend.colors` approach works for v3 but is not the canonical pattern for v4 projects using `@tailwindcss/vite`.

**How to apply:** Add custom colors to `src/index.css` inside the `@theme inline { }` block:
```css
@theme inline {
  --color-navy: #0D1B2A;
  --color-panel: #111827;
  --color-cyan: #06B6D4;
  /* etc */
  --shadow-glow: 0 0 0 1px rgba(6,182,212,0.18), 0 18px 50px rgba(0,0,0,0.28);
}
```

Custom shadows like `shadow-glow` also work this way via `--shadow-glow`.
