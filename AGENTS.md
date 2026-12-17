# AGENTS.md: rules for the AI agent

## Project summary

Şile Kurye is a 3D browser delivery game set in the real town of Şile. The player rides a scooter, accepts food orders, follows route arrows and delivers before the food gets cold. Static site for GitHub Pages: `index.html`, `sile.js`, `world.js`, `game.js`.

## Style

- Low-poly, flat colours, soft shadows, bright seaside town
- Interface: white rounded plates with a light shadow over the 3D view
- Game text is in Turkish, short and friendly

## Colours

- Courier red: `#e23b22`
- Ink (text): `#10262e`
- Muted text: `#4d646c`
- Sea teal: `#0c5f6e`
- Sign blue: `#12579b`
- Lines: `#d5e0e2`
- Success green: `#1f8a4c`
- Paper: `#ffffff`

## Fonts

- Overpass from Google Fonts: 900 for headings and numbers, 500 and 700 for text

## Libraries

- three.js r160 only, loaded from cdnjs. Do not add other libraries.

## Rules

- Static files only. No server code, no build step.
- Relative paths only. File names in lower case, no spaces, no Turkish letters.
- `index.html` stays at the top level.
- Make every 3D model in code. Do not download models, images or sounds.
- Keep the OpenStreetMap credit visible on the start screen and on the map.
- Every button must be usable with the keyboard and must be at least 44 px tall for touch.
- Respect reduced motion: turn off interface transitions for `prefers-reduced-motion`.
- Keep the game fast on phones: lower resolution on slow devices, fewer cars and people on touch screens.
- Do not use long dashes in text.
- Do not use real people's faces, brands or logos.
