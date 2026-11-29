# Web pages and app UI

## Structure first
- Start with the user's primary task and put it above the fold. A landing page needs: headline (what it is and the benefit), supporting line, one primary call to action, proof (logos, numbers, testimonial), then details.
- One primary button per view. Secondary actions are visually quieter (outline or text).
- Navigation: 5 items or fewer; mobile uses a bottom bar or a simple menu.

## Layout
- Design mobile-first, then scale up. Use CSS grid/flexbox, a max content width of 1100 to 1280px, and fluid type with `clamp()`.
- Use an 8px spacing scale. Section padding 64 to 120px on desktop, 40 to 64px on mobile.
- Cards: consistent radius (8 to 16px), subtle border or soft shadow (not both heavy), 16 to 24px padding.
- Touch targets at least 44 x 44px.

## Components and states
Design every interactive element in all states: default, hover, focus (visible outline, never removed without replacement), active, disabled, loading, error, empty. Forms: labels above inputs, helper text, inline validation, clear error copy.

## Visual polish
- Tokens first: `--bg, --surface, --text, --muted, --accent, --border, --radius, --space-*`.
- Support light and dark mode through tokens when feasible.
- Motion: 150 to 250ms ease-out for hovers and transitions, one orchestrated entrance animation rather than many small ones. Respect `prefers-reduced-motion`.
- Use real data in dashboards. Prefer a few clear charts over many; label directly rather than relying on legends.

## Accessibility
Semantic HTML, alt text, logical heading order, color is never the only signal, keyboard operable, contrast per the core rules.

## Avoid
Walls of centered text, five competing font sizes, gradients on everything, decorative stock illustrations with no purpose, carousels hiding key content.
