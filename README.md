# Room Builder

Design a room or a whole home in the browser: draw the floor plan, furnish it in 3D, then walk through it in first person. The building controls are inspired by Bloxburg's build mode on Roblox, with some ideas from HomeByMe.

![3D build mode with the example flat](docs/build.png)

## Features

- **Floor plan:** draw rooms and walls, drag walls to resize, and see room sizes in feet or metres.
- **Tracing:** put a PNG or JPG of your schematics under the grid, set its scale, and draw over it.
- **3D build:** place, move, rotate, copy, recolour and delete furniture. Paint walls and change floors.
- **187 catalog items:** doors, closets, windows, curtains, beds, tables, desks, computers, TVs, fireplaces, and kitchen and washroom pieces.
- **Real products:** 115 items use sizes, prices and links from IKEA Canada and The Brick. You can add items from other shops yourself.
- **Custom furniture:** stretch tables, counters, rugs and curtains, then choose colours and materials.
- **Walk mode:** first-person view at 5'8" by default, with adjustable height, collision and doors that open as you approach.
- **Shopping list:** totals by shop, a budget, order links and tick boxes.

| Floor plan | Walk mode |
| --- | --- |
| ![Floor plan view](docs/plan.png) | ![First-person walk view](docs/walk.png) |

## Run it

There is nothing to install or build. Download or clone the repository and open `index.html` in a browser.

You need an internet connection, because Three.js and the Nunito font load from public CDNs.

## Controls

| Input | Action |
| --- | --- |
| Click, drag | Select and move things |
| Drag the ground, scroll | Look around, zoom |
| `W` `A` `S` `D` | Move the camera, or walk |
| `R` | Rotate a quarter turn (`Q` and `E` for small turns) |
| Orange arrows | Stretch custom pieces |
| `Shift` + click | Place several of the same item |
| `Ctrl` + `D` / `Z` | Copy / undo |
| `Delete` | Remove the selected item |
| `B` `N` `P` `X` | Room, wall, paint and delete tools |
| `E`, `V` in walk mode | Use lights, TVs and fireplaces; switch to third person |

## How it's organised

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | Page layout and light and dark themes |
| `app.js` | Scene, tools, walk mode, saving, shopping list and dialogs |
| `plan.js` | Wall geometry and room detection |
| `models.js` | 3D furniture, built in code |
| `catalog.js` | Furniture list with sizes, prices and links |

It is plain JavaScript with [Three.js](https://threejs.org/) r128. To add furniture, add a line to `catalog.js`.

## Good to know

- Designs save in your browser. Clearing its site data deletes them.
- The app doesn't place orders. It links to each shop's product page.
- Prices are in Canadian dollars, were checked on 22 December 2026 and don't update. The Brick's prices can vary by region.
- The furniture models are simplified shapes at the listed sizes, not the shops' own 3D models. A few small items have approximate sizes.
- This is an independent project, not affiliated with IKEA, The Brick, Roblox, Bloxburg or HomeByMe.
