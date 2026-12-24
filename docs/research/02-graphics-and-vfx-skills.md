# Cẩm nang Đồ họa Pixel & VFX (`nb3-pixel-character-craft` + `pixelfx`)

Hai bộ công cụ mã nguồn mở này đã được **cài sẵn ngay trong repo** (tại `.agents/skills/`) và **đăng ký làm custom skill** để dùng lại trực tiếp xuyên suốt quá trình phát triển `Du-an-1`.

---

## 1. `nb3-pixel-character-craft` — Hệ thống sản xuất nhân vật & linh thú Pixel 2D

- **Vị trí trong repo:** `.agents/skills/nb3-pixel-character-craft/`
- **Nguồn gốc:** [cayden970207/nb3-pixel-character-craft](https://github.com/cayden970207/nb3-pixel-character-craft) *(v3.0.0)*
- **Bản quyền:** **Dual** — `CC0-1.0` (mọi hình Style Starter, mannequin, sample) + `MIT` (`tools/*.py`, `viewer/`, tài liệu).
- **Quy tắc an toàn:** **Tuyệt đối không ghi file nhân vật của game vào trong thư mục skill.** Luôn xuất file ra `./pixel_chars/<char_id>/{raw,strips,out}`.

### 1.1. Các Archetype (tỷ lệ pixel) & Điểm mạnh cho game Tu Tiên

| Archetype | Góc nhìn (`perspective`) | Kích thước ô | Chiều cao nhân vật | Tỷ lệ | Ứng dụng gợi ý trong `Du-an-1` |
|---|---|---|---|---|---|
| **`chibi_32`** | `iso8`, `topdown4` | `32×32` | `22–26px` | ~1.8 đầu | Quái nhỏ, dân làng, game bản đồ rộng nhiều nhân vật. |
| **`cozy_48`** | `iso8`, `topdown4` | `48×48` | `33–39px` | ~2.2 đầu | Game quản lý tông môn ấm cúng, nông trại linh dược. |
| **`studio_64`** *(Chủ lực)* | `iso8`, `topdown4` | `64×64` | `54–59px` | ~2.7 đầu | **Khuyên dùng nhất.** Đã có sẵn **3 mẫu tiên hiệp `cn_xianxia`**: nam chính Thanh Vân kiếm tu (`cn_xianxia_starter.png`), Đại sư tỷ (`cn_xianxia_sister_starter.png`), và Hồng phong kiếm khách (`cn_xianxia_maple_starter.png`). |
| **`heroic_128`** | `iso8`, `topdown4` | `128×128` | `85–91px` | ~3.7 đầu | Nếu muốn màn đấu pháp/chân dung chiến trận sắc nét kiểu *Octopath / Fire Emblem*. |
| **`side_chibi_64`** | `side2` | `64×64` | `54–58px` | ~1.8 đầu | Nếu chọn thể loại màn hình ngang kiểu *MapleStory* (chỉ **1 lần tạo ảnh `1×4`** → tự lật đối xứng Trái/Phải!). |
| **`quad_pet_64`** *(V3)* | `quad_iso8` | `64×64` | `31–44px` | Morph 7 thông số | **Linh thú 4 chân 8 hướng!** Có sẵn 4 preset gồm **`fox_spirit`** (hồ ly tinh), `cat_chibi`, `dog_shiba`, `teacup_piggy` — và có thể chỉnh tỷ lệ để tạo linh thú riêng (hươu linh, báo tuyết, kỳ lân con...). |
| **14 hành động NPC** | `action2` / `action4` | `64×64` | ~44–48px | `studio_64` | Hành động đời thường cho **tông môn & phường thị**: chắp tay hành lễ (`uni_bow_greet`), ngồi uống trà (`uni_toast_tea`), ăn bát cơm (`uni_eat_bowl`), trò chuyện (`uni_chat`), tranh luận (`uni_argue`), ngủ (`uni_sleep_bed`), gục bàn (`uni_nap_desk`), vui mừng (`uni_happy`), thở dài... |

### 1.2. 5 Định luật sắt khi tạo sprite bằng AI (Nano Banana 3)
1. **Virtual-Pixel Block Law:** Luôn vẽ chồng lên thẻ `ref2` nền hồng `#FF00FF` ở độ phân giải 2K (`4:3` cho `2×4`, `16:9` cho `1×4`) sao cho mỗi ô pixel ảo chiếm ≥ 10px thực — tuyệt đối không sinh trực tiếp sprite 64×64 bé xíu.
2. **Ngân sách khuôn mặt theo độ phân giải:** `chibi_32`/`cozy_48` chỉ vẽ mắt dọc `1×2` (không tròng trắng, không miệng); `studio_64` vẽ mắt anime ngọc `2×3` + `1px` đốm sáng (không miệng hoạt hình); `side_chibi_64` dùng viền đen `#000000` 1px sắc nét + miệng chấm 1–2px.
3. **Luật `side2`:** `f0`/`f2` cao hơn `1px`, `f1`/`f3` thấp hơn `1px`; hai bàn tay tròn phải nhô rõ ra khỏi tóc/áo để không bị mất frame khi bước đi.
4. **Cột sống tự nhiên & Lưng không có mắt:** Tắt `--lock-head` trên `studio_64`/`heroic_128` để đầu/tóc/vai nhấp nhô tự nhiên (chỉ dùng `--lock-head` cho mũ quá khổ ở `chibi_32`/`cozy_48` hoặc tùy chọn cho `side_chibi_64`). Các hướng quay lưng (`N`, `NE`, `NW`) luôn ghi rõ `BACK VIEW ONLY — ZERO eyes`.
5. **Trích xuất chuẩn lưới & kiểm tra vật lý bước đi:** Luôn chạy `extract_nb3_strip.py` và `assemble_sheet.py` (có báo cáo lỗi chân lơ lửng, rò viền hồng `#FF00FF`).

### 1.3. Chi phí tạo ảnh tối ưu (bản V3)
- `side2` (Trái + Phải, 4 frame): **1 lần sinh `1×4`** (+1 `ref1`).
- `topdown4` (4 hướng × 8 frame): **3 lần sinh** (`S, E, N` — tự lật `W ← E`).
- `iso8` hoặc `quad_iso8` (8 hướng × 8 frame): **5 lần sinh** (`S, SE, E, NE, N` — tự lật `NW, W, SW`).
- **Luôn có cổng kiểm thử (Pilot Gate):** duyệt xong `ref1` + 1 hướng mẫu (`SE` hoặc `S` hoặc `R`) rồi mới sinh nốt các hướng còn lại.

### 1.4. Các lệnh CLI chính & Thông số `foot_y` cho Engine
Chạy bằng `uv` (tự quản lý `pillow` và `numpy`, không cần cài lộn xộn vào hệ thống):

```bash
SKILL_DIR=.agents/skills/nb3-pixel-character-craft

# 1. Trích xuất dải ảnh NB3 về lưới pixel ảo chuẩn
uv run --with pillow --with numpy python3 "$SKILL_DIR/tools/extract_nb3_strip.py" \
  --input pixel_chars/hero/raw/hero_SE_2x4.jpg \
  --archetype studio_64 \
  --output pixel_chars/hero/strips/hero_SE_2x4.png

# 2. Ghép sheet, tự lật đối xứng & xuất .meta.json
uv run --with pillow --with numpy python3 "$SKILL_DIR/tools/assemble_sheet.py" \
  --perspective iso8 --archetype studio_64 \
  --input-dir pixel_chars/hero/strips --prefix hero \
  --output pixel_chars/hero/out/hero_walk.png --emit-meta

# 3. Tạo khung xương linh thú tùy chỉnh từ preset fox_spirit (ví dụ cửu vĩ hồ con)
uv run --with pillow --with numpy python3 "$SKILL_DIR/tools/build_quad_mannequins.py" \
  --preset fox_spirit --name tieu_ho_ly \
  --head-scale 1.05 --tail-scale 1.20 \
  --out-dir pixel_chars/tieu_ho_ly/custom_rig

# 4. Mở trình xem thử nhân vật & sandbox WASD cục bộ
python3 -m http.server 8899 --directory "$SKILL_DIR"
# -> http://127.0.0.1:8899/viewer/
```

**Gốc neo chân (`foot_y`) & FPS khuyên dùng** (từ `references/engine-import-guide.md`):
- `studio_64`: `foot_y = 58` (origin Phaser: `(0.5, 58/64)` = `0.90625`).
- `side_chibi_64`: `foot_y = 59`, đi bộ ngọt nhất ở **`180ms/frame` (~5.55 FPS)**.
- `quad_pet_64`: đi bộ mượt nhất ở **`115ms/frame` (~8.7 FPS)**.
- Chu kỳ 8 frame `iso8`/`topdown4`: Walk `9 FPS`, Run `12 FPS`, Idle `5–7 FPS`.
- Mọi engine phải đặt lọc ảnh **`Nearest` / `Point (no filter)`** và `Compression: None`.

**Mở rộng cùng hệ sinh thái (tham khảo khi làm cảnh quan):** cùng tác giả còn chia sẻ [`nb3-pixel-scene-craft`](https://github.com/cayden970207/nb3-pixel-scene-craft) (cảnh isometric 2.5D) và [`pixel-water-and-25d-layers`](https://github.com/cayden970207/pixel-water-and-25d-layers) (nước động + bản đồ độ sâu/vùng đi được).

---

## 2. `pixelfx` — 244 Hiệu ứng VFX Pixel Art bằng Code (Zero-Dependency)

- **Vị trí trong repo:** `.agents/skills/pixelfx/`
- **Nguồn gốc:** [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) *(v0.3.1)*
- **Bản quyền:** **MIT License** (mã nguồn & 244 hiệu ứng). Đã giữ `LICENSE` & `NOTICE.md`; **đã xóa font `PatchPixel-Regular.woff2`** (không thuộc MIT).

### 2.1. Kiến trúc kỹ thuật cốt lõi
1. **Không dùng ảnh tĩnh:** Mỗi hiệu ứng là 1 file JS duy nhất (`src/fx/<category>/<name>.js`), vẽ vào **2 buffer tách biệt**:
   - `color`: điểm ảnh màu (đặc, dither 4×4 Bayer, hoặc mờ xuyên thấu cho khói/sương).
   - `light`: ánh sáng cộng (additive glow) phủ lên trên — giúp lửa nóng, sấm chớp, đan quang rực rỡ mà không bết màu.
2. **2 loại hiệu ứng:**
   - **Pure (`draw(p, t, o)`):** tính thẳng từ thời gian `t` → lặp vô hạn (loop) không giật mối nối (aura, thời tiết, vòng trận pháp, đan lô).
   - **Simulated (`create(o)`):** chạy hạt vật lý (`Particles`, `Bits`, `Lights`, `Blazes`) ở 120 Hz với **seeded RNG** (mảnh vỡ nảy trên sàn, khói lửa cuộn, tia lửa văng theo trọng lực).
3. **2 cách tích hợp vào game:**
   - **Chạy live bằng JS/TS** (Canvas 2D, Phaser, PixiJS, Kaplay, three.js): import trực tiếp `src/core` + các hiệu ứng cần dùng — đổi màu, phóng to, xoay góc, lật hướng theo thời gian thực.
   - **Xuất Sprite Sheet (PNG trong suốt + Aseprite JSON)** cho bất kỳ engine nào (kể cả Godot/Unity/GameMaker): dùng `node tools/render.mjs <id> --sheet`. JSON chứa sẵn `frames`, `durations` và `meta.pixelfx` (`fps`, `loop`, `pivot`, `act`).

### 2.2. Bí quyết **"Acting" (`createAct`)** — Tại sao đòn đánh có "lực"?
Một hiệu ứng chém đứng lẻ trông như miếng dán sticker. `pixelfx` kèm hệ thống `act` (có sẵn trong 61 hiệu ứng & 12 `moves/` hoàn chỉnh) đồng bộ 4 nhịp:
1. **Wind-up (tích lực):** nhân vật hạ thấp/kéo ngược vũ khí trước khi hiệu ứng nổ ra (`t < 0`).
2. **Release (phát chiêu):** 1–2 frame chớp trắng + vệt chém sắc gọn (`t = 0`).
3. **Hit-stop (khựng đòn):** dừng toàn bộ thời gian `0.03–0.2s` ngay khoảnh khắc trúng đòn + rung màn hình (`act.shake`).
4. **Recovery (thu chiêu) & Phản ứng mục tiêu:** mục tiêu giật lùi, người đánh hạ về thế thủ.

> **Lưu ý khi dùng với nhân vật `nb3-pixel-character-craft`:** Không bắt buộc dùng hình nộm xám mặc định — chỉ cần đọc `meta.pixelfx.act` (`windup`, `recovery`, `hits` gồm `t` và `freeze`) để đồng bộ animation của nhân vật `studio_64` của riêng chúng ta với khoảnh khắc khựng đòn!

### 2.3. Bảng Ánh Xạ Biến Tấu VFX cho Game Tu Tiên + Công thức đổi `palette`

Không cần viết lại code vẫn biến hóa được hầu hết chiêu thức tu tiên bằng tùy chọn `palette` (dải màu hex từ **tối → sáng**):

| Hệ / Chiêu thức Tu Tiên | Hiệu ứng gốc trong `pixelfx` (244 FX / 21 nhóm) | Gợi ý `palette` (tối → sáng) |
|---|---|---|
| **Kiếm Tu / Phi Kiếm / Kiếm Ý** | `melee/sword-slash`, `melee/double-slash`, `melee/spin-slash`, `melee/thrust`, `moves/dash-strike`, `moves/sword-combo`, `transitions/slash-wipe` | Thanh Vân kiếm khí: `["#0b1c2c","#1d4e78","#4ea8de","#a8e6ff","#ffffff"]` |
| **Thiên Kiếp / Lôi Pháp** | `lightning/lightning-strike`, `lightning/storm-cloud`, `lightning/chain-lightning`, `lightning/thunderclap`, `lightning/charge-up`, `moves/lightning-call` | Tử Lôi Thiên Kiếp: `["#1a0a2e","#4a1d7a","#9345f0","#d49eff","#fff5ff","#ffffff"]` |
| **Dị Hỏa / Luyện Đan / Đan Lô** | `fire/spirit-flame`, `fire/brazier`, `fire/fire-ring`, `fire/flame-pillar`, `fire/fire-tornado`, `moves/fireball-throw`, `moves/meteor-call` | Thanh Liên Địa Tâm Hỏa: `["#052018","#0d5a42","#1fb884","#7ef9c8","#e8fff7","#ffffff"]` |
| **Băng / Thủy Pháp** | `ice/frost-nova`, `ice/ice-lance`, `ice/ice-spikes`, `ice/ice-shatter`, `ice/blizzard-vortex`, `water/whirlpool`, `water/wave-crash`, `moves/ice-lance-throw` | Cửu U Băng Phách: `["#071829","#164b75","#38a3d1","#9eeeff","#f0fcff","#ffffff"]` |
| **Mộc / Thổ / Độc / Hồi Xuân** | `nature/healing-bloom`, `nature/leaf-storm`, `nature/root-snare`, `nature/earth-spike`, `nature/quake`, `nature/poison-cloud`, `moves/earth-stomp` | Mộc Linh Hồi Xuân: `["#0d2612","#22632b","#4eb84d","#a8f08f","#f0ffe6"]` |
| **Trận Pháp / Đột Phá / Thuấn Di** | `arcane/magic-circle-cast`, `arcane/rune-circle`, `arcane/blink-in`, `arcane/blink-out`, `arcane/portal`, `arcane/time-stop`, `ui/level-up`, `holy/holy-pillar`, `holy/divine-shield` | Kim Quang Độ Kiếp: `["#2b1a00","#7a4b00","#d99b1c","#ffe07d","#fff9d6","#ffffff"]` |
| **Ma Tu / Huyết Sát / Hồn Đạo** | `shadow/soul-drain`, `shadow/life-steal`, `shadow/dark-explosion`, `shadow/hex-sigil`, `shadow/void-orb`, `shadow/black-hole`, `melee/scythe-reap`, `spawn/soul-rise` | Huyết Sát Ma Công: `["#1a050b","#520c1f","#a81834","#f25c66","#ffd6d6"]` |
| **Trạng thái (Tẩu hỏa / Bế quan)** | `status/burning`, `status/frozen`, `status/poisoned`, `status/rage`, `status/petrified`, `status/stunned`, `status/cursed`, `status/haste` | Giữ mặc định hoặc đồng bộ theo màu công pháp |
| **Nhặt đồ / Bảo vật / Đột biến UI** | `pickups/loot-beam` *(đổi màu theo phẩm cấp!)*, `pickups/potion` *(đan dược)*, `pickups/crystal-shard` *(linh thạch)*, `pickups/chest-open`, `ui/quest-complete`, `ui/crit-number`, `ui/damage-number` | Trắng / Lục / Lam / Tím / Cam / Đỏ tùy phẩm giai |
| **Cảnh quan & Yêu thú nhỏ** | `weather/cherry-blossoms`, `weather/falling-leaves`, `weather/fireflies`, `weather/fog`, `weather/god-rays`, `weather/aurora`, `weather/rain`, `critters/wisp`, `critters/butterfly`, `critters/ghost`, `critters/snake`, `critters/fish-school` | Phù hợp tiên cảnh, bí cảnh, rừng trúc, âm phong cốc |

### 2.4. Tự làm VFX Tu Tiên mới & Lệnh kiểm tra chuẩn
```bash
cd .agents/skills/pixelfx

# Tìm hiệu ứng theo từ khóa
node tools/list.mjs lightning

# Kiểm tra lỗi (tràn khung, one-shot không tắt sạch, giật mối nối loop, ngẫu nhiên không seed, khung chậm >2ms)
node tools/check.mjs lightning/lightning-strike fire/spirit-flame arcane/rune-circle melee/sword-slash

# Xuất sprite sheet PNG + JSON đổi màu (dùng --out trỏ ra ngoài repo để khỏi sinh thư mục rác)
node tools/render.mjs fire/spirit-flame --sheet \
  --opts '{"palette":["#052018","#0d5a42","#1fb884","#7ef9c8","#e8fff7","#ffffff"]}' \
  --out /tmp/pixelfx-out

# Tạo mới một hiệu ứng riêng (ví dụ "vạn kiếm quy tông" hoặc "đan lô khai nắp")
node tools/new.mjs arcane/sword-array --loop
```

> **Mẹo trợ năng (học từ `Tàn Đăng Vấn Tiên`):** Khi tích hợp nhiều hiệu ứng `pixelfx` vào màn đột phá hay giao chiến, hãy gắn hệ số giảm cường độ `light` (0.3 thay vì 1.0) và tắt rung `act.shake` khi người chơi bật chế độ **`Giảm chớp & rung`**.
