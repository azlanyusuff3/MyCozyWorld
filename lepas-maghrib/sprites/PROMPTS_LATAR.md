# Lepas Maghrib: drinks, places, props, icons (for ChatGPT)

**Your job:** generate every sheet still marked `[ ]` and commit it to `lepas-maghrib/sprites/sheets/` on `main`. These are the last pictures the game needs.

## Rules

1. One PNG per sheet, exact file name, landscape 1536x1024, in table order. One commit per sheet: `Lepas Maghrib art: <file name>`. Mark `[x]` in the same commit.
2. Look at `sheets/makcik.png`, `sheets/f_satay.png` and `sheets/f_bekas1.png` first. Everything must look like it belongs in the same world as those.
3. Check each sheet against the checklist before committing. If it fails, regenerate it.
4. Only touch files inside `lepas-maghrib/sprites/`. Do not edit code or `sw.js`.
5. Do not fake a sheet by drawing shapes with code or recolouring another sheet. If image generation or committing is not available, stop and say so.
6. Original designs only. No logos, no brand names, no readable text anywhere. Sign boards stay blank, the game writes the words itself.

## Style (put this at the start of every prompt)

> High quality stylized 3D render for a cute Malaysian night market game, chibi vinyl-toy world: slightly chunky rounded shapes, rich warm colours, realistic materials (wood grain, fabric, metal, glass), glossy highlights, warm key light from the upper left. No text, no logos, no people, no hands.

## Type A: six items on magenta

> Landscape 1536x1024, exactly 6 separate items in a 3 columns x 2 rows grid, each centred in its own 512x512 cell with clear space around it. Flat solid pure magenta #FF00FF background everywhere, no shadows on the background, no gradient, no grid lines. No pink or purple in the items, nothing cropped or touching a cell edge. Items, left to right, top row then bottom row: ITEMS

| Done | File | Camera | ITEMS |
|---|---|---|---|
| [x] | `f_air.png` | looking down about 25 degrees from the front | (1) tall clear plastic drink cup, empty; (2) the SAME cup, same size, angle and position, full to just below the rim with ruby red rose syrup drink and ice cubes; (3) the SAME cup full of bright orange drink with ice cubes; (4) the SAME cup full of light green honeydew drink with ice cubes; (5) topping only, no cup: a red and white striped straw leaning right with a lime slice beside it, placed where they would sit at the top of the cup; (6) a glossy red puddle of spilled syrup drink with two ice cubes |
| [x] | `f_balang.png` | looking down about 25 degrees from the front | (1) big round clear drink dispenser jar with wooden base, metal lid and small tap at the front, full of ruby red syrup drink, ice and lime slices; (2) the SAME jar full of orange drink with orange slices; (3) the SAME jar full of light green honeydew drink with melon balls; (4) round wooden coaster tray, empty; (5) small wooden crate full of limes and oranges; (6) neat stack of empty clear plastic cups |
| [x] | `p_jiran.png` | straight from the front at eye level | six different night market stalls, same width (about 460 px) and same ground line, each with striped canopy, wooden counter full of its food, two glowing lanterns, a blank sign board on the counter front: (1) burgers, blue and cream canopy; (2) drinks in jars, green and cream canopy; (3) satay, orange and cream canopy; (4) noodle soup bowls, red and cream canopy; (5) cut fruit, yellow and cream canopy; (6) fried snacks, teal and cream canopy |
| [x] | `p_prop.png` | straight from the front, slightly from above | (1) wide red and cream striped market canopy with scalloped front edge, no poles, no stall; (2) green round plastic stool; (3) cute cream and orange food van, three-quarter view facing right; (4) small retro red radio with antenna; (5) big round cream ceramic hen money box with a coin slot, facing the viewer; (6) one white and orange city train carriage, exact side view, glowing windows, about 480 px wide |
| [x] | `ikon1.png` | three-quarter view, each item fills about 380 px | (1) black frying pan; (2) bright orange flame; (3) string of colourful glowing light bulbs; (4) green plastic stool; (5) red and cream striped canopy; (6) cream and orange food van |
| [x] | `ikon2.png` | three-quarter view, each item fills about 380 px | (1) retro red radio; (2) open toolbox with hammer and spanner; (3) white chef hat with wooden spoon; (4) small cute wooden kampung house; (5) teal cash machine with a cream hen on top, blank screen; (6) orange and cream megaphone |

For `f_air.png` and `f_balang.png`: paint the clear plastic and glass with an **opaque** pale ice-blue tint and white highlights. The magenta must NOT show through it.

## Type B: full scenes (no magenta)

> Landscape 1536x1024, one full-bleed background painting, edge to edge. Straight-on camera at eye level, horizon exactly 60 percent down from the top. The main building is centred and fits inside the middle 45 percent of the width, because phones only see the middle. Soft and slightly low in contrast so characters in front stand out. Just after sunset: deep indigo sky at the top blending to purple, rose and warm orange at the horizon, a few stars and soft clouds. No people, no market stalls, no vehicles. SCENE

| Done | File | SCENE |
|---|---|---|
| [x] | `bg_padang.png` | two-storey Malaysian school building with red roof and warm lit windows, flagpole with no flag, rain trees on both sides, the bottom 40 percent is an empty dusk field and paved lane |
| [x] | `bg_surau.png` | small white neighbourhood mosque with teal dome, one minaret and warm lit arched windows, coconut trees on both sides, the bottom 40 percent is an empty paved village lane |
| [x] | `bg_lrt.png` | elevated concrete city train track crossing the whole width at 32 percent down from the top, no train on it, apartment blocks with lit windows behind, the bottom 40 percent is an empty paved lane under the track |
| [x] | `bg_bank.png` | cosy small bank lobby instead of the outdoors: cream wall, wooden floor, warm lamps, potted plants, one teal cash machine in the exact centre with a blank mint green glowing screen and a blank yellow sign board, a flat empty shelf on top of the machine |

## Type C: dreams being built (four stages on magenta)

> Landscape 1536x1024, exactly 4 pictures in a 2 columns x 2 rows grid, each centred in its own 768x512 cell with clear space around it. Flat solid pure magenta #FF00FF background everywhere, no shadows on the background. No pink or purple in the items. The SAME place in four stages of progress: same camera from the front and slightly above, same width (about 640 px), same ground line and position in every cell. Nothing cropped or touching a cell edge. Stages, left to right, top row then bottom row: STAGES

| Done | File | STAGES |
|---|---|---|
| [x] | `d_kampung.png` | Malay wooden kampung house on stilts on a small grass island: (1) grass, stilts and timber stack; (2) floor, stairs and bare wall frame; (3) walls and windows, roof half done; (4) finished with red roof, lit windows, flower pots and two trees |
| [x] | `d_tunang.png` | outdoor engagement stage: (1) low cream platform with bare wooden frame; (2) cream draped backdrop added; (3) long table with cloth and flower arch added; (4) finished with golden gift trays, cake, ring box, flowers and lanterns |
| [x] | `d_kahwin.png` | Malay wedding dais: (1) red carpeted platform with bare frame; (2) cream and gold draped backdrop added; (3) wide golden two-seat throne sofa added; (4) finished with flower arch, lanterns and flower stands. The sofa stays EMPTY and clearly visible in the centre, the game places the couple there |
| [x] | `d_teres.png` | row of three double-storey Malaysian terrace houses, the middle one is the player's: (1) concrete base and pillars; (2) ground floor walls; (3) upper floor, roof half done; (4) finished, middle house in warm yellow with orange roof, lit windows, gate, plants and a small blue car |
| [x] | `d_banglo.png` | modern Malaysian bungalow on a green lawn: (1) concrete base and pillars; (2) ground floor walls; (3) upper floor, roof half done, empty pool; (4) finished cream bungalow with dark blue roof, lit windows, blue swimming pool, garden lights and trees |

## Checklist for every sheet

- Exact size, exact number of items, one per cell, nothing cropped or touching an edge
- Type A and C: flat #FF00FF background, no shadow, no pink or purple, magenta does not show through glass
- Cups 1 to 4 have the same outline, size and position. So do jars 1 to 3
- Type C: the same place, width and ground line in all four stages
- No text, no logos, no people
- Looks at home next to `makcik.png` and `f_satay.png`

If Python with Pillow and numpy is available: `python3 lepas-maghrib/sprites/latar.py`
