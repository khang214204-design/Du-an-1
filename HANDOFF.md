# HANDOFF — Hướng dẫn bàn giao & phối hợp song song (`Du-an-1` / *Phàm Trần Vấn Đạo*)

Tài liệu này giúp **đoạn chat `ai-pho`** (hoặc các nhóm tác nhân `/teamwork`) nắm trọn ngữ cảnh trong 1 phút và triển khai song song mà **không đè code, không xung đột Git**.

---

## 1. Tóm tắt nhanh dự án

- **Tên tạm:** **Phàm Trần Vấn Đạo** *(Tu Tiên Pixel 2D, Web-first Multiplayer)*
- **5 trụ cột đã chốt:**
  1. **Hướng 1:** RPG Pixel 2D Top-Down / Isometric bán-idle (đi lại tự do trên bản đồ + đấu pháp theo lượt trực quan).
  2. **Thẩm mỹ cổ trang:** Nền đêm thủy mặc (`#07111a`), nhấn vàng đèn lồng (`#e6b45c`), ngọc bích (`#3ec9a7`), đỏ chu sa (`#c94a4a`), font serif tự host (không dùng CDN ngoài). Nhân vật chính **`studio_64`**, linh thú **`quad_pet_64`**.
  3. **Ưu tiên Web (Web-first):** Chạy mượt trên cả trình duyệt desktop & mobile.
  4. **Nhiều người chơi (Multiplayer):** Kênh thế giới thấy người chơi khác di chuyển thời gian thực, Truyền Âm Thế Giới, tổ đội, Tông Môn, Chợ/Đấu Giá.
  5. **Chất liệu tu tiên truyền thống:** *Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Phi Thăng*, Ngũ Hành Linh Căn, phẩm `Hoàng–Huyền–Địa–Thiên`, Luyện Đan / Luyện Khí / Trận Pháp, Bản Mệnh Pháp Bảo, Linh Thú, Thiên Kiếp & Tâm Ma.
- **Cốt truyện mở đầu đã chốt** *(chi tiết tại [`docs/gdd/01-story-and-worldbuilding.md`](docs/gdd/01-story-and-worldbuilding.md))*:
  - Nhân vật chính ở thế giới hiện đại gặp tai nạn xuyên không vào **thiếu niên thợ săn mồ côi phàm nhân** ở **Thanh Khê Thôn**, vừa bị yêu thú (*Huyết Nhãn Yêu Lang*) giết chết ở bìa **Rừng Hắc Phong**.
  - Tỉnh dậy đồng thời thức tỉnh **Hệ Thống Thiên Đạo** (giao diện dạng trò chơi điện tử) và bắt đầu con đường tu tiên.
  - Các người chơi khác là ***Thiên Ngoại Khách*** (những linh hồn dị giới cũng xuyên không và sở hữu mảnh Hệ Thống tương đồng).
- **Cơ chế *Phong Vân Truyền Kỳ* đã lưu sẵn** *(chi tiết tại [`docs/research/04-classic-xianxia-and-games.md`](docs/research/04-classic-xianxia-and-games.md))*:
  - 3 tầng kỹ năng: **Chủ Động / Bị Động / Tự Động (lập trình thứ tự Lượt 1 → 2 → 3)** — đã hoạt động sẵn 3 ô Tự Động trong Prototype M1!
  - Các mảnh mở rộng M2–M4: học chéo phái qua **Tàng Kinh Các** Tông Môn có thuế linh thạch (`0%–20%`), ép *Linh Văn* lên trang bị, **Linh Thú `Hộ Chủ`** tank thay chủ, và **Trận Hình tổ đội**.

---

## 2. Bản đồ file hiện tại (Prototype M1)

```text
Du-an-1/
├── server.js                          # Express static + /api/health + WebSocket /ws (in-memory M1)
├── package.json                       # type: module, start: "node server.js", build: "node scripts/build-client.mjs"
├── scripts/build-client.mjs           # esbuild bundle src/client/main.js → public/game.bundle.js
├── src/
│   ├── shared/gameData.js             # Dữ liệu dùng chung: Avatar, Cảnh giới, Linh Căn, Kỹ năng, Vật phẩm, Quái, Zone, Quest
│   └── client/
│       ├── main.js                    # State machine (Title → Prologue → World ↔ Combat / Breakthrough), WebSocket, input, loop
│       ├── pixelArt.js                # Vẽ nền pixel Thanh Khê Thôn / Rừng Hắc Phong, công trình, đèn lồng, portal, quái pixel
│       └── vfx.js                     # Wrapper 2-buffer cho pixelfx (19 VFX, bảng màu Tu Tiên, chế độ Giảm chớp & rung)
├── public/
│   ├── index.html                     # Giao diện 4 màn hình + modal có toast nội bộ (không bị che sau lớp mờ)
│   ├── styles.css                     # Theme đêm cổ trang responsive desktop + mobile, khung preview cố định
│   ├── game.bundle.js                 # Bản build client từ esbuild
│   └── assets/sprites/                # 9 sprite CC0-1.0 copy từ nb3-pixel-character-craft
├── docs/
│   ├── gdd/
│   │   ├── 00-game-vision-and-architecture.md
│   │   └── 01-story-and-worldbuilding.md
│   └── research/                      # Đợt 1 & đợt 2 + README mục lục
└── .agents/skills/
    ├── nb3-pixel-character-craft/     # CC0-1.0 (art) + MIT (tools/docs)
    └── pixelfx/                       # MIT (244 VFX lập trình; đã xóa font không thuộc MIT)
```

---

## 3. Quy ước kỹ thuật bắt buộc (tránh lỗi & giữ tương thích triển khai)

1. **Không tạo `Dockerfile` hoặc `project.toml`** (giữ cấu trúc Node.js chuẩn để triển khai linh hoạt lên Cloud Run).
2. **Giữ `"start": "node server.js"`** trong `package.json`; dùng `bun install` / `bun run build` để cài gói và đóng gói client nhanh.
3. **Không dùng font/CDN bên ngoài** (như `fonts.googleapis.com`) — giữ font serif hệ thống hoặc self-host `woff2`.
4. **Không đưa lại font `PatchPixel-Regular.woff2`** (không thuộc giấy phép MIT).
5. **Không ghi chú tech-stack lên giao diện người chơi** (100% copy tiếng Việt đúng không khí tu tiên).
6. **Không ghi file nhân vật/tạm vào `.agents/skills/nb3-pixel-character-craft/`** (luôn xuất ra `pixel_chars/<ten>/` hoặc `public/assets/sprites/`).
7. **Quy tắc dùng `pixelfx` trong `src/client/vfx.js`:**
   - **Không truyền `{ palette: undefined }`** vào `createFx` (sẽ ghi đè `meta.options.palette` mặc định và gây crash!).
   - Với hiệu ứng thời tiết (`rain`, `fireflies`), luôn truyền `fxLayer: 'front'` để lớp sương/cỏ ở `drawBack` không che bản đồ pixel.
   - Mọi hiệu ứng `fx` mới dùng trong `gameData.js` phải được xác nhận tồn tại dưới `.agents/skills/pixelfx/src/fx/`.
8. **UX chuẩn:**
   - Lỗi/thông báo của modal luôn hiển thị **bên trong modal** (`panel-toast` / `combat-toast`).
   - `Lực chiến` (`LC`) luôn hiển thị rõ trên Header chính.
   - Tôn trọng công tắc **`Giảm chớp & rung`** (`reducedMotion`).

---

## 4. Phân chia công việc song song chống xung đột Git

Để 2 bên (chat chính và **`ai-pho`**) làm cùng lúc mà không đè file của nhau, hãy tách nhánh riêng từ `main`:

| Luồng / Nhánh đề xuất | Phụ trách | Phạm vi file sở hữu | Đầu việc cụ thể (M2) |
|---|---|---|---|
| **Nhánh chính (`main` / `feat/core-engine`)** | Chat hiện tại | `server.js`, `src/client/main.js`, `src/client/vfx.js`, `public/index.html`, `public/styles.css` | Cốt lõi engine, Multiplayer WebSocket (Tổ đội, Đấu Trường 1v1), hiệu ứng `pixelfx`, triển khai Cloud Run & gắn Firebase Auth/Firestore khi mở lưu trữ Cloud. |
| **Nhánh `feat/content-and-skills`** | **`ai-pho`** | `docs/gdd/*`, `src/shared/gameData.js` *(hoặc tách thêm `src/shared/quests.js`, `src/shared/skills.js`)* | Viết chi tiết **Chương 2 (*Thanh Hà Phường Thị*)**, mở rộng **20 kỹ năng MVP + Tâm Pháp Bị Động + Linh Văn trang bị** (kèm trần cứng `MST <= 65%`, `Né <= 55%`), thiết kế bảng **5 Tông Môn**, công thức luyện đan/ghép đan `10→1`, và cân bằng chỉ số quái/cảnh giới. |
| **Nhánh `feat/ui-and-sprites`** *(tùy chọn)* | **`ai-pho`** hoặc worker `/teamwork` | `src/client/pixelArt.js`, `public/assets/sprites/*` | Vẽ thêm tile/công trình cho *Thanh Hà Phường Thị*, thêm biến thể quái pixel (`boss`, `thảo dược`, `đan lô`), hoặc tạo thêm sprite nhân vật/linh thú bằng `nb3-pixel-character-craft` (theo quy tắc cách ly thư mục). |

---

## 5. Lệnh chạy & kiểm tra nhanh

```bash
bun install
bun run build          # Đóng gói src/client/main.js -> public/game.bundle.js
node --check server.js
PORT=8080 node server.js
```

> Khi tạo Pull Request trên GitHub từ nhánh `feat/...`, mô tả ngắn các file đã sửa và kết quả chạy `bun run build` để bên còn lại merge gọn gàng.

---
## Cập nhật đợt 2 — đánh tay real-time + góc nhìn Liminaut
- Thiết kế mới: [docs/gdd/02-realtime-combat-and-map-design.md](docs/gdd/02-realtime-combat-and-map-design.md) (thay §5 đánh theo lượt).
- **Trưởng code**: code/server/renderer. **ai-pho**: chỉ asset, nhánh `feat/assets-r2`, xem [docs/handoff/ASSET-SPEC-AI-PHO.md](docs/handoff/ASSET-SPEC-AI-PHO.md) (có prompt dán sẵn).
- Skill gamedev (Apache-2.0): `.agents/skills/gamedev/`.
- **Đã tích hợp PR #1 (`feat/assets-r2` — trọn bộ 10/10 lô asset từ `ai-pho`)** vào `main` cục bộ (`b427955`): Tilesets, Props tách tán, `hero_attack`, `mob_wind_wolf`, `mob_boar`, `boss_wolf_king`, 8 VFX + bitmap digits, FX sương/ánh sáng/lá rơi, UI HUD & icon kỹ năng/vật phẩm. Xem `public/assets/MANIFEST.md` & `public/assets/CREDITS.md`.
- Tài liệu tham khảo HD-2D & ánh sáng: [docs/research/06-hd2d-lighting-and-visual-references.md](docs/research/06-hd2d-lighting-and-visual-references.md).
- Bản thử nghiệm M2 chạy **Offline-first** (lưu `localStorage`, đánh tay real-time trực tiếp trên bản đồ; thêm `?online=1` để bật thử kết nối WebSocket M1/M3).

- GDD tham khảo định hướng M3–M5 (Trúc Cơ, Ngự kiếm phi hành, môn phái, quái mở rộng, tùy chọn Godot): [docs/research/07-gdd-reference-godot-roadmap.md](docs/research/07-gdd-reference-godot-roadmap.md).
