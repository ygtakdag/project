# Şile Kurye

**Live site:** https://ygtakdag.github.io/project/
**Repository:** https://github.com/ygtakdag/project
**Author:** Yiğit Akdağ (MISY2213)

![Şile Kurye cover](images/cover.webp)

## 1. Idea

**What is it?** Şile Kurye is a 3D open-world delivery game that runs in the browser. You are a food courier on a scooter in Şile. You pick an order, ride to the shop, then ride to the customer before the food gets cold. You earn money, upgrade your scooter in the garage, and unlock new parts of town.

**Who is it for?** Işık University students and anyone who knows Şile. Players can recognise real streets, the lighthouse, Ağlayan Kaya, Kumbaba beach and the campus.

**What makes it different?** The town is not invented. Streets, buildings, the coastline and the terrain heights come from real map data (OpenStreetMap and SRTM elevation), so you can ride the actual road from the town centre to the campus. It is a new game made from scratch. It is not an extension of the course game Şile Hikâyeleri.

## 2. Signature interaction

**Riding a real delivery through real Şile streets.** When you accept an order, red arrows appear on the road and show the shortest route, first to the shop (blue ring) and then to the customer (red ring). A heat bar shows the food cooling down and a package bar shows damage from crashes. When you slow down inside the ring, the customer waves and gives you 1 to 5 stars with a short comment.

How it works: the road network from OpenStreetMap is turned into a graph and Dijkstra's algorithm finds the route. The arrows are drawn with an instanced mesh along that path and the route is recalculated five times a second, so it follows you when you take a different street.

The game has three chapters (Çarşı by day, Sahil at sunset, Kampüs at night) and a final mission: three dorm deliveries against the clock.

## 3. Visual language

- **Style:** low-poly, bright seaside town, flat colours with soft shadows. Day, sunset and night lighting change with the chapters.
- **Colours:**
  - Courier red `#e23b22` (scooter, route arrows, buttons)
  - Ink `#10262e` (text)
  - Sea teal `#0c5f6e` (background, sea, package bar)
  - Street sign blue `#12579b` (street name sign, shop pins)
  - Muted text `#4d646c`
  - Lines `#d5e0e2`
  - Success green `#1f8a4c` (found viewpoints)
- **Fonts:** Overpass (900 for headings and numbers, 500/700 for text). The street name plate copies the look of Turkish street signs.
- **Images:** five images in `images/`, all made with AI by me:
  - `cover.webp`: start screen background and share card
  - `carsi.webp`, `sahil.webp`, `kampus.webp`: one picture for each chapter card
  - `final.webp`: the final night card
  - All 3D models (scooter, rider, cars, boats, buildings, lighthouse, castle) are generated in code with three.js. There are no downloaded models.
  - Images were resized to 1280 px wide and saved as WebP (43 to 73 KB each).
  - Tool: Google Gemini
  - Style sentence: Low-poly 3D illustration, flat colours, soft shadows, warm light, main colours red #e23b22 and teal #0c5f6e, no text, no logos, no visible faces, wide 16:9.
  - Example prompt: "A food courier in a red jacket and white helmet riding a red and white scooter with a red delivery box, on a seaside street of a small Turkish town, a black and white striped octagonal lighthouse on a green hill behind, blue sea. Low-poly 3D illustration, flat colours, soft shadows, warm afternoon light, main colours red #e23b22 and teal #0c5f6e, no text, no logos, no visible faces, wide 16:9."

## 4. Technologies and libraries

- **HTML, CSS, JavaScript:** page structure, interface (HUD, order list, garage, map, menus) and all game logic.
- **three.js (r160):** the only library. It draws the 3D world: terrain, roads, buildings, sea shader, sky, lights, shadows and all models.
- **Canvas 2D:** the round minimap and the full map are drawn from the same road data.
- **Web Audio API:** engine sound, horn, sea sound and the delivery chime are synthesised in code, so there are no sound files.
- **localStorage:** saves progress (money, upgrades, chapter) so "Kaldığın yerden" continues the game.

Files:
- `index.html`: page, interface and styles
- `sile.js`: map data (roads, buildings, areas, terrain heights)
- `world.js`: builds the 3D world from the map data, collisions, day and night
- `game.js`: gameplay, traffic, pedestrians, orders, route finding, sound, minimap

## 5. How I worked with AI

- **Tools:** [TOOLS, for example Claude, Antigravity]
- **Three prompts that worked best:**
  1. [PROMPT 1]
  2. [PROMPT 2]
  3. [PROMPT 3]
- **One agent mistake I fixed:** [WHAT WENT WRONG AND HOW YOU FIXED IT]
- **The most important design change and why:** [CHANGE AND REASON]
- **One AI suggestion I rejected and why:** [SUGGESTION AND REASON]

## 6. Challenges and what I learned

[WRITE 3 TO 5 SENTENCES. Ideas: turning real map data into a playable world, making the scooter feel good to ride, keeping it fast on phones (the game lowers resolution automatically on slow devices), touch controls for mobile.]

## 7. Sources and licenses

- **Map data:** © OpenStreetMap contributors, ODbL license. Credit is shown on the start screen and on the map.
- **Elevation data:** Terrain Tiles (SRTM), via AWS Open Data.
- **three.js:** MIT license, loaded from cdnjs.
- **Font:** Overpass, SIL Open Font License, loaded from Google Fonts.
- **3D models:** made in code for this project, no external models.
- **Sounds:** made in code with the Web Audio API, no sound files.
- **Icons:** drawn as inline SVG for this project.

Shops, customers and orders are fictional. This is a student project and has no official connection to any institution.
