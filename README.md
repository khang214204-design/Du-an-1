# Du-an-1 — Game Tu Tiên Pixel 2D (Web-First Multiplayer)

Kho lưu trữ nền tảng cho dự án game tu tiên cổ trang **Du-an-1** (Hướng 1: RPG Pixel 2D Top-Down / Isometric bán-idle, ưu tiên Web, hỗ trợ nhiều người chơi, chất liệu tu tiên truyền thống).

## Tài liệu thiết kế & nghiên cứu

- **[GDD v0.1 — Tầm nhìn & Kiến trúc](docs/gdd/00-game-vision-and-architecture.md)**: Khóa 5 trụ cột dự án, thang cảnh giới truyền thống, hệ thống kỹ năng 5 tầng (lưu sẵn cơ chế từ *Phong Vân Truyền Kỳ* để mở rộng về sau), bảng 20 kỹ năng MVP ánh xạ sang `pixelfx`, và lộ trình M1 → M4.
- **[GDD 01 — Cốt truyện mở đầu & Thế giới quan](docs/gdd/01-story-and-worldbuilding.md)**: Hành trình xuyên không vào thợ săn mồ côi, thức tỉnh Hệ Thống Thiên Đạo và mạch nhiệm vụ Chương 1 (*Bìa Rừng Hắc Phong* ↔ *Thanh Khê Thôn*).
- **[Kho tài liệu nghiên cứu](docs/research/README.md)**: Tổng hợp đầy đủ 2 đợt tham khảo:
  - Game web thực tế: *Vô Định Tiên Đồ* & *Tàn Đăng Vấn Tiên* ([01-game-references.md](docs/research/01-game-references.md))
  - Cẩm nang đồ họa & VFX ([02-graphics-and-vfx-skills.md](docs/research/02-graphics-and-vfx-skills.md))
  - 3 hướng định hình ban đầu ([03-game-direction-proposals.md](docs/research/03-game-direction-proposals.md))
  - Truyện tu tiên kinh điển & giải phẫu cơ chế *Phong Vân Truyền Kỳ* / *Quỷ Cốc Bát Hoang* / *Nhất Niệm Tiêu Dao* ([04-classic-xianxia-and-games.md](docs/research/04-classic-xianxia-and-games.md))

## Bộ công cụ & Skill mã nguồn mở đã tích hợp

| Skill | Thư mục | Bản quyền | Vai trò |
|---|---|---|---|
| **`nb3-pixel-character-craft`** | [`.agents/skills/nb3-pixel-character-craft/`](.agents/skills/nb3-pixel-character-craft/) | Dual: `CC0-1.0` (art) + `MIT` (code/docs) | Tạo sprite nhân vật cổ trang `studio_64`, linh thú `quad_pet_64` và 14 động tác NPC. |
| **`pixelfx`** | [`.agents/skills/pixelfx/`](.agents/skills/pixelfx/) | `MIT` *(đã loại bỏ font không thuộc MIT `PatchPixel-Regular.woff2`)* | 244 hiệu ứng pixel lập trình, Acting (`createAct`), đổi `palette` Tu Tiên. |

## Bước tiếp theo

Chốt hướng cốt truyện ban đầu (thế giới quan, tông môn/mở đầu) và xác nhận nhịp chiến đấu cuối cùng để bắt tay vào dựng **Prototype M1**.
- Thiết kế chiến đấu real-time & map: docs/gdd/02-realtime-combat-and-map-design.md
- Tham khảo HD-2D & ánh sáng: docs/research/06-hd2d-lighting-and-visual-references.md
- Tài liệu GDD tham khảo lộ trình mở rộng (Trúc Cơ, Ngự kiếm phi hành, Môn phái, Godot): docs/research/07-gdd-reference-godot-roadmap.md
