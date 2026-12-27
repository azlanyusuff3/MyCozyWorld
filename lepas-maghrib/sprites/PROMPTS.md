# Lepas Maghrib: gambar pelanggan (untuk ChatGPT)

**Your job:** generate the 9 missing character sheets below and commit them to `lepas-maghrib/sprites/sheets/` on `main`.

## Rules

1. Open `lepas-maghrib/sprites/sheets/makcik.png` first. It is the finished style reference. Use the actual image as the reference input for every sheet, not only a text description.
2. Make one sheet per character, in the order of the table. One PNG per character, exact file name.
3. Do not redraw or replace `makcik.png`.
4. Check every sheet against the checklist before committing. If it fails, regenerate it. Never commit a sheet that fails.
5. Commit after each sheet: `Lepas Maghrib art: <file name>`. Change `[ ]` to `[x]` in the table in the same commit.
6. Only touch files inside `lepas-maghrib/sprites/`. Do not edit any code, `sw.js`, or other games. Claude cuts the sheets and connects them to the game.
7. Do not fake a sheet by recolouring the makcik or by drawing shapes with code. If image generation or committing is not available, stop and say so.

## Prompt (replace CHARACTER with the text from the table)

> Using the attached makcik sheet as the exact style reference, create a NEW character with the same 6 poses, same order, same chibi proportions (2.5 heads tall, very big round head), same smooth vinyl-toy 3D render look, same warm light from the upper left, same scale and same foot position.
>
> New character: CHARACTER
>
> Layout: landscape 1536x1024, 3 columns x 2 rows, each figure centred inside its own 512x512 cell with clear space around it, full body, nothing cropped or touching a cell edge. Top row, facing the camera: (1) standing with a gentle smile; (2) very happy, laughing, both hands raised; (3) annoyed, frowning, arms crossed. Bottom row: (4) facing the camera, smiling, both empty hands held forward to receive food; (5) side view facing RIGHT, walking, one leg forward; (6) side view facing RIGHT, walking, the other leg forward.
>
> Identical face, outfit, colours and size in all 6 cells. Clear exaggerated expressions that read at very small size. Flat solid pure magenta #FF00FF background, no shadows, no gradient, no grid lines, no text, no logos, no props. No pink, purple or magenta on the character. Original design, not based on any existing character or real person.

## Characters

| Done | File | CHARACTER |
|---|---|---|
| [x] | `makcik.png` | Style reference, finished |
| [x] | `budak.png` | a Malay schoolboy about 9, short black hair, yellow t-shirt, navy shorts, white sneakers |
| [x] | `kakak.png` | a young Malay woman, mint green tudung, cream blouse, long brown skirt, brown shoes |
| [ ] | `pakcik.png` | an elderly Malay man, white kopiah, white moustache, blue checked shirt, brown sarong, sandals |
| [ ] | `abang.png` | a young Malay man, spiky black hair, plain blue sports jersey, dark grey jeans, white sneakers |
| [ ] | `uncle.png` | a Chinese Malaysian uncle, balding with grey side hair, round glasses, green polo shirt, khaki shorts, sandals |
| [ ] | `aunty.png` | an Indian Malaysian aunty, black hair in a bun, red saree with gold trim, gold bangles |
| [ ] | `rider.png` | an Indian Malaysian delivery rider, open-face orange helmet, plain orange jacket, black trousers, black shoes |
| [ ] | `adik.png` | a Chinese Malaysian girl about 7, black hair in two pigtails, bright yellow dress, white shoes |
| [ ] | `cikgu.png` | a Malay female teacher, light blue tudung, glasses, navy baju kurung with small white flowers, black shoes |

## Checklist for every sheet

- Exactly 6 figures, one per cell, none touching each other or an edge
- Same face, clothes and size in all 6
- Order matches: smile, happy, annoyed, receive, walk, walk
- Both walking figures face RIGHT and have different legs forward
- Two arms, two hands, normal fingers, hands empty
- Background is flat #FF00FF with no shadow under the feet
- No text, no logo, no pink or purple on the character
- Next to `makcik.png` it looks like the same family

If Python with Pillow, numpy and scipy is available: `python3 lepas-maghrib/sprites/build.py --semak`
