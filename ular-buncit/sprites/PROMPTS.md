# Ular Buncit: art prompts (for ChatGPT)

**Your job:** generate every image still marked `[ ]` below and commit it to `ular-buncit/sprites/sheets/` on `main`.

## Rules

1. Open `ular-buncit/sprites/contoh.png` first. It is the LAYOUT guide: it shows what goes in each cell and which way it faces. Follow its layout and direction exactly, but paint far nicer than it. It is not the style target.
2. Make `pandan.png` first. Once it passes, use the actual `pandan.png` image as the style reference for every other image.
3. One PNG per row, exact file name. Check it against the checklist before committing. Never commit one that fails.
4. Commit after each image: `Ular Buncit art: <file name>`. Change `[ ]` to `[x]` in the same commit.
5. Only touch files inside `ular-buncit/sprites/`. Do not edit code, `sw.js` or other games. Claude cuts the sheets and connects them.
6. Do not fake an image by recolouring another one or drawing shapes with code. If image generation or committing is not available, stop and say so.

## Style (use in every prompt)

> Super cute, chubby, squishy kawaii toy look, like soft glossy jelly candy. Rounded shapes, big sparkling eyes, tiny happy mouth, rosy cheeks, soft light from the upper left, clean dark coloured outline, bright cheerful pastel colours. Must read clearly at 50 pixels. Original design, not based on any existing character. No text, no watermark.

## A. Snakes: 8 sheets

> [STYLE] A sprite sheet of parts for one cute snake seen from DIRECTLY ABOVE (top-down view), exactly like the layout guide. Landscape 1536x1024, 3 columns x 2 rows, one part centred in each 512x512 cell, clear space around it, nothing touching a cell edge. Flat solid pure magenta #FF00FF background, no shadows, no grid lines.
>
> The snake FACES RIGHT in every head cell: mouth at the right side, back of the head at the left, one eye in the upper half and one eye in the lower half, symmetrical top to bottom.
>
> Top row: (1) round head, eyes open, happy smile; (2) the same head, mouth wide open ready to eat; (3) the same head, dizzy with spiral eyes. Bottom row: (4) one plain round body ball in colour A, a perfect circle with NO outline and no face; (5) the same body ball in colour B; (6) the same head as cell 1 with eyes happily closed.
>
> All four heads are identical in size, shape and colour. No body or neck attached to the heads.
>
> The snake: SNAKE

| Done | File | SNAKE |
|---|---|---|
| [x] | `pandan.png` | fresh pandan green (A), pale lime cream (B), a tiny two-leaf sprout at the back of the head |
| [x] | `oren.png` | juicy orange (A), light peach (B), a small green orange-leaf at the back of the head |
| [x] | `lebah.png` | honey yellow (A), chocolate brown (B), two short bee antennae with round tips |
| [x] | `awan.png` | sky blue (A), fluffy white (B), a small white cloud tuft at the back of the head |
| [x] | `laut.png` | turquoise (A), pale aqua (B), small rounded fins on both sides of the head |
| [x] | `koko.png` | milk chocolate brown (A), cream (B), two small round bear ears |
| [x] | `panda.png` | white (A), charcoal (B), black round panda ears and black eye patches |
| [ ] | `naga.png` | warm red (A), gold (B), two small golden dragon horns, tiny golden whiskers |

## B. Food and flowers: 3 sheets

> [STYLE] Landscape 1536x1024, 3 columns x 2 rows, one item centred in each 512x512 cell, similar sizes, nothing touching a cell edge. Flat solid pure magenta #FF00FF background, no shadows. Items: ITEMS

| Done | File | ITEMS |
|---|---|---|
| [ ] | `makan_besar.png` | with tiny happy faces: (1) strawberry; (2) frosted donut, no face; (3) chocolate chip cookie; (4) watermelon slice; (5) green onde-onde ball covered in coconut; (6) egg tart |
| [ ] | `makan_kecil.png` | very simple, no faces: (1) red berry; (2) yellow star candy; (3) blue gumball; (4) lavender jelly bean; (5) orange star candy; (6) white marshmallow |
| [ ] | `hiasan.png` | seen from directly above, flat garden decorations, no faces: (1) white daisy; (2) coral flower; (3) yellow flower; (4) lavender flower; (5) clover; (6) red mushroom cap with white dots |

## C. Whole pictures

| Done | File | Prompt |
|---|---|---|
| [ ] | `tanah.png` | Square 1024x1024, no magenta. Soft mint-green grass seen from directly above, painted, very low contrast, calm and even everywhere, tiny grass tufts, no flowers, no objects, no paths, no dark corners. It sits behind the game, so it must stay quiet. |
| [ ] | `logo.png` | Landscape 1536x1024, flat #FF00FF background. Game logo with the exact words "ULAR BUNCIT" on two lines, chubby bouncy bubble letters in butter yellow with a thick dark plum outline, the green pandan snake curling around the letters with a round full belly. Only those two words. (This is the only image with text.) |
| [ ] | `card.png` | Square 1024x1024, no magenta, no text. The green pandan snake with a big round full belly and a small gold crown, happily about to eat a strawberry, other cute snakes peeking from the edges, sunny mint garden. Keep the main snake in the middle. |

## Checklist

- 6 parts, one per cell, none touching an edge
- Snake heads face RIGHT, seen from above, all the same size
- Body balls are perfect circles with no outline and no face
- Background is flat #FF00FF with no shadow
- No pink, purple or magenta near #FF00FF on any item (soft lavender and coral are fine)

If Python with Pillow and numpy is available: `python3 ular-buncit/sprites/build.py --semak`
