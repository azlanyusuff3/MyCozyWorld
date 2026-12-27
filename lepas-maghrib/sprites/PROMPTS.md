# Lepas Maghrib - art prompts (ChatGPT)

Game dah boleh main guna lukisan sementara. Bila sheet masuk, gambar bertukar sendiri.

1. Jana satu gambar untuk setiap bahagian bawah. Letak **Gaya umum** depan setiap prompt.
2. Simpan PNG dalam `lepas-maghrib/sprites/sheets/` dengan nama fail **tepat**.
3. Jalankan `python3 lepas-maghrib/sprites/build.py`, lepas tu naikkan `VERSION` dalam `sw.js`. (Atau minta Claude buat langkah ni.)

Semua reka bentuk mesti asli. Jangan guna gambar atau screenshot game lain sebagai rujukan. Tiada logo atau jenama sebenar.

## Gaya umum
> Cute chibi cozy mobile game art, original design, Malaysian night market at dusk, warm lantern light, thick soft dark-brown outline, gentle cel shading, soft rounded shapes, no text, no logos.

## Peraturan sheet (untuk sheet 1 hingga 6)
> Landscape image 1536x1024. Flat solid pure magenta #FF00FF background everywhere, no shadows, no gradient and no glow on the background. Exactly 6 separate items in a 3 columns x 2 rows grid, each centred in its own 512x512 cell with clear magenta space around it. Nothing touches or crosses a cell edge. Do not use pink, purple or magenta in the items.

## 1. `makanan.png`
> Row 1, seen exactly from directly above, perfectly round, same size: (1) raw pale cream apam balik pancake batter circle with small bubbles, plain with no filling; (2) cooked golden-brown honeycomb apam balik pancake circle with crispy edge, plain with no filling; (3) burnt black pancake circle with cracks. Row 2, front view, folded half-moon apam balik: (4) with crushed peanut filling showing; (5) with bright yellow sweet corn filling showing; (6) with both crushed peanuts and yellow corn showing.

## 2. `bahan.png`
> (1) a bucket of creamy pancake batter with a ladle; (2) a bowl of crushed peanuts; (3) an open tin of yellow sweet corn with a blank label; (4) an orange hand megaphone; (5) an empty round black cast-iron pancake pan seen exactly from directly above, no handle, perfectly round; (6) a friendly teal ATM machine with a blank screen and a small chicken-shaped coin bank on top.

## 3. `orang1.png`
Tambah: *each a cute chibi Malaysian person, big head, waist up, facing the viewer, friendly, same scale, bottom edge cut flat at the waist.*
> (1) a boy about nine in a yellow t-shirt holding a small coin purse; (2) a young woman in a mint green tudung with a tote bag; (3) an elderly man in a white kopiah and checked shirt; (4) a middle-aged woman in an orange floral tudung holding a shopping basket; (5) a young man in a blue football-style jersey with no logo; (6) a cheerful Chinese Malaysian uncle in a green polo shirt and glasses.

## 4. `orang2.png`
Tambah untuk 1 hingga 4: gaya orang yang sama macam sheet 3.
> (1) an Indian Malaysian aunty in a red and gold saree; (2) a delivery rider in a plain orange jacket and helmet; (3) a little girl with two ponytails holding a balloon in yellow; (4) a teacher in a navy baju kurung with a lanyard and a book; (5) a rival night market food stall with a blue and yellow striped canopy and a grumpy moustached seller, full stall, front view; (6) a cute cream and orange food van with its side window open, front three-quarter view.

## 5. `upgrade.png`
> (1) one black round pancake pan with a small golden sparkle; (2) two stacked black round pancake pans with golden sparkles; (3) a new single gas burner with a neat blue flame; (4) a powerful double gas burner with big orange flames; (5) a folding red and cream market canopy; (6) a stack of green plastic stools.

## 6. `kedai.png` (sheet ni ada 2 item sahaja, bukan 6)
> Landscape 1536x1024, flat pure magenta #FF00FF background. Two very wide horizontal items, each spanning nearly the full width. Top half: a red and cream striped market canopy seen from the front with a scalloped lower edge. Bottom half: the front of a wooden night market stall counter with a clean steel top edge, plain and empty, no items on it.

## 7. Latar (3 gambar berasingan, penuh, **bukan** magenta)
Tambah: *wide landscape 1536x1024 scene, no people, no text. Keep the lower third simple and uncluttered because customers stand there. Soft, slightly blurred background.*

| Fail | Prompt |
|---|---|
| `bg_padang.png` | A night market on a school field at dusk, strings of warm bulbs, distant school building and trees, colourful stall canopies far away |
| `bg_surau.png` | A quiet kampung junction at dusk with a small surau with a teal dome in the distance, coconut trees, a few lantern-lit stalls far away |
| `bg_lrt.png` | An urban street at night below an elevated train track with a lit train passing, apartment blocks with glowing windows, stall canopies far away |

## 8. `logo.png` (1536x1024, latar magenta)
Yang ni **ada tulisan**, jadi abaikan "no text".
> Game logo with the exact words "Lepas Maghrib" on two lines, chunky rounded cream and golden letters with dark brown outline, a small crescent moon and a hanging market lantern, flat pure magenta #FF00FF background, no pink or purple.

## 9. `card.png` (1536x1024, penuh)
> Key art: a cheerful Malaysian apam balik seller behind a glowing night market stall flipping a golden pancake, a queue of happy chibi customers, dark rain cloud on one side and a crescent moon on the other, strings of warm lights, no text.
