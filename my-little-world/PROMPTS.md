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

# Part D: Lia's paper-doll pieces

Lia is a paper doll. Children drag loose clothes onto her body, and the game moves her arms and legs. So every piece is drawn ALONE, shaped to fit one fixed body.

## The fixed body
`art-asal/rujukan/acuan_badan.png` is the body template: pose, proportions and position of head, arms and legs. Keep the pose exactly: facing the viewer, arms straight and slanting outward and down, legs straight and slightly apart with a clear gap between them. For the beauty of the painting, match `art-asal/rujukan/jalan_lia_0.png`, `p0.webp`, `p1.webp` and `p2.webp` in the `rujukan` folder, not the template.

## Rules for every sheet in this part
- PNG, 1536 x 1024 px landscape, one row, the number of equal columns given below. One piece per column, centred, at least 40 px apart.
- Flat #00FF00 background, also in every opening (neck hole, face opening, between sleeve and body, between the legs). No green close to #00FF00 on any piece.
- Clothes are EMPTY: no body, skin, head, hands, legs, hanger, mannequin or paper tabs. Do not show the inside or back of the collar.
- Front view, no perspective, no folding. Sleeves slant outward and down along the arms of the template, with a clear green gap between each sleeve and the body.
- All pieces in one sheet share one scale, as if worn by the same body.
- Saving rules at the top of this file apply.

## Batch D1: test (two images, then stop and wait for approval)
**`lia_badan`**, 3 columns:
1. Head only: Lia's face and ears, with NO hair at all, a smooth plain scalp like a paper doll, no neck. Eyes, smile and blush exactly as in `p0.webp`.
2. Body only: neck, arms, hands, legs and bare feet in the template pose, wearing a plain white short-sleeved T-shirt and plain light-grey knee-length shorts. No head.
3. Hair only: her brown bob with full fringe as in `p0.webp`, no star clip. The face opening below the fringe is solid background green.

**`baju_gaun`**, 4 columns, dresses for the same body:
1. `pinafor`: coral pinafore with front pocket and yellow buttons, joined with its white short-sleeved top, as in `p0.webp`
2. `kurungbunga`: mint floral baju kurung top and long skirt together, as in `p1.webp`
3. `puteri`: purple princess gown with bow and white pattern, as in `p2.webp`
4. `polka`: pink short-sleeved dress with white polka dots, white collar, rose belt

## Check before saving
1. Are the clothes empty, with no skin showing?
2. Is the head bald and the hair a separate piece?
3. If the dress is laid on the template, do the neck, shoulders and sleeves line up?
4. Is every opening filled with flat #00FF00?
