# Asset Manifest — *Phàm Trần Vấn Đạo* (`feat/assets-r2`)

Tài liệu danh mục kỹ thuật để **Trưởng code** nối trực tiếp toàn bộ asset pixel-art (góc nhìn 3/4 top-down kiểu *Liminaut × Tu Tiên cổ trang*) vào renderer M2b+.

- **Quy ước chung:** Pixel-art nguyên gốc (`image-rendering: pixelated`), không khử răng cưa, nền trong suốt RGBA PNG.
- **Bảng màu chuẩn:** Nền đêm thủy mặc `#07111a`, tùng/rêu tối `#0c1a19 → #3c7460`, đá lạnh `#101720 → #7a91a6`, điểm nhấn **Linh Đăng** `#ffb347` & **Linh Quang** `#7fffd4`, chu sa `#c94a4a`.

---

## Tiến độ theo bảng ưu tiên (`ASSET-SPEC-AI-PHO.md`)

| # | Đường dẫn | Trạng thái | Lô | Metadata JSON | Ảnh Preview |
|---|---|---|---|---|---|
| 1 | `public/assets/tiles/forest_tileset.png` | ✅ Đã giao | Lô 1 | `forest_tileset.json` | `docs/assets/preview_batch1_tilesets.png` |
| 2 | `public/assets/tiles/village_tileset.png` | ✅ Đã giao | Lô 1 | `village_tileset.json` | `docs/assets/preview_batch1_tilesets.png` |
| 3 | `public/assets/props/trees.png` | ✅ Đã giao | Lô 2 | `trees.json` | `docs/assets/preview_batch2_props.png` |
| 4 | `public/assets/props/village_props.png` | ✅ Đã giao | Lô 2 | `village_props.json` | `docs/assets/preview_batch2_props.png` |
| 5 | `public/assets/sprites/hero_attack.png` | ✅ Đã giao | Lô 3 | `hero_attack.json` | `docs/assets/preview_batch3_hero_attack.png` |
| 6 | `public/assets/sprites/mob_wind_wolf.png` | ✅ Đã giao | Lô 3 | `mob_wind_wolf.json` | `docs/assets/preview_batch3_wind_wolf.png` |
| 7 | `public/assets/sprites/mob_boar.png`, `boss_wolf_king.png` | ✅ Đã giao | Lô 4 | `mob_boar.json`, `boss_wolf_king.json` | `docs/assets/preview_batch4_boar_boss.png` |
| 8 | `public/assets/vfx/*.png` | ✅ Đã giao | Lô 5 | `*.json` (Aseprite + bitmap) | `docs/assets/preview_batch5_vfx_fx.png` |
| 9 | `public/assets/fx/fog_*.png`, `light_cone.png`, `leaf_*.png` | ✅ Đã giao | Lô 5 | `*.json` | `docs/assets/preview_batch5_vfx_fx.png` |
| 10 | `public/assets/ui/*.png` | ✅ Đã giao | Lô 6 | `hud_bars.json`, `skill_icons.json`, `item_icons.json` | `docs/assets/preview_batch6_ui.png` |

---

## Chi tiết các lô đã giao

### Lô 1 — Tilesets 16×16 (`#1`, `#2`)

#### 1. `public/assets/tiles/forest_tileset.png` (+ `forest_tileset.json`)
- **Kích thước:** `256×160` px (`16×10` = **160 tile** kích thước `16×16` px).
- **Cấu trúc hàng:**
  - **Hàng 0 (`0–15`):** 4 biến thể cỏ tùng tối (`dark_grass`), 4 cỏ rêu (`moss_grass`), 4 nền lá thông rụng (`pine_needles`), 4 cỏ linh mạch (`spirit_grass`).
  - **Hàng 1 (`16–31`):** Bộ autotile đường đất ẩm 13 ô (`3×3` + 4 góc lõm) + sỏi, vết bánh xe, mảng đất nhỏ.
  - **Hàng 2 (`32–47`):** Bộ autotile đường lát đá rêu cổ 13 ô + đá nứt, đá khắc linh văn, bậc đá rêu.
  - **Hàng 3 (`48–63`):** Bộ autotile suối đêm 13 ô + 2 frame nước động (`water_center`: `[52, 61, 62]` @ `3 fps`) + lá sen tối.
  - **Hàng 4 (`64–79`):** Vách đá 3/4 (mép trên, mặt đá dựng, chân vách, 4 góc lõm) + bậc thang đá khoét vách (`77–79`).
  - **Hàng 5 (`80–95`):** Rìa rừng rậm tối sâu (`#07111a`) 13 ô + khúc gỗ mục phủ rêu (`93–95`).
  - **Hàng 6 (`96–111`):** 16 decal mặt đất nền trong suốt (`ground-decal` layer): bụi cỏ, dương xỉ, linh thảo mầm (`#7fffd4`), đá cuội, nấm thường/linh cô, vết vuốt yêu lang, mảnh vỡ, bùa giấy rơi.
  - **Hàng 7 (`112–127`):** Khe linh mạch phát sáng (`112–115`) + nền cổ tích/tế đàn 3×3 (`116–124`) + biến thể nứt/khảm đồng.
  - **Hàng 8 (`128–143`):** Cầu gỗ bắc suối ngang (`128–131`), dọc (`132–135`), đá bước qua suối (`136–139`), cột mốc & hàng rào hỏng (`140–143`).
  - **Hàng 9 (`144–159`):** Đầm độc (3×3 mép + 3 frame bọt khí `[153, 154, 155]` @ `3 fps`) + 4 decal rễ cây bò mặt đất.

#### 2. `public/assets/tiles/village_tileset.png` (+ `village_tileset.json`)
- **Kích thước:** `256×128` px (`16×8` = **128 tile** kích thước `16×16` px).
- **Cấu trúc hàng:**
  - **Hàng 0 (`0–15`):** Đất nện làng (`0–3`), quảng trường đá xanh Thanh Thạch 3×3 (`4–12`), đá hoa văn trung tâm, bó vỉa, ô đá ánh đèn ấm.
  - **Hàng 1 (`16–31`):** Sàn gỗ ngang/dọc, mép hiên nhà có bóng đổ (`24–27`), chiếu/ngưỡng cửa nội thất (`28–31`).
  - **Hàng 2 (`32–47`):** Tường vôi cổ + cột gỗ + cửa sổ song gỗ tối & **cửa sổ sáng đèn ấm `#ffb347`** (`39`, `emissive: true`), chân tường đá, tường ván gỗ.
  - **Hàng 3 (`48–63`):** Cửa gỗ 2 cánh (đóng/mở), cột sơn son chu sa (`56–59`), mái hiên quầy hàng (`60–63`).
  - **Hàng 4 (`64–79`):** Mái ngói âm dương xám xanh 3×3 (`64–72`), hồi mái, mái rêu, ống khói.
  - **Hàng 5 (`80–95`):** Mái ngói lưu ly xanh tối viền vàng cho Từ Đường/Đan Phòng (`80–88`) + tường đá thấp bao sân (`89–95`).
  - **Hàng 6 (`96–111`):** Hàng rào gỗ (`96–101`), hàng rào trúc đen (`102–107`), bậc thang đá 4 hướng (`108–111`).
  - **Hàng 7 (`112–127`):** Decal làng (vết xe, lá trúc, vũng nước phản đèn, rêu), chum đất, xô gỗ, củi, chiếu cói, bùa treo, mẹt phơi thảo dược, chậu trúc, bảng chỉ đường, đèn đá nhỏ tắt/sáng (`127`, `emissive: true`).

---

### Lô 2 — Props Cây cối & Công trình Làng (`#3`, `#4`)

#### 3. `public/assets/props/trees.png` (+ `trees.json`)
- **Kích thước:** `448×204` px (**25 sprite**).
- **Cơ chế tách lớp Liminaut (`y_sorted` + `canopy`):**
  - **Tùng cổ Hắc Phong 3 cỡ:** `pine_small` (`32×48`), `pine_medium` (`48×64`), `pine_large` (`64×80`). Mỗi cỡ có đủ 3 bản: bản ghép (`pine_*`), lớp thân + bóng đổ (`pine_*_trunk`, vẽ ở `y_sorted`), và lớp tán riêng (`pine_*_canopy`, vẽ ở `canopy` để giảm alpha khi người chơi đi luồn dưới tán!).
  - **Trúc đen 3 cỡ:** `bamboo_small` (`24×48`), `bamboo_medium` (`32×64`), `bamboo_large` (`48×72`), đều có cặp `_trunk` + `_canopy` giống hệt tùng.
  - **Gốc cây & bụi & đá:** `stump_pine`, `stump_mossy`, `stump_bamboo`, `bush_dark`, `bush_berry`, `bush_spirit` (`emissive: true`, `#7fffd4`), `boulder_mossy`.
  - Mọi sprite đều có `anchor: { x, y }` tại tâm chân tiếp đất và `collisionRadius` trong `trees.json`.

#### 4. `public/assets/props/village_props.png` (+ `village_props.json`)
- **Kích thước:** `384×168` px (**14 sprite**).
- **Danh sách & thông số ánh sáng:**
  - `village_house_small` (`84×80`, anchor `42, 74`): Nhà cổ Thanh Khê có cửa sổ & đèn hắt ấm (`#ffb347`, radius `64`).
  - `sect_pavilion_shrine` (`96×92`, anchor `48, 84`): Từ Đường / Đình cổ mái ngói lưu ly 2 tầng, cột chu sa, 2 đèn lồng (`#ffb347`, radius `88`).
  - `stone_well` (`36×42`, anchor `18, 36`): Giếng đá có mái ngói nhỏ & ròng rọc.
  - `lantern_post_lit` / `lantern_post_unlit` (`24×46`, anchor `10, 41`): Cột **Linh Đăng** treo đèn lồng (`lightOffset: {16, 17}`, `#ffb347`, radius `76`).
  - `stone_lantern_tall_lit` (`24×36`, anchor `12, 32`): Đèn đá cổ trang (`lightOffset: {12, 13}`, `#ffb347`, radius `60`).
  - `wooden_table_tea` (`36×28`), `wooden_stool` (`16×16`): Bộ bàn trà ghép hợp với `npc_elder_tea.png`.
  - `treasure_chest_closed` / `treasure_chest_open` (`24×22`): Rương sơn son bọc đồng khóa ngọc.
  - `ancient_stele` (`28×48`, anchor `14, 43`): Bia đá cổ khắc văn tự linh quang (`#7fffd4`, radius `44`).
  - `spirit_array_ground` (`64×64`, anchor `32, 32`, layer `ground_decal`): **Trận Pháp Tụ Linh** bát quái phát sáng (`#7fffd4`, radius `84`).
  - `herb_drying_rack` (`36×28`), `notice_board` (`36×38`): Giá phơi thảo dược & bảng cáo thị làng.

---

### Lô 3 — Nhân vật chiến đấu & Sói Gió (`#5`, `#6`)

#### 5. `public/assets/sprites/hero_attack.png` (+ `hero_attack.json`)
- **Kích thước:** `1856×256` px (`29` cột × `4` hàng hướng `S, E, N, W`, khung `64×64`, `anchor: {32, 51}` khớp tuyệt đối với `hero_walk_4dir.png`).
- **6 chuỗi hoạt ảnh chiến đấu thời gian thực:**
  - `attack_1` (cột `0–4`, `5f @ 14 fps`): Chém chéo thuận tay + vệt kiếm khí ngọc bích (`#7fffd4`), `activeFrames: [1, 2]`, hitbox `arc` 110°.
  - `attack_2` (cột `5–9`, `5f @ 14 fps`): Chém ngược lên tạo chuỗi combo 2, `activeFrames: [1, 2]`, hitbox `arc` 120°.
  - `attack_3` (cột `10–15`, `6f @ 14 fps`): Tụ lực & đòn kết liễu ánh vàng-ngọc (`knockback: true`), `windup: [0, 1]`, `active: [2, 3]`, hitbox `arc` 180°.
  - `dodge` (cột `16–19`, `4f @ 15 fps`): Lướt **Thân Pháp** kèm tàn ảnh ngọc bích trong suốt (`iframeFrames: [1, 2]`).
  - `hurt` (cột `20–23`, `4f @ 12 fps`): Giật lùi + nháy sáng/chu sa khi trúng đòn.
  - `death` (cột `24–28`, `5f @ 8 fps`): Khụy gối ngã xuống đất, thanh kiếm rơi cạnh bên.

#### 6. `public/assets/sprites/mob_wind_wolf.png` (+ `mob_wind_wolf.json`)
- **Kích thước:** `1472×256` px (`23` cột × `4` hàng `S, E, N, W`, khung `64×64`, `anchor: {32, 53}`, `collisionRadius: 12`).
- **Dựng từ khung xương 4 chân 2-Bone IK CC0** (`nb3-pixel-character-craft` `build_quad_mannequins.py`, `wind_wolf_rig`):
  - `idle` (`0–3`, 4f), `run` (`4–11`, 8f gallop 2-Bone IK), `telegraph` (`12–15`, 4f @ 8 fps = **500 ms** vòng cảnh báo đỏ-cam + lóe mắt), `attack` (`16–19`, 4f lao vồ kèm vệt trảo gió xanh ngọc), `death` (`20–22`, 3f).

---

### Lô 4 — Heo Rừng & Boss Hắc Phong Lang Vương (`#7`)

#### 7a. `public/assets/sprites/mob_boar.png` (+ `mob_boar.json`)
- **Kích thước:** `1472×256` px (`23` cột × `4` hàng `S, E, N, W`, khung `64×64`, `anchor: {32, 54}`, `collisionRadius: 13`).
- **Dựng từ khung xương 4 chân 2-Bone IK CC0** (`forest_boar_rig`), lông nâu tối, bờm gai lưng & cặp nanh ngà cong:
  - `idle` (`0–3`, 4f), `run` (`4–11`, 8f), `telegraph` (`12–15`, **500 ms** vòng cảnh báo + lóe sáng đầu), `attack` (`16–19`, húc lao kèm bụi chân & cung va chạm đỏ-cam), `death` (`20–22`, 3f).

#### 7b. `public/assets/sprites/boss_wolf_king.png` (+ `boss_wolf_king.json`)
- **Kích thước:** `2592×384` px (`27` cột × `4` hàng `S, E, N, W`, khung **`96×96`**, `anchor: {48, 79}`, `collisionRadius: 20`, `isBoss: true`).
- **Hắc Phong Lang Vương:** bộ lông chàm-hắc ám, cặp sừng linh quang xanh ngọc, mắt đỏ rực, đuôi yêu khí:
  - `idle` (`0–3`, 4f), `run` (`4–11`, 8f), `telegraph` (`12–15`, **570 ms**), `attack` (`16–19`, trảo ảnh đỏ-ngọc cỡ đại), `howl_summon` (`20–23`, 4f tru gọi sói con kèm 2 vòng sóng âm linh khí, `summonFrame: 2`), `death` (`24–26`, 3f).

---

### Lô 5 — VFX chiến đấu (`pixelfx`) & Lớp khí quyển Liminaut (`#8`, `#9`)

#### 8. `public/assets/vfx/*.png` (+ Aseprite `.json`, xuất từ `.agents/skills/pixelfx` MIT)
- `slash_combo_1.png` (`melee/sword-slash`, 24f, bảng màu Ngọc Bích `#7fffd4`): vệt chém Combo 1.
- `slash_combo_2.png` (`melee/double-slash`, 25f, bảng màu Lam-Ngọc): chém chữ X Combo 2.
- `slash_combo_3.png` (`melee/spin-slash`, 25f, bảng màu Vàng Kim `#ffb347`): vòng kiếm kết liễu Combo 3.
- `sword_qi.png` (`ice/ice-lance`, 24f loop, Ngọc Bích): đạn kiếm khí bay hướng Đông.
- `spirit_explosion.png` (`fire/fire-ring`, 118f, Vàng Kim): vòng sóng linh khí nổ lan mặt đất.
- `jade_shield.png` (`holy/divine-shield`, 72f loop, Ngọc Bích): khiên **Hộ Thể Linh Quang** xoay quanh nhân vật.
- `dodge_dust.png` (`impacts/heavy-landing`, 49f, Sương Xám-Ngọc): sóng bụi khi lướt/đáp Thân Pháp.
- `hit_spark.png` (`impacts/hit-spark`, 16f, Vàng Kim): tia lóe khi đòn đánh trúng mục tiêu.
- `damage_digits.png` + `damage_digits.json` (`112×40`, ô `8×10`): bộ số sát thương bitmap có viền tối (`0–9, +, -, !, x`) gồm 4 hàng màu: `normal` (trắng), `crit` (`#ffb347`), `heal` (`#7fffd4`), `hurt` (`#c94a4a`).

#### 9. `public/assets/fx/*.png` (+ `.json`)
- `fog_mist.png`, `fog_spirit.png` (`#7fffd4`), `fog_demon.png`: 3 lớp sương mù **`256×256` tileable không vết nối**, alpha mềm, dùng trôi chậm & đẩy tản khi thực thể đi qua (`< 24 px`).
- `light_cone.png` (`256×256`, gốc `(28, 128)`, góc mở `68°` hướng Đông): nón sáng **Linh Đăng / Thần Thức** xoay theo góc nhìn (`destination-out` trên mask tối + pass sáng ấm).
- `light_radial.png` (`256×256`, tâm `(128, 128)`): quầng sáng tỏa tròn cho đèn lồng đứng yên & trận pháp.
- `leaf_pine.png`, `leaf_bamboo.png` (`64×16`, 4 frame `16×16` @ `5 fps`): lá thông & lá trúc đen rơi lơ lửng dưới tán rừng.

---

### Lô 6 — Giao diện HUD, Icon kỹ năng & Vật phẩm (`#10`)

#### 10. `public/assets/ui/*.png` (+ `.json`)
- `hud_bars.png` + `hud_bars.json` (`256×144`): khung bát giác ảnh đại diện/cảnh giới (`40×40`), khung thanh `HP / Linh Lực / Thể Lực` (`96×14`) + 3 dải fill riêng (`90×8`), thanh `Tu Vi` mảnh (`96×8`), khung **HP Boss** (`160×16`) + fill đỏ, 3 trạng thái ô kỹ năng (`32×32`: thường / sáng ngọc / khóa), khung modal **9-slice** (`42×42`), và 5 icon chỉ số `16×16` (`HP`, `MP`, `Thể Lực`, `Linh Đăng`, `Lực Chiến`).
- `skill_icons.png` + `skill_icons.json` (`192×24`, **8 icon `24×24`**): 4 kỹ năng chủ động chính (`Thanh Vân Kiếm Khí`, `Hồi Phong Liên Trảm`, `Hộ Thể Linh Quang`, `Cửu Tiêu Lôi Quyết`) + 4 kỹ năng mở rộng (`Ngự Phong Thân Pháp`, `Thanh Liên Linh Hỏa`, `Tụ Linh Tọa Thiền`, `Linh Thú Hộ Chủ`).
- `item_icons.png` + `item_icons.json` (`128×32`, **16 icon `16×16`**): `linh_thach`, `linh_thao`, `hoi_huyet_dan`, `tu_khi_dan`, `truc_co_dan`, `yeu_dan`, `linh_dang`, `phu_luc`, `thanh_van_kiem`, `huyen_thiet_giap`, `linh_van_ngoc`, `bi_kip`, `lang_nha`, `da_heo_rung`, `tinh_hoa_lang_vuong`, `lenh_bai_bi_canh`.

---

### Asset có sẵn từ M1 (`public/assets/sprites/`)
- `hero_walk_4dir.png` (`512×256`, 8 frame × 4 hướng S/E/N/W, khung `64×64`, `footY = 51`)
- `hero_qingyun.png`, `senior_sister.png`, `swordsman_maple.png`, `pet_cat.png`, `pet_shiba.png` (`64×64` đơn)
- `npc_elder_tea.png`, `npc_herbalist_chat.png` (`256×256`), `npc_scout_bow.png` (`256×128`)
