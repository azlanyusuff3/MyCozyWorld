# Cozy Robo: arena backgrounds and logo (for ChatGPT)

**Your job:** generate every file still marked `[ ]` below and commit it to `cozy-robo/seni/sheets/` on `main`.

## Rules

1. Open `cozy-robo/seni/rujukan/robot.png` first. These four robots will stand and fight in front of your backgrounds. Use the actual image as the reference input for every picture, not only a text description. Match its render style: chunky toy-like 3D machinery, painted metal, bolts, worn edges, warm key light from the upper left.
2. Make one picture per row, in table order, with the exact file name.
3. Never draw the four robots, or any other large character, inside a background.
4. Check every picture against the checklist before committing. If it fails, regenerate it. Never commit a picture that fails.
5. Commit after each picture: `Cozy Robo art: <file name>`. Change `[ ]` to `[x]` in the same commit.
6. Only touch files inside `cozy-robo/seni/`. Do not edit code, `sw.js`, `atlas.webp` or any other game. Claude cuts the pictures and connects them to the game.
7. Do not fake a picture by drawing shapes with code. If image generation or committing is not available, stop and say so.
8. Everything must be an original design. No characters, logos or brands from any existing cartoon, game or company.

## Prompt A: arena background (replace SCENE with the text from the table)

> Create a wide 2D fighting-game arena background, landscape 1536x1024. Use the attached robot picture only as the style reference: same chunky toy-like 3D render look, painted metal, bolts and worn edges, warm key light from the upper left. Do NOT draw those robots.
>
> SCENE
>
> Camera: straight side view at eye level, like a stage. No tilt, no fisheye. The ground is one flat, empty fighting floor that runs across the full width from the left edge to the right edge. The back edge of the floor is a perfectly horizontal line exactly 70% of the way down the picture (y = 717). Everything below that line is only floor, seen at a shallow angle, with no objects standing on it.
>
> Composition: the middle 60% of the picture, from y = 330 to y = 717, must stay calm and lower in contrast, because two colourful robots (yellow, green, red, rust brown) fight there. Put the biggest and brightest objects near the left and right sides and high up. Slightly soft background focus, clear dark-to-light depth between far, middle and near layers. The top 15% is only sky or dark ceiling, because the health bars sit there.
>
> No people, no large robots, no text except where the scene asks for it, no logos, no watermark, no border, no user interface.

| Done | File | SCENE |
|---|---|---|
| [x] | `arena_bengkel.png` | A kampung robot repair workshop at dusk in Malaysia. Corrugated zinc roof in rust red, blue-grey zinc walls, an open roller shutter with warm orange light, spanners and gears hanging inside. Stacks of crushed old cars on the far left and right, old tyres, a string of warm light bulbs across the top, coconut palm silhouettes, a big low moon, purple to orange sky. A low row of tiny junk robots with glowing eyes watches from behind a tyre barrier at the back edge of the floor, each no taller than 60 pixels. Packed dirt floor with a few oil stains. |
| [ ] | `arena_pelabuhan.png` | A container port at night after rain. Tall stacks of shipping containers in teal, dark orange and navy on the left and right, two huge gantry cranes high up with small white and red lights, one container hanging from a cable near the top right, dark sea and distant city lights in the middle. Wet concrete floor with soft blue and orange reflections and faded yellow painted lines. Cool blue night with warm lamp pools. |
| [ ] | `arena_kilang.png` | Inside an abandoned robot factory. Rows of idle orange robotic assembly arms on the left and right, a stopped conveyor belt at the back carrying small unfinished robot parts, big slow ventilation fans high on the wall with sun rays and dust coming through, thick pipes with a little steam, green moss and small plants growing through cracks. Worn steel plate floor with rivets and faint hazard stripes only along the back edge. Warm late-afternoon light. |

## Prompt B: logo

> Create a game logo that reads exactly "COZY ROBO" on two lines: COZY on top, ROBO below and larger. Landscape 1536x1024. Use the attached robot picture as the style reference: chunky rounded 3D letters built like painted robot armour, warm yellow metal with orange shaded sides, visible bolts, panel lines, small scratches and a thick dark navy outline. The first O of ROBO is a round robot eye lens with a soft blue glow. The last O of ROBO is a coiled steel spring ring. A small drill tip pokes out behind the top right, and a small spanner sits behind the lower left. Cheerful and tough, readable at small size.
>
> Perfect spelling: C-O-Z-Y and R-O-B-O. No other text, no characters, no watermark. The logo is centred with clear space on all sides and nothing touches the picture edge. Flat solid pure magenta #FF00FF background with no gradient, no shadow and no glow on the background. No pink, purple or magenta on the logo itself.

| Done | File |
|---|---|
| [ ] | `logo.png` |

## Checklist: arenas

- Exactly 1536x1024
- Back edge of the floor is straight and horizontal at y = 717, the full width, nothing standing below it
- Middle area is calm: a yellow, green, red or brown robot would still stand out
- Top 15% is empty sky or ceiling
- No large characters, no readable brand names, no watermark
- The three arenas look clearly different from each other at a glance

## Checklist: logo

- Spelling is exactly COZY ROBO
- Background is flat #FF00FF with no glow or shadow bleeding into it
- Nothing is cropped
- Still readable when shrunk to 300 pixels wide
