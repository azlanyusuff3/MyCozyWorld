# My Little World: art prompts

Read this whole file before drawing. Draw only the batch you were asked for, then stop.

## Look at these files first (same folder)
- `art-asal/rujukan/jalan_lia_0.png`: the APPROVED walking sheet of Lia. Match its style, size, grid and quality. `art-asal/rujukan/walk0.webp` shows her turned three-quarter.
- `p3.webp` is Ibu (mother), `p4.webp` is Ayah (father), `p5.webp` is Oyen the cat.
- `home.webp`, `room.webp`, `mall.webp`: the painting style of the rooms.

Every new drawing must look like it was made by the same artist as these files.

> Cute chibi storybook game character, big round head and small body (about 2.5 heads tall for Lia, about 3 heads tall for adults), simple dark-brown oval eyes, small open smile, soft blush, clean smooth shading, thick even dark-brown outline (#351811). Not pixel art, not anime, not 3D render, not photorealistic.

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
Columns 1 to 4 are three-quarter front view, walking toward the BOTTOM-RIGHT, turned the same way as in `jalan_lia_0.png`.
1. STEP A: LEFT leg reaches forward with the heel down, RIGHT leg stretches back on its toes. Arms swing opposite to the legs.
2. PASS A: standing on the straight LEFT leg, RIGHT knee bent and passing beside it with the foot lifted. Arms close to the body.
3. STEP B: the opposite of column 1. RIGHT leg reaches forward, LEFT leg stretches back.
4. PASS B: the opposite of column 2. Standing on the RIGHT leg, LEFT knee bent and foot lifted.
5. STANDING: facing the viewer straight on, both feet flat, arms relaxed slightly out, exactly like the last pose in row 1 of `jalan_lia_0.png`.

### Row 2: BACK, no face visible
Columns 1 to 4: the same four steps, three-quarter back view, walking toward the TOP-RIGHT. Column 5: standing still, seen from behind.

Columns 1 and 3 must clearly have a DIFFERENT leg in front. For long skirts, show the step through the shoes and the swing of the cloth. Never draw left-facing versions.

## Batch 1: family (stop after `jalan_ibu_0` and wait for approval)
| File | Background | Character |
|---|---|---|
| `jalan_ibu_0` | MAGENTA | Ibu exactly as in `p3.webp`: mint tudung, mint floral baju kurung and matching long skirt, cream shoes. Small gentle steps |
| `jalan_ayah_0` | MAGENTA | Ayah exactly as in `p4.webp`: short dark hair, round glasses, moustache and small beard, cream shirt with one pocket, blue jeans, brown shoes. Relaxed steps |
| `jalan_oyen` | GREEN | Oyen the orange cat as in `p5.webp`, with a red bow and gold bell. Same 5 x 2 grid, but he walks on FOUR legs, about 260 px wide in every pose. Row 1, columns 1 to 4: a four-step walk cycle toward the BOTTOM-RIGHT, tail up. Row 1, column 5: sitting and facing the viewer, exactly like `p5.webp`. Row 2, columns 1 to 4: the same walk from behind toward the TOP-RIGHT. Row 2, column 5: sitting, seen from behind |

## Batch 2: neighbours, redrawn in the same chibi style as Ibu and Ayah
| File | Background | Character |
|---|---|---|
| `jalan_senah` | GREEN | Mak Cik Senah, about 58, short and plump, motherly. Mustard-yellow tudung, coral baju kurung with tiny flowers, matching long skirt, cream apron, brown sandals. Colours as in `bandar/muka_senah_0.webp` |
| `jalan_abu` | MAGENTA | Pak Abu, about 68, thin, slightly stooped. Dark songkok, grey moustache, cream baju Melayu top, green checked kain pelikat to the ankles, sandals. Colours as in `bandar/muka_abu_0.webp` |
| `jalan_aina` | MAGENTA | Cikgu Aina, about 26, teacher. Pale peach tudung, mint-green baju kurung with matching long skirt, brown flat shoes. Colours as in `bandar/muka_aina_0.webp` |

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
| `muka_ibu` | MAGENTA | Ibu, clothes as in `p3.webp` |
| `muka_ayah` | MAGENTA | Ayah, clothes as in `p4.webp` |
| `muka_senah` | GREEN | Mak Cik Senah, matching `jalan_senah` |
| `muka_abu` | MAGENTA | Pak Abu, matching `jalan_abu` |
| `muka_aina` | MAGENTA | Cikgu Aina, matching `jalan_aina` |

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

## The fixed pose (identical for every doll and every piece)
Facing the viewer straight on, standing. Head upright. Both arms straight, slanting outward and down at about 25 degrees from the body, open gap between arm and body, hands open. Legs straight, slightly apart, with a clear gap from the thighs to the feet. Feet pointing forward. No tilt, no turned hip.

## Rules for every sheet
- PNG, 1536 x 1024 px landscape unless stated. Flat #00FF00 background, also inside every opening (neck hole, between arm and body, between the legs, under the fringe). No shadow, grid line or text. No green close to #00FF00 on any piece.
- Pieces are at least 40 px apart and never touch.
- Clothes are EMPTY: no skin, body, head, hands, legs, hanger, mannequin or paper tabs. Front view, upright, never rotated or folded.
- Clothes are painted to fit `lia_badan.png` exactly: same shoulder width, sleeves slanting like her arms, trouser legs apart like her legs. All pieces in one sheet share one scale.
- Saving rules at the top of this file apply.

## Batch D1: the doll (one image, then stop and wait for approval)
**`lia_badan`**, 3 columns, all at the same scale:
1. The complete doll in the fixed pose, bare feet, base layer, with NO hair: a smooth plain scalp like a paper doll waiting for a wig. No star clip.
2. Her brown bob wig alone, full fringe, sized to fit that head. The face opening is background green.
3. The same doll wearing the wig, to show that it fits.

## Batch D2: fit test (one image, then stop and wait for approval)
**`baju_gaun1`**, 4 columns:
1. `pinafor`: coral corduroy pinafore with front pocket and yellow buttons, joined with a white puff-sleeved blouse
2. `kurungbunga`: mint baju kurung with pink and yellow hibiscus, matching long skirt, joined as one piece
3. `puteri`: original lavender party gown, layered skirt to the ankles, big bow, tiny white flowers
4. `polka`: pink polka-dot dress with white collar and rose belt

## Later batches (only after D2 is approved)
| Batch | File | Grid | Pieces |
|---|---|---|---|
| D3 | `rambut1` | 4 columns | wigs: short, long straight, two pigtails, ponytail |
| D3 | `rambut2` | 4 columns | wigs: two buns, long wavy, curly, side braid |
| D3 | `tudung` | 4 columns | tudung in mint, rose, soft yellow, navy with small flowers |
| D4 | `baju_atas1`, `baju_atas2` | 4 x 2 | tops: star T-shirt, sports shirt, striped long sleeve, sailor blouse, heart T-shirt, cat T-shirt, blue floral kurung top, green kebaya; puff blouse, knitted sweater, hoodie, checked shirt, denim jacket, cardigan, raincoat, lace blouse |
| D5 | `baju_bawah1`, `baju_bawah2` | 4 x 2 | jeans, track pants, orange shorts, purple trousers, coral skirt, checked skirt, tutu, batik long skirt; cargo trousers, denim shorts, dungarees, tiered skirt, blue floral long skirt, leggings, pleated skirt, wide-leg trousers |
| D6 | `baju_gaun2` | 4 columns | star pyjamas, watermelon dress, original teal ball gown, school uniform (white blouse, navy pinafore) |
| D7 | `kasut` | 4 x 2 | shoes in PAIRS, front view, feet as far apart as the doll's: yellow, white sneakers, red sneakers, ballet, bunny slippers, rain boots, brown boots, sandals |
| D7 | `aksesori` | 4 x 2 | star clip, bow, hibiscus, tiara, straw hat, beret, cat headband, round glasses |
| D7 | `beg` | 4 columns | pink sling bag, blue backpack, cat bag, woven basket |
| D8 | `budak_badan` | 3 columns | a boy of about 8, same height, pose and shoulder width as Lia, same layout as D1, short black hair wig |
| D8 | `budak_baju` | 4 x 2 | polo shirt, dinosaur T-shirt, checked shirt, hoodie, teal baju Melayu top, cargo shorts, jeans, teal baju Melayu trousers |

## Check before saving
1. Is the pose exactly the fixed pose, with green gaps beside the arms and between the legs?
2. Is the doll in the full base layer (T-shirt and knee-length shorts)?
3. Are the clothes empty and upright?
4. If a piece is laid on `lia_badan.png`, do the neck, shoulders, sleeves and legs line up?
5. Is the design original, with no known character?
