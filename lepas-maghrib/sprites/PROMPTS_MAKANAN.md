# Lepas Maghrib: food art (for ChatGPT)

**Your job:** generate every sheet still marked `[ ]` and commit it to `lepas-maghrib/sprites/sheets/` on `main`.

The game stacks these pictures: a base (raw, cooked, burnt), then toppings on top of it. So size, angle and centre must match exactly.

## Rules

1. One PNG per sheet, exact file name, in table order. One commit per sheet: `Lepas Maghrib art: <file name>`. Mark `[x]` in the same commit.
2. Check each sheet against the checklist before committing. If it fails, regenerate it.
3. After `f_apam.png` is accepted, use that actual image as the style, angle and size reference for all other sheets.
4. Only touch files inside `lepas-maghrib/sprites/`. Do not edit code or `sw.js`.
5. Do not fake a sheet by drawing shapes with code or recolouring another sheet. If image generation or committing is not available, stop and say so.

## Prompt (replace ITEMS with the list from the table)

> Game asset sheet for a Malaysian night market cooking game. Delicious, high quality stylized 3D render matching a cute chibi vinyl-toy world: rich appetising colours, glossy highlights, realistic food texture, slightly chunky shapes, warm key light from the upper left.
>
> Landscape 1536x1024, exactly 6 separate items in a 3 columns x 2 rows grid, each centred in its own 512x512 cell with clear space around it. Flat solid pure magenta #FF00FF background everywhere, no shadows on the background, no gradient, no grid lines.
>
> Every item uses the SAME camera: looking down at about 40 degrees from the front, so round things look like wide ovals. Items described as "base" have the same width (about 400 px), same angle and same centre in every cell.
>
> Items, left to right, top row then bottom row: ITEMS
>
> "Topping only" means the topping floating by itself on magenta, spread in the same oval area as the base, with no plate, pan or base under it, and magenta visible between the pieces.
>
> No text, no logos, no hands, no pink or purple in the items, nothing cropped or touching a cell edge.

## Sheets

| Done | File | ITEMS |
|---|---|---|
| [x] | `f_apam.png` | (1) base: round raw apam balik pancake, pale cream batter with tiny bubbles, plain; (2) base: same pancake cooked golden brown with honeycomb holes and thin crispy edge, plain; (3) base: same pancake burnt black and cracked; (4) topping only: crushed roasted peanuts with sugar; (5) topping only: bright yellow sweet corn kernels; (6) round black cast-iron pancake pan, empty, short wooden handle pointing toward the viewer |
| [x] | `f_satay.png` | (1) base: four raw marinated chicken satay skewers side by side, meat at the top, bamboo sticks pointing toward the viewer; (2) base: same four skewers grilled, caramelised brown with char marks and glossy glaze; (3) base: same four skewers burnt black; (4) topping only: thick glossy orange-brown peanut sauce poured over the meat area, crushed peanuts in it; (5) topping only: cucumber slices and white ketupat rice cubes in a row; (6) small black charcoal grill box with glowing embers and metal bars, empty |
| [x] | `f_ckt.png` | (1) base: round mound of pale raw flat rice noodles with bean sprouts and chives; (2) base: same mound stir-fried glossy dark brown with wok char; (3) base: same mound burnt black; (4) topping only: four cooked curled orange prawns; (5) topping only: pieces of yellow and white scrambled egg; (6) round black wok, empty, wooden handle pointing toward the viewer |
| [ ] | `f_lekor.png` | (1) base: six raw pale grey-beige fish sausage sticks (keropok lekor) laid side by side; (2) base: same sticks deep fried crispy golden brown; (3) base: same sticks burnt black; (4) topping only: zigzag drizzle of glossy red chilli sauce; (5) topping only: zigzag drizzle of creamy white mayonnaise; (6) round black pot of bubbling golden cooking oil with two small side handles |
| [ ] | `f_gunting.png` | (1) base: one large flat raw battered chicken cutlet, pale; (2) base: same cutlet deep fried, very crispy golden crumbs; (3) base: same fried cutlet cut into five strips with small gaps, juicy white meat showing; (4) base: same cutlet burnt black; (5) topping only: fine red chilli powder sprinkle; (6) topping only: orange-yellow cheese powder sprinkle |
| [ ] | `f_nasi.png` | (1) base: round light blue plate lined with banana leaf, a dome of white rice at the back, front half empty; (2) one glossy brown fried chicken drumstick; (3) one fried egg with crispy edge; (4) small heap of green vegetables with carrot; (5) ceramic bowl full of fried chicken drumsticks; (6) ceramic bowl full of fried eggs |
| [ ] | `f_kuih.png` | (1) base: round shallow woven food tray lined with banana leaf, empty; (2) two pieces of kuih seri muka, green custard layer on white glutinous rice; (3) two golden karipap curry puffs with braided edge; (4) three green onde-onde balls covered with white grated coconut; (5) ceramic bowl full of seri muka pieces; (6) ceramic bowl full of karipap |
| [ ] | `f_bekas1.png` | six identical cream ceramic bowls, same size, each full of: (1) crushed roasted peanuts; (2) sweet corn kernels; (3) glossy red chilli sauce with a small spoon; (4) creamy white mayonnaise with a small spoon; (5) orange-brown peanut satay sauce with a small spoon; (6) cucumber slices and white ketupat rice cubes |
| [ ] | `f_bekas2.png` | six identical cream ceramic bowls, same size, each full of: (1) red chilli powder; (2) orange-yellow cheese powder; (3) cooked orange prawns; (4) raw eggs in brown shells; (5) mixed green vegetables with carrot; (6) green onde-onde balls with grated coconut |

Air balang is already finished in 3D and needs no picture.

## Checklist for every sheet

- Exactly 6 items, one per cell, nothing cropped or touching an edge
- Every item seen from the same angle, about 40 degrees from above
- Raw, cooked and burnt have the same outline, size and position
- Toppings have no plate, pan or food under them
- Flat #FF00FF background, no shadow, no pink or purple in the food
- No text, no hands
- Looks delicious, and looks at home next to `makcik.png`

If Python with Pillow, numpy and scipy is available: `python3 lepas-maghrib/sprites/makanan.py --semak`
