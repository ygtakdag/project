# PROJECT.md: Şile Kurye

**Idea:** A 3D browser game where you are a food courier on a scooter in the real town of Şile.
**Audience:** Işık University students and people who know Şile.
**Feeling:** Fun, fast and a little nostalgic. "I know this street!"
**Signature interaction:** Accept an order and follow red arrows on the real road to the shop and then to the customer, before the food gets cold.

## Sections

1. Start screen: title, short story, Play and Continue buttons, map credit
2. Game screen: street name sign, chapter progress, money, stars, minimap, speed
3. Order list: three orders with item, shop, customer, price and distance
4. Garage: engine, tyres and thermal bag upgrades
5. Full map: route, shops, viewpoints, player position
6. Pause menu: controls, sound, drop order, restart

## Visual language

Low-poly seaside town with flat colours. Courier red `#e23b22`, ink `#10262e`, sea teal `#0c5f6e`, sign blue `#12579b`. Font: Overpass. Day, sunset and night lighting for the three chapters.

## Images

- `images/cover.webp`: courier on a scooter with the Şile lighthouse (start screen, share card)
- `images/carsi.webp`: market street with a stone oven (chapter 1)
- `images/sahil.webp`: beach at sunset where the river meets the sea (chapter 2)
- `images/kampus.webp`: campus at night with orange, blue and burgundy dorms (chapter 3)
- `images/final.webp`: delivery box with coffee and toasts (final night)
- All five made with Google Gemini. All 3D models are made in code with three.js

## Libraries (maximum 3)

1. three.js: draws the 3D world, models, lights and shadows

## Five-step build plan

1. Turn the real map data (roads, buildings, coast, terrain) into a 3D world
2. Make the scooter: riding, steering, braking, collisions, camera
3. Add the order system: offers, route finding, arrows, heat bar, stars
4. Add life and progress: traffic, pedestrians, garage upgrades, three chapters, final mission, saving
5. Polish: minimap, sound, day and night, phone controls, performance, publish on GitHub Pages

## Later

- More shops and missions
- Rain and weather
- A leaderboard for the final mission time
