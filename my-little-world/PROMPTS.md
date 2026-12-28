# My Little World: art prompts

Read this whole file before drawing. Draw only the batch you were asked for, then stop.

## Look at these files first (in this folder)
- `art-asal/lia_badan.png`: the APPROVED Lia. Her painting style is the style of every person and animal in this game.
- `p3.webp` (Ibu, mother), `p4.webp` (Ayah, father), `p5.webp` (Oyen the cat): the old chibi versions. Use them only for clothes, colours and identity, not for style.
- `home.webp`, `room.webp`, `mall.webp`: the rooms.

> Soft hand-painted digital watercolour, delicate fabric folds, gentle highlights, thin warm dark-brown outline, big shiny brown eyes, small nose, friendly smile, light blush. Not chibi, not anime, not 3D render, not photorealistic.

## Saving rules (every batch)
- Save as PNG in `my-little-world/art-asal/<file name>.png` on branch `main`. Do not edit, rename or delete any other file. Never touch code or existing `.webp` files.
- Upload the real PNG file itself. Never paste image data as text: a shortened tool output was once saved as an image and the file was destroyed.
- After uploading, download the file again from the repo and check that it opens and has the same size in bytes as your original. If it does not, or if you cannot upload binary files, do not commit it. Show me the PNG in the chat so I can download it.

---

# Part A: walking sheets

Lia herself is finished. She is a paper doll drawn in code (`patung.js`) so her clothes can be mixed. Her parts and clothes are drawn as loose pieces, see Part D. Never draw a walking sheet of her.

One PNG per sheet, 1536 x 1024 px landscape. A grid of **5 columns x 2 rows, 10 full-body poses**.

- The character is exactly the same size in all 10 poses: about 420 px from the top of the head to the soles. Feet stand on the same line within each row.
- At least 25 px of empty background between neighbouring poses and around the edges. Hair, hands, skirts and tails must not touch the next pose.
- Background: one flat solid colour edge to edge, the colour named in the table. MAGENTA is exactly #FF00FF, GREEN is exactly #00FF00. No gradient, grid lines, ground, shadow, dust, text or numbers. Never use the background colour on the character.
- Hands are empty. No bags, toys or props.
- Clothes, hair, colours and face stay identical in all 10 poses.

### Row 1: FRONT, face visible
Columns 1 to 4 are three-quarter front view, walking toward the BOTTOM-RIGHT, turned the same way as in `art-asal/rujukan/jalan_lia_0.png`.
1. STEP A: LEFT leg reaches forward with the heel down, RIGHT leg stretches back on its toes. Arms swing opposite to the legs.
2. PASS A: standing on the straight LEFT leg, RIGHT knee bent and passing beside it with the foot lifted. Arms close to the body.
3. STEP B: the opposite of column 1. RIGHT leg reaches forward, LEFT leg stretches back.
4. PASS B: the opposite of column 2. Standing on the RIGHT leg, LEFT knee bent and foot lifted.
5. STANDING: facing the viewer straight on, both feet flat, arms relaxed slightly out, like the last pose in row 1 of `art-asal/rujukan/jalan_lia_0.png`.

### Row 2: BACK, no face visible
Columns 1 to 4: the same four steps, three-quarter back view, walking toward the TOP-RIGHT. Column 5: standing still, seen from behind.

Columns 1 and 3 must clearly have a DIFFERENT leg in front. For long skirts, show the step through the shoes and the swing of the cloth. Never draw left-facing versions.

## Batch 1: family (`jalan_ibu_0` is DONE and approved. Match its style, size and grid)
Same painter as `lia_badan.png`. Adults are about 5 heads tall with a slightly large head, so faces stay readable when small. They must read as Lia's parents, about 35 years old. These files replace the old chibi versions with the same name. Use `art-asal/rujukan/jalan_lia_0.png` only for the grid, poses and spacing.
| File | Background | Character |
|---|---|---|
| `jalan_ibu_0` | MAGENTA | Ibu: mint tudung covering all hair and neck, mint baju kurung with coral and yellow flowers, matching long skirt, cream flat shoes. Warm, gentle face. Small steps |
| `jalan_ayah_0` | MAGENTA | Ayah: short dark hair, round glasses, moustache and short beard, cream shirt with one pocket, blue jeans, brown shoes. Kind, playful face. Relaxed steps |
| `jalan_oyen` | GREEN | Oyen, a plump orange tabby with cream belly, red bow and gold bell. Same 5 x 2 grid, but he walks on FOUR legs, about 250 px wide in every pose. Row 1, columns 1 to 4: a four-step walk cycle toward the BOTTOM-RIGHT, tail up. Row 1, column 5: sitting and facing the viewer, happy. Row 2, columns 1 to 4: the same walk from behind toward the TOP-RIGHT. Row 2, column 5: sitting, seen from behind |

## Check before saving each walking sheet
1. Exactly 10 separate poses, 5 columns x 2 rows, all the same size, none touching?
2. In columns 1 and 3, is a DIFFERENT leg in front?
3. Is column 5 a calm standing pose, and does row 2 show no face?
4. Do the clothes fit the body properly, and stay the same in every pose?
5. Is the background one flat colour?

If any answer is no, redo the sheet.

---

# Part B: conversation faces

One PNG per character, 1536 x 1024 px, exactly THREE bust portraits of the same person in one row, at least 40 px apart. Left: calm, small closed smile. Middle: very happy, open smile. Right: worried, small frown. Only the face changes. From the top of the head to mid-chest, facing the viewer. Same flat background rules as Part A.

## Batch 3
| File | Background | Character |
|---|---|---|
| `muka_ibu` | MAGENTA | Ibu, same face and clothes as the new `jalan_ibu_0.png` |
| `muka_ayah` | MAGENTA | Ayah, same face and clothes as the new `jalan_ayah_0.png` |

---

# Part C: buildings

One building per PNG, 1024 x 1024 px, flat background, at least 40 px of empty background on every side. No ground tile, people, animals, text or letters. Signs show pictures only.

Camera: 2:1 isometric view from above. Two walls visible. The FRONT wall with the door faces the BOTTOM-LEFT, the side wall faces the BOTTOM-RIGHT. Match the angle of `bandar/warung.webp`. Take the colours and decorations from `art-asal/rujukan_bandar.webp`.

## Batch 4
| File | Background | Building |
|---|---|---|
| `mall` | GREEN | The mall in the middle of `art-asal/rujukan_bandar.webp`: two storeys, cream walls, flower balconies, pink striped awning, glass doors, display windows with dresses, a round sign with a picture of a handbag. Clearly bigger than a house |
| `rumah_1` | GREEN | Lia's house on the left of `art-asal/rujukan_bandar.webp`: kampung house with red tiled roof, pink walls, green shutters, front porch with steps, hibiscus pots |

---

# Part D: paper dolls (Lia and the boy)

This part replaces every earlier version of Part D. Children drag loose clothes, hair, shoes and bags onto a doll, like a printed paper-doll set. The game then moves the doll's arms and legs to make it walk, so every piece is drawn ALONE.

## Style
> Original paper-doll illustration for children aged 5 to 10. Soft hand-painted digital watercolour, delicate fabric folds, stitching, lace and buttons, gentle highlights, thin warm dark-brown outline. Sweet friendly face with big shiny brown eyes, small nose, soft smile and light blush. Proportions of a young child, about 4 heads tall: slightly large head, slim simple body. Not chibi, not anime, not 3D render, not photorealistic.

- Everything is an original design. No film, cartoon or game characters, no costumes that copy a known princess or hero, no brand logos, no text or letters.
- Lia is a Malaysian girl of about 8: light tan skin, brown hair, brown eyes. She keeps her identity from `art-asal/rujukan/p0.webp`: brown bob, yellow star clip, cheerful smile. Only the painting style and proportions change.
- Dolls always wear a plain white short-sleeved T-shirt and plain light-grey knee-length shorts. This is the base layer under the clothes. Never draw a doll in underwear or swimwear.
- Clothes are modest and suitable for young children.

`art-asal/lia_badan.png` is approved. Her body, pose and size are the template for every piece below.

## The fixed pose (identical for every doll and every piece)
Facing the viewer straight on, standing. Head upright. Both arms straight, slanting outward and down at about 25 degrees from the body, open gap between arm and body, hands open. Legs straight, slightly apart, with a clear gap from the thighs to the feet. Feet pointing forward. No tilt, no turned hip.

## Rules for every sheet
- PNG, 1536 x 1024 px landscape unless stated. Flat #00FF00 background, also inside every opening (neck hole, between arm and body, between the legs, under the fringe). No shadow, grid line or text. No green close to #00FF00 on any piece.
- Pieces are at least 40 px apart and never touch.
- Clothes are EMPTY: no skin, body, head, hands, legs, hanger, mannequin or paper tabs. Front view, upright, never rotated or folded.
- Clothes are painted to fit `lia_badan.png` exactly: same shoulder width, sleeves slanting like her arms, trouser legs apart like her legs. 
- **Same scale as `lia_badan.png`:** shoulders, sleeves and trouser legs have the same size in pixels as on the doll. The easiest way: paint the piece on the doll, then remove the doll completely.
- 3 equal columns of 512 px. One piece per cell, on the centre line of its column like the doll. In sheets with 2 rows, each row is 512 px high.
- Saving rules at the top of this file apply.

## Batch D1: DONE (`lia_badan`)

## Batch D2: DONE (`gaun1`, approved: perfect fit. Use it as the reference for scale, position and quality)
**`gaun1`**, 3 columns x 1 row. Each dress sits at the same height in the image as it would on the doll in `lia_badan.png`:
1. `pinafor`: coral corduroy pinafore with front pocket and yellow buttons, joined with a white puff-sleeved blouse, hem just above the knee
2. `kurungbunga`: mint baju kurung with pink and yellow hibiscus, long sleeves to the wrist, joined with its matching long skirt to the ankles
3. `puteri`: original lavender party gown, short sleeves, layered skirt to the ankles, big bow, tiny white flowers

## Batches D3 to D8 (approved to draw)
Draw the files in the order of the table, one image at a time. Upload each one before starting the next.

Wigs, tudung and headwear are sized for the head in `lia_badan.png`. Wigs never include clips or ribbons.
| Batch | File | Grid | Pieces, in order |
|---|---|---|---|
| D3 | `rambut1` | 3 x 2 | brown wigs: the same bob WITHOUT the star clip, short, long straight, two pigtails, ponytail, two buns |
| D3 | `rambut2` | 3 x 2 | brown wigs: long wavy, curly, side braid. Then headwear: tudung mint, tudung rose, tudung soft yellow |
| D4 | `gaun2` | 3 x 1 | pink polka-dot dress with white collar, watermelon dress, star pyjamas (top and trousers joined) |
| D4 | `gaun3` | 3 x 1 | original teal ball gown, school uniform (white blouse, navy pinafore), denim dungarees with striped shirt |
| D5 | `atas1` | 3 x 2 | star T-shirt, yellow sports shirt, striped long-sleeved shirt, sailor blouse, heart T-shirt, cat T-shirt |
| D5 | `atas2` | 3 x 2 | blue floral kurung top, green kebaya, puff-sleeved blouse, knitted sweater, hoodie, checked shirt |
| D5 | `luar` | 3 x 2 | open denim jacket, open cardigan, yellow raincoat, open pink bomber jacket, knitted vest, open lace cardigan |
| D6 | `bawah1` | 3 x 2 | jeans, navy track pants, orange shorts, purple trousers, cargo trousers, denim shorts |
| D6 | `bawah2` | 3 x 2 | coral skirt, checked skirt, tutu, batik long skirt, blue floral long skirt, tiered skirt |
| D7 | `kasut1` | 3 x 2 | shoes in PAIRS, front view, exactly as far apart as the doll's feet: yellow, white sneakers, red sneakers, ballet, bunny slippers, rain boots |
| D7 | `aksesori` | 3 x 2 | star clip, bow, hibiscus, tiara, straw hat, cat headband |
| D7 | `beg` | 3 x 2 | pink sling bag, blue backpack, cat bag, woven basket, beret, round glasses |
| D8 | `budak_badan` | 3 x 1 | a boy of about 8, exactly the same height, pose and shoulder width as Lia: complete doll without hair, short black wig, doll wearing the wig |
| D8 | `budak1` | 3 x 2 | polo shirt, dinosaur T-shirt, checked shirt, teal baju Melayu top, cargo shorts, teal baju Melayu trousers |

## Check before saving
1. Is every piece the same scale as the doll in `lia_badan.png`?
2. Are there green gaps between sleeves and body, and between trouser legs?
3. Are the clothes empty, upright and modest?
4. If a piece is laid on the doll, do the neck, shoulders, sleeves and legs line up, and do dresses fully hide the white T-shirt and grey shorts?
5. Is the design original, with no known character?
