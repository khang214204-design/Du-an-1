# Thư viện Nghiên cứu & Tham khảo — `Du-an-1`

Đây là bộ tài liệu tổng hợp các nguồn tham khảo cho dự án game tu tiên **`Du-an-1`**. Mọi nội dung được phân tách rõ giữa **nguồn học hỏi ý tưởng/thiết kế** và **công cụ/skill mã nguồn mở được lấy về tích hợp trực tiếp** để biến tấu thành bản sắc riêng của game.

## Mục lục tài liệu

1. [01-game-references.md](./01-game-references.md) — Phân tích chi tiết 2 tựa game tu tiên web thực tế (**Vô Định Tiên Đồ** & **Tàn Đăng Vấn Tiên**), kèm bảng so sánh đối chiếu 10 tiêu chí, các điểm sáng đáng học hỏi và các lỗi UX/UI cần tránh.
2. [02-graphics-and-vfx-skills.md](./02-graphics-and-vfx-skills.md) — Cẩm nang thực chiến sử dụng 2 bộ skill mã nguồn mở đã tích hợp sẵn trong workspace: **`nb3-pixel-character-craft`** (tạo sprite nhân vật, linh thú, hành động NPC) và **`pixelfx`** (244 VFX lập trình + hệ thống Acting có lực đánh + công thức đổi palette Tu Tiên).
3. [03-game-direction-proposals.md](./03-game-direction-proposals.md) — Đề xuất **3 hướng biến tấu ban đầu** (đã chốt **Hướng 1**).
4. [04-classic-xianxia-and-games.md](./04-classic-xianxia-and-games.md) — Nghiên cứu đợt 2: tinh hoa từ 5 bộ truyện tu tiên Trung Quốc kinh điển (*Phàm Nhân Tu Tiên*, *Đấu Phá Thương Khung*, *Tiên Nghịch / Nhất Niệm Vĩnh Hằng*, *Già Thiên*, *Tru Tiên*), giải phẫu hệ thống kỹ năng 3 tầng + học chéo phái + ép skill + pet của **Phong Vân Truyền Kỳ (PVTK)**, và cơ chế từ *Quỷ Cốc Bát Hoang* & *Nhất Niệm Tiêu Dao*.
5. **[GDD v0.1 — Tầm nhìn & Kiến trúc](../gdd/00-game-vision-and-architecture.md)** — Bản thiết kế nền tảng đã khóa 5 trụ cột (Hướng 1, Cổ trang `studio_64`, Web-first, Multiplayer, Tu tiên truyền thống), bảng 20 kỹ năng MVP ánh xạ sang `pixelfx`, và lộ trình M1 → M4.
6. **[GDD 01 — Cốt truyện & Thế giới quan](../gdd/01-story-and-worldbuilding.md)** — Mở đầu xuyên không vào thợ săn mồ côi bị yêu thú giết chết, thức tỉnh Hệ Thống Thiên Đạo, lý giải *Thiên Ngoại Khách* (Multiplayer), và mạch nhiệm vụ Chương 1.

---

## Phân loại tổng quan các nguồn tham khảo

### Nhóm 1 — Nguồn học hỏi thiết kế & nội dung (không sao chép tài nguyên/mã nguồn)

| Tên nguồn | Đường dẫn / Tác giả | Vai trò học hỏi chính | Trạng thái khảo sát |
|---|---|---|---|
| **Vô Định Tiên Đồ** *(Voidpath)* | https://play.voidpathgrown.workers.dev/ | Chiều sâu hệ thống tu tiên: sinh tồn (`No bụng`), 5 trục `Tâm cảnh & Nhân quả`, 13 `Nghề`, 5 `Thế lực`, ấp trứng `Linh thú`, cổng rủi ro `Lực chiến`, QOL quản lý đồ/nhiệm vụ. | Đã vào chơi trực tiếp (bản thử nghiệm 3, chế độ khách). |
| **Tàn Đăng Vấn Tiên** | https://play.tandangvantien.com/ | Thẩm mỹ đêm thủy mặc cổ trang lai pixel art 2D đa hướng, màn tạo nhân vật xoay/đi thử trực quan, phễu vào game ít ma sát, cột mốc cộng đồng đèn lồng, cài đặt hiệu năng & `Chớp và rung`. | Đã khảo sát toàn bộ màn hình công khai, preview nhân vật, cài đặt & `dieu-khoan.html` (Alpha `2312.1`; vào thế giới game cần tạo tài khoản/nhân vật trên server). |
| **Phong Vân Truyền Kỳ** *(The World Online)* | Game MMORPG turn-based | **Trụ cột hệ thống kỹ năng tự do:** 3 tầng Chủ Động / Bị Động / Tự Động (thứ tự Lượt 1→2→3), ép skill lên đồ, học chéo phái qua Quốc Gia/Tông Môn đặt thuế, Pet 14 ô skill (`Trung Tâm Hộ Chủ`), Trận Hình tổ đội. | Đã tổng hợp từ tài liệu & hướng dẫn cộng đồng (đợt 2). |
| **Quỷ Cốc Bát Hoang** *(Tale of Immortal)* | Game RPG Tu Tiên | Cơ chế *Nghịch Thiên Cải Mệnh* (chọn thiên phú đột biến khi đột phá) → biến tấu thành `Đạo Quả`; cấu trúc bộ chiêu dễ đọc. | Đã tổng hợp từ tài liệu & hướng dẫn cộng đồng (đợt 2). |
| **Nhất Niệm Tiêu Dao** *(Overmortal)* | Game Idle Multiplayer Tu Tiên | Nhịp bán-idle nhiều người chơi: chênh lệch đại cảnh rõ, Dược Viên, Tông Môn tranh đoạt, sắp thứ tự xuất chiêu *Thần Thông*. | Đã tổng hợp từ cẩm nang cộng đồng (đợt 2). |
| **Truyện Tu Tiên kinh điển** | *Phàm Nhân Tu Tiên*, *Đấu Phá Thương Khung*, *Tiên Nghịch*, *Nhất Niệm Vĩnh Hằng*, *Già Thiên*, *Tru Tiên* | Hệ cảnh giới chuẩn, Ngũ Hành Linh Căn, phẩm Hoàng–Huyền–Địa–Thiên, Dị Hỏa, Đan Lôi, Thiên Kiếp nhiều đợt, Ý Cảnh/Đạo Vực, Luyện Linh, Kiếm Trận tổ đội. | Đã chuyển hóa thành bảng cơ chế ở `04-classic-xianxia-and-games.md`. |

### Nhóm 2 — Bộ skill & công cụ mã nguồn mở tích hợp sẵn vào repo

| Bộ công cụ / Skill | Nguồn gốc | Vị trí trong workspace | Bản quyền | Trạng thái |
|---|---|---|---|---|
| **`nb3-pixel-character-craft`** | [cayden970207/nb3-pixel-character-craft](https://github.com/cayden970207/nb3-pixel-character-craft) | `.agents/skills/nb3-pixel-character-craft/` | **Dual**: `CC0-1.0` (art: `starters/`, `mannequins/`, `samples/`) + `MIT` (`tools/`, `viewer/`, `*.md`) | Đã tải về (không kèm `.git`), đã đăng ký skill, sẵn sàng dùng qua `uv`. |
| **`pixelfx`** | [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) | `.agents/skills/pixelfx/` | **MIT** (mã nguồn & 244 hiệu ứng) | Đã tải về (không kèm `.git`), **đã xóa font không thuộc MIT** (`PatchPixel-Regular.woff2`), giữ nguyên `LICENSE` & `NOTICE.md`, đã đăng ký skill, chạy trực tiếp bằng Node >= 18. |

> **Lưu ý bản quyền quan trọng:**
> - Với **`nb3-pixel-character-craft`**: ảnh mẫu, mannequin và Style Starter được phát hành theo `CC0-1.0` (miễn phí cả mục đích thương mại, không bắt buộc ghi công); phần script/tài liệu theo `MIT` (giữ file `LICENSE`).
> - Với **`pixelfx`**: toàn bộ mã nguồn và 244 hiệu ứng theo `MIT` (giữ file `LICENSE` và `NOTICE.md` do có phần chuyển thể từ Hugo Duprez / Sprite Fusion và Hollow Crown). Font `gallery/fonts/PatchPixel-Regular.woff2` là font độc quyền của Patch, **không thuộc MIT**, nên đã bị loại bỏ khỏi bản tích hợp trong repo.
> - Với **các tựa game & truyện tham khảo**: chỉ học hỏi cơ chế, luồng UX và ngôn ngữ thẩm mỹ; **không** trích xuất ảnh, âm thanh, văn bản gốc hay sao chép tên riêng/cốt truyện.

---

## Cách bổ sung thêm tài liệu ở các lần gửi tiếp theo

Khi bạn gửi thêm tựa game, truyện tu tiên, hệ thống cảnh giới hoặc bộ skill mới, có thể bổ sung theo cùng cấu trúc:
- Các ghi chú tham khảo mới tiếp nối tại `docs/research/05-...md`.
- Chi tiết hóa từng hệ thống (kỹ năng, luyện đan, tông môn, kinh tế) tách thành các file trong `docs/gdd/`.
- Các bộ skill mã nguồn mở mới đặt tại `.agents/skills/<ten-skill>/` và ghi rõ giấy phép ngay trong bảng trên.
