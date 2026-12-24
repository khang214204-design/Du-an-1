# Đặc tả asset cho `ai-pho` (đợt 2: góc nhìn Liminaut + đánh tay)

**Phân công:** chat *trưởng code* = code/server/renderer. **ai-pho = chỉ tạo asset** trong `public/assets/**` và `docs/assets/`. Không sửa `src/`, `server.js`, `package.json`.

- Nhánh: `feat/assets-r2` (tạo từ `main`). Mở PR, KHÔNG push thẳng vào `main`.
- Giấy phép: chỉ CC0 / MIT / tự tạo. Ghi nguồn vào `public/assets/CREDITS.md`.
- Công cụ: skill `.agents/skills/nb3-pixel-character-craft` và `.agents/skills/pixelfx` (xem SKILL.md). Không ghi file nhân vật vào thư mục skill.
- Không dùng font PatchPixel, không CDN.

## Thông số chung
- Pixel-art thật, **không khử răng cưa/làm mịn**, nền trong suốt PNG.
- Tile **16×16**. Nhân vật khung **64×64** (chân tại y=51, như `hero_walk_4dir.png`), hướng hàng: S, E, N, W (W có thể lật E).
- Bảng màu: tối, lạnh, huyền ảo (xanh rêu/đen mực) + điểm nhấn ấm (đèn lồng cam `#ffb347`, linh quang xanh `#7fffd4`). Phong cách cổ trang Trung Hoa.
- Tên file `snake_case`, thêm `.json` mô tả (frame size, số frame, fps) cạnh mỗi sprite sheet.

## Danh sách (ưu tiên từ trên xuống)
| # | Đường dẫn | Nội dung | Kích thước/Frame |
|---|---|---|---|
| 1 | `public/assets/tiles/forest_tileset.png` | Tileset Rừng Hắc Phong: cỏ tối, đất, rêu, đá, nước, lối mòn, viền chuyển tiếp | 16×16, ≥ 128 tile |
| 2 | `public/assets/tiles/village_tileset.png` | Làng: nền đất, sàn gỗ, tường, mái ngói, hàng rào | 16×16 |
| 3 | `public/assets/props/trees.png` | Tùng/trúc đen 3 cỡ (+ tán riêng cho lớp canopy), gốc cây, bụi | tự do, ghi anchor chân trong json |
| 4 | `public/assets/props/village_props.png` | Nhà, giếng, đèn lồng, bàn, rương, bia đá, trận pháp tụ linh | tự do + anchor |
| 5 | `public/assets/sprites/hero_attack.png` | Hero: đánh thường 3 combo, né (lướt), bị đánh, chết | 64×64, 4 hướng, 4–6 frame/đòn |
| 6 | `public/assets/sprites/mob_wind_wolf.png` | Sói Gió: idle/chạy/telegraph/lao/chết | 64×64 hoặc 48×48, 4 hướng |
| 7 | `public/assets/sprites/mob_boar.png`, `boss_wolf_king.png` | Heo rừng, Hắc Phong Lang Vương (boss 96×96) | idem |
| 8 | `public/assets/vfx/*.png` | Vệt chém (3 combo), kiếm khí, vòng nổ, khiên Hộ Thể, bụi né, số sát thương (bitmap digit 0–9 nhỏ) | sheet + json |
| 9 | `public/assets/fx/fog_*.png`, `light_cone.png`, `leaf_*.png` | Sương lớn (tileable, alpha mềm), nón sáng, lá rơi | tileable 256×256 |
| 10 | `public/assets/ui/*.png` | Khung HUD HP/Linh Lực/Thể Lực, icon 4 kỹ năng, icon vật phẩm | 16×16 / 24×24 |

## Quy tắc giao nhận
1. Mỗi lô: commit riêng, mô tả trong PR (xem ảnh preview `docs/assets/preview_*.png`).
2. Đặt tên khớp bảng trên; nếu muốn đổi thì ghi trong `public/assets/MANIFEST.md`.
3. Trưởng code sẽ đọc `MANIFEST.md` để nối vào game.

## Prompt dán cho ai-pho
```
Bạn là ai-pho, người tạo ASSET cho game pixel tu tiên "Phàm Trần Vấn Đạo" (repo khang214204-design/Du-an-1).
Hãy clone repo, đọc HANDOFF.md và docs/handoff/ASSET-SPEC-AI-PHO.md, docs/gdd/02-realtime-combat-and-map-design.md.
Phong cách tham chiếu: Liminaut (pixel top-down 3/4, rừng thông tối, sương mù, ánh sáng đèn) nhưng tu tiên cổ trang. Game đánh tay real-time, không theo lượt.
Làm trên nhánh feat/assets-r2, chỉ ghi vào public/assets/** và docs/assets/. Không sửa code.
Làm theo thứ tự bảng ưu tiên (1→10), dùng skill nb3-pixel-character-craft và pixelfx trong .agents/skills. Chỉ dùng nguồn CC0/MIT/tự tạo, ghi vào public/assets/CREDITS.md và MANIFEST.md.
Xong mỗi lô thì commit, push nhánh và mở Pull Request, rồi báo lại cho tôi.
```
