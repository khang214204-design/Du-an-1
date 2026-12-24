> ⚠️ **Cập nhật v0.2:** chiến đấu nay là **real-time đánh tay**, không theo lượt. §5 bên dưới đã lỗi thời — xem `02-realtime-combat-and-map-design.md`.

# GDD v0.1 — Tầm Nhìn, Thiết Kế Hệ Thống & Kiến Trúc (`Du-an-1`)

> **Trạng thái:** Bản nháp nền tảng `v0.1` (chưa khóa code M1 — còn 1 điểm xác nhận cuối về nhịp chiến đấu ở Mục 5).
> **Tên mã dự án:** `Du-an-1` *(tên thương hiệu game sẽ đặt sau khi chốt lore & bối cảnh riêng)*.

---

## 1. Tầm nhìn & 5 Trụ Cột Đã Chốt

Dựa trên các lựa chọn bạn đã chốt và tổng hợp từ 2 đợt nghiên cứu ([đợt 1](../research/01-game-references.md), [đợt 2](../research/04-classic-xianxia-and-games.md), [đồ họa & VFX](../research/02-graphics-and-vfx-skills.md)):

| Trụ cột | Lựa chọn đã chốt | Ý nghĩa triển khai |
|---|---|---|
| **1. Hướng game** | **Hướng 1 — Tu Tiên RPG Pixel 2D Top-Down / Isometric Bán-Idle** | Di chuyển real-time trên các bản đồ 2D pixel (*Động Phủ*, *Phường Thị*, *Tông Môn*, *Ngoại Vi*, *Bí Cảnh*) + vòng lặp tu luyện/trồng thảo/luyện đan/treo thưởng + sân khấu đấu pháp trực quan. |
| **2. Không khí & Tỷ lệ pixel** | **Cổ trang** | Bảng màu đêm thủy mặc/lam đen (`#07111a`) nhấn **vàng đèn lồng**, **ngọc bích trầm**, **đỏ chu sa**, font **`Noto Serif` tự host**. Nhân vật chủ lực **`studio_64`** (khởi nguồn từ 3 mẫu `cn_xianxia` sẵn có), linh thú **`quad_pet_64`** (`fox_spirit` + morph), 14 hành động NPC tông môn, VFX từ **`pixelfx`**. |
| **3. Nền tảng ưu tiên** | **Web-first** | Chạy mượt trên trình duyệt desktop & mobile (tải nhanh, không cần cài app), thiết kế responsive sửa lỗi tràn khung của *Tàn Đăng Vấn Tiên* và khoảng trống 2 bên của *Vô Định Tiên Đồ*. |
| **4. Chế độ chơi** | **Nhiều người chơi (Multiplayer)** | Kênh thế giới thấy người chơi khác di chuyển thời gian thực, chat Thế Giới/Tông Môn, tổ đội đi Bí Cảnh & săn Boss, Đấu Trường 1v1/tổ đội, Chợ/Đấu Giá người chơi, và **Tàng Kinh Các Tông Môn** học chéo kỹ năng. |
| **5. Chất liệu nội dung** | **Tu tiên truyền thống trước** | Hệ cảnh giới chuẩn cổ điển (*Luyện Khí → Phi Thăng*), Ngũ Hành & Dị Linh Căn, Phẩm cấp `Hoàng–Huyền–Địa–Thiên`, Luyện Đan / Luyện Khí / Trận Pháp, Bản Mệnh Pháp Bảo, Linh Thú, Tâm Ma & Thiên Kiếp. |

---

## 2. Vòng Lặp Lõi (Core Loop) — Cá nhân & Nhiều người chơi

### 2.1. Phiên chơi cá nhân (5–15 phút/lần hoặc treo máy nhẹ)
1. **Động Phủ (Bán-Idle):** Ngồi bế quan trong *Tụ Linh Trận* (tích Tu Vi kể cả lúc offline, giới hạn theo dung lượng trận), thu hoạch *Dược Viên*, luyện đan/ghép đan `10→1`, rèn/khảm *Linh Văn*, cho ăn/huấn luyện *Linh Thú*.
2. **Ngoại Vi & Treo Thưởng:** Ra bản đồ săn yêu thú, thu thập thảo dược/khoáng thạch, làm nhiệm vụ *Treo Thưởng* (có ghim sẵn **`📍 Rơi từ...`** học từ *Voidpath*).
3. **Chuẩn bị & Độ Kiếp:** Tích đủ Tu Vi → uống *Hộ Mạch Đan*, điều chỉnh *Đạo Tâm* / bật *Tụ Linh Trận* → bước vào **màn vượt Thiên Kiếp nhiều đợt sét** → đột phá đại cảnh giới & chọn **1 trong 3 `Đạo Quả`**.

### 2.2. Phiên chơi nhiều người chơi (Động lực xã hội & kinh tế)
- **Phường Thị (Hub chung):** Nơi người chơi đi lại gặp gỡ, xem ngoại trang/hào quang/linh thú của nhau, bày sạp hoặc giao dịch qua **Đấu Giá Hội**.
- **Tông Môn (Player-run Sects):** Xây nâng cấp *Linh Mạch* (tăng tốc bế quan toàn tông) và **Tàng Kinh Các** (cho phép đệ tử và người ngoài học kỹ năng chéo phái theo mức thuế linh thạch `0%–20%` do Chưởng Môn đặt).
- **Tổ Đội Bí Cảnh & Thú Triều (khung giờ cố định):** Lập đội 2–5 người xếp **Trận Hình**, săn Yêu Vương trong *Bí Cảnh*, phòng thủ *Thú Triều* chung server (kèm **thanh cột mốc cộng đồng đèn lồng** kiểu *Tàn Đăng Vấn Tiên*).
- **Luận Kiếm Đài (PvP 1v1 & 3v3):** So tài chiến thuật phối bộ *Chủ Động / Tự Động Lượt 1–2–3 / Bị Động / Linh Thú Hộ Chủ* giữa các tu sĩ.

---

## 3. Hệ thống Cảnh Giới Truyền Thống, Linh Căn & Độ Kiếp

### 3.1. Thang Cảnh Giới (Mở khóa tính năng dần — không đổ 9 tab ngay giây đầu!)

| Đại Cảnh Giới | Giai đoạn | Tính năng / Tab mở khóa mới |
|---|---|---|
| **0. Phàm Nhân** | Hướng dẫn 3 bước | Di chuyển, xem trước nhân vật, đánh mộc nhân, mở *Túi Đồ* & *Nhân Vật* |
| **1. Luyện Khí** | Tầng 1 → 10 | Khai mở **Linh Căn**, `Tu Luyện`, `Bí Thuật`, *Động Phủ* cơ bản & *Phường Thị* |
| **2. Trúc Cơ** | Sơ / Trung / Hậu / Viên Mãn | Mở **Tông Môn**, **Tàng Kinh Các** (học chéo phái), **Linh Thú**, *Đấu Giá*, **Đạo Quả #1** |
| **3. Kim Đan** | Sơ / Trung / Hậu / Viên Mãn | Mở **Bản Mệnh Pháp Bảo**, **Luyện Đan có Đan Lôi**, **Khảm Linh Văn**, *Lôi Kiếp 3 đợt*, **Đạo Quả #2** *(kèm chỉ dẫn rõ nhịp cày chuyển sang bí cảnh/đan/nhiệm vụ)* |
| **4. Nguyên Anh** | Sơ / Trung / Hậu / Viên Mãn | Mở **Luyện Hồn/Thần Thức**, **Bí Cảnh Tổ Đội 5 người**, **Đạo Quả #3** |
| **5. Hóa Thần** | Sơ / Trung / Hậu / Viên Mãn | Mở **Ý Cảnh / Đạo Vực** (hào quang sân đấu), *Tranh Đoạt Linh Mạch*, **Đạo Quả #4** |
| **6–9. Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp** | Mở rộng hậu kỳ | **Trận Hình Cao Cấp**, **Dị Hỏa Dung Hợp**, **Cửu Cửu Lôi Kiếp**, lộ trình **Phi Thăng** *(mùa giải/giới mới)* |

### 3.2. Ngũ Hành Linh Căn & Dị Linh Căn
- **5 hệ gốc:** `Kim`, `Mộc`, `Thủy`, `Hỏa`, `Thổ` (có tương sinh – tương khắc nhẹ ±15% để tạo chiều sâu khắc chế nhưng không làm phái nào vô dụng).
- **3 Dị Linh Căn hiếm:** `Lôi`, `Băng`, `Phong`.
- **Cân bằng kinh điển:**
  - *Thiên Linh Căn (1 hệ):* tụ khí +30% tốc độ, đột phá đầu dễ hơn, nhưng công pháp trái hệ bị giảm nhẹ hiệu quả.
  - *Song / Tam Linh Căn:* cân bằng giữa tốc độ tu luyện và phối chiêu.
  - *Tạp / Ngũ Linh Căn:* giai đoạn đầu tu chậm hơn 15%, nhưng **học và kích hoạt cộng hưởng Ngũ Hành chéo phái không bị phạt** (lối build late-game kiểu *Phàm Nhân Tu Tiên* × *PVTK*!).

### 3.3. Độ Kiếp, Tâm Ma & `Đạo Quả`
- **Tỷ lệ thành công hiển thị minh bạch** trước khi bấm (gồm *Căn cơ + Đạo Tâm + Đan dược hộ mạch + Trận pháp bảo hộ*).
- **Kiếp Nạn trực quan:** Đột phá từ *Kim Đan* trở lên kích hoạt **sân khấu Thiên Kiếp** (`lightning/storm-cloud`, `lightning/lightning-strike` đổi màu tím *Tử Lôi* / vàng *Kim Lôi*), cho phép người chơi dùng *Kỹ năng Tự Động Hộ Thể*, *Hộ Thân Phù* và *Hồi Khí Đan* để vượt qua 3–9 đợt sét. Thất bại sẽ trọng thương nhẹ / tụt phần nhỏ tu vi (không xóa nhân vật gây nản), thành công có cơ hội kích hoạt *Lôi Kiếp Tôi Thể* cộng chỉ số vĩnh viễn!
- **`Đạo Quả` (lấy cảm hứng *Nghịch Thiên Cải Mệnh*):** Chọn 1 trong 3 thiên phú đột biến lối chơi ở mỗi đại cảnh giới lớn (ví dụ: *Kiếm Tâm Thông Minh*, *Hỏa Chủng Thực Linh*, *Linh Thú Đồng Tâm*, *Tiên Thiên Đạo Thể*).

---

## 4. Hệ thống Kỹ Năng Đa Tầng (*Phong Vân Truyền Kỳ* × *Tu Tiên Truyền Thống*)

Đây là **linh hồn tạo sự khác biệt** cho `Du-an-1`: tự do phối chiêu cực sâu như *Phong Vân Truyền Kỳ*, nhưng bọc trong thuật ngữ & mỹ học tu tiên truyền thống dễ hiểu, kèm **giới hạn cân bằng (Hard Cap)** và **4 Bộ Gợi Ý Tân Thủ** (*Kiếm Tu Bộc Phát*, *Pháp Tu Ngũ Hành*, *Thể Tu Phản Chấn*, *Ngự Thú Hộ Chủ*).

### 4.1. Cấu trúc 5 tầng kỹ năng
1. **Tâm Pháp Bị Động (6 ô cơ bản, mở dần lên 8):** Cộng chỉ số nền (`Công`, `Thủ`, `Thần thức`, `Tốc độ`, `Kháng trạng thái`) và nội tại tương tác (tích tầng *Kiếm Ý*, xuyên kháng, bạo kích gây cháy...). **Quy tắc cân bằng:** đặt trần cứng **`MST` tối đa 65%**, **`Né tránh` tối đa 55%**, **`Đỡ đòn` tối đa 60%** để chống lỗi "bất tử" của PVTK cũ.
2. **Tự Động Hộ Thể (3 ô lập trình: `Lượt 1` / `Lượt 2` / `Lượt 3` hoặc điều kiện `HP < 40%`):** Học trực tiếp tinh hoa của PVTK! Đầu trận tự kích hoạt theo thứ tự cài sẵn — ví dụ *Lượt 1: `Chân Nguyên Hộ Thuẫn` → Lượt 2: `Tụ Khí Quyết` → Lượt 3: `Thần Hành Thuật`* — vừa tiện khi cày quái, vừa tạo đấu trí đọc bài khi PK!
3. **Chiêu Thức Chủ Động (4 ô, lên 5 ở Hóa Thần):** Đánh đơn bộc phát, đánh lan (AOE), khống chế/giải bùa/hồi sinh, hút máu/hồi phục, hoặc chiêu chiến thuật (*Huyền Quang Kết Giới* miễn thương 1 lượt, hồi chiêu dài).
4. **Linh Văn Trang Bị & Bản Mệnh Pháp Bảo (`Skill-on-Gear`):** Cho phép khảm *Linh Văn* (tương tự *ép skill* PVTK) lên trang bị để lấy kỹ năng bị động/hỗ trợ từ phái khác, cộng thêm 1 *Bản Mệnh Pháp Bảo* có chiêu kích hoạt riêng.
5. **Kỹ Năng Linh Thú (6 ô cơ bản, mở lên 10):** Đủ 3 tầng (Chủ Động / Bị Động / Tự Động), hỗ trợ build **Linh Thú `Hộ Chủ` Tank** (đỡ đòn cho chủ), *Linh Thú Công Kích*, hoặc *Linh Thú Tụ Khí* (hồi MP/Linh Lực). *(Dùng chỉ số `Độ Thân Mật` thay tuổi thọ mất pet vĩnh viễn: về 0 chỉ tạm nghỉ hồi phục bằng linh quả.)*

### 4.2. Học chéo phái qua **Tàng Kinh Các** của 5 Tông Môn khởi đầu

| Tông Môn | Hướng tu luyện sở trường | Chính / Trung / Ma | Kỹ năng đặc trưng cho phép học chéo |
|---|---|---|---|
| **Thanh Vân Kiếm Tông** | Kiếm Tu / Tốc độ / Bạo kích xuyên giáp | Chính đạo | Phi kiếm, Kiếm ý, *Trảm Tâm*, Kiếm trận |
| **Đan Đỉnh Cốc** | Hỏa Pháp / Luyện Đan / Hồi phục | Trung lập | Dị hỏa, *Tam Muội Chân Hỏa*, giải độc, đan dược buff |
| **Huyền Âm Ma Môn** | Ma Công / Hút máu / Khống chế | Ma đạo | *Hấp Huyết Đại Pháp*, *Hồn Ấn*, bùa suy yếu |
| **Vạn Thú Sơn Trang** | Ngự Thú / Thể Tu / Bảo hộ | Trung lập | *Linh Thú Hộ Chủ*, cường hóa máu/thủ pet, liên kích |
| **Thiên Cơ Trận Các** | Lôi–Băng Pháp / Trận Hình / Khiên | Chính đạo | *Lôi Kích*, *Băng Phong*, *Huyền Quang Kết Giới*, Trận tổ đội |

*(Tông môn do người chơi lập ở bản mở rộng có thể nâng cấp `Tàng Kinh Các` và tự đặt mức thuế linh thạch `0%–20%` để thu hút tán tu tới học bí tịch!)*

### 4.3. Ma trận 20 Kỹ Năng Khởi Đầu (MVP) ánh xạ trực tiếp sang `pixelfx`

*(Mọi `pixelfx` ID dưới đây đều đã kiểm tra tồn tại trong `.agents/skills/pixelfx/src/fx/`.)*

| # | Tên Kỹ Năng | Tầng | Phái / Hệ | Tác dụng cốt lõi | `pixelfx` ID | Tông màu `palette` |
|---|---|---|---|---|---|---|
| 1 | **Thanh Vân Kiếm Khí** | Chủ Động | Kiếm / Kim | Chém đơn 145% Công, tích 1 tầng *Kiếm Ý* | `melee/sword-slash` | Thanh Vân lam-trắng |
| 2 | **Vạn Ảnh Liên Trảm** | Chủ Động | Kiếm / Kim | Liên kích 3 nhịp, tăng sát thương theo *Kiếm Ý* | `moves/sword-combo` | Thanh Vân lam-trắng |
| 3 | **Ngự Kiếm Đột Tập** | Chủ Động | Kiếm / Phong | Lướt áp sát bạo kích cao, xuyên 15% Thủ | `moves/dash-strike` | Phong ngọc bích-trắng |
| 4 | **Tam Muội Chân Hỏa** | Chủ Động | Đan / Hỏa | Gây sát thương Pháp + *Thiêu Đốt* 2 lượt | `fire/flame-pillar` | Thanh Liên hỏa ngọc |
| 5 | **Liệt Hỏa Phần Thiên** | Chủ Động | Đan / Hỏa | Đánh diện rộng (AOE) toàn bộ mục tiêu | `fire/fire-ring` | Hỏa xích-kim |
| 6 | **Thiên Lôi Dẫn** | Chủ Động | Thiên Cơ / Lôi | Gọi sét đánh đơn, 25% gây *Choáng* 1 lượt | `moves/lightning-call` | Tử Lôi tím-trắng |
| 7 | **Cửu Tiêu Lạc Lôi** | Chủ Động | Thiên Cơ / Lôi | Sét truyền chuỗi qua 3 địch (AOE) | `lightning/chain-lightning` | Tử Lôi tím-trắng |
| 8 | **Hàn Băng Toái** | Chủ Động | Thiên Cơ / Băng | Đánh Pháp + *Đóng Băng / Giảm Tốc* | `ice/frost-nova` | Cửu U băng lam |
| 9 | **Hấp Huyết Ma Công** | Chủ Động | Huyết / Ma | Gây sát thương Ma + hút 30% thành HP | `shadow/soul-drain` | Huyết sát đỏ-đen |
| 10 | **Hồn Chú Hỗn Loạn** | Chủ Động | Huyết / Ma | Gây *Hỗn Loạn* hoặc giảm 20% Pháp Kháng | `shadow/hex-sigil` | Huyết sát đỏ-tím |
| 11 | **Hồi Xuân Quyết** | Chủ Động | Đan / Mộc | Hồi HP cho bản thân/đồng đội + xóa 1 độc | `nature/healing-bloom` | Mộc linh xanh ngọc |
| 12 | **Huyền Quang Kết Giới** | Chủ Động | Thiên Cơ / Quang | Miễn sát thương 1 lượt (cd 5 lượt; có thể buff lên Pet) | `holy/divine-shield` | Kim quang vàng ấm |
| 13 | **Chân Nguyên Hộ Thể** | **Tự Động (L1–3)** | Chung | Tạo lá chắn bằng 20% Max HP trong 2 lượt | `arcane/rune-circle` | Kim quang vàng ấm |
| 14 | **Tam Hoa Tụ Đỉnh** | **Tự Động (L1–3)** | Đan / Chung | +18% Công & +10% Bạo kích trong 3 lượt | `arcane/spell-charge` | Ngọc bích sáng |
| 15 | **Thần Hành Thuật** | **Tự Động (L1–3)** | Kiếm / Phong | +25% Tốc độ ra đòn trong 2 lượt | `status/haste` | Lam ngọc nhạt |
| 16 | **Linh Thú Hộ Chủ** | **Pet (Tự Động)** | Vạn Thú | Pet lao lên hứng thay 100% đòn đơn trong 2 lượt | `impacts/shield-block` | Hổ phách kim |
| 17 | **Kiếm Tâm Thông Minh** | Bị Động | Kiếm | +8% Bạo kích, bạo kích bỏ qua 10% Vật Thủ | *(icon/aura `impacts/crit-hit`)* | Lam trắng |
| 18 | **Bất Động Minh Vương** | Bị Động | Vạn Thú / Thể | +12% Max HP, +8% MST *(tính vào trần 65%)* | *(aura `holy/halo` mờ)* | Vàng đồng |
| 19 | **Ngũ Hành Quy Nhất** | Bị Động | Chung | +4% sát thương mỗi loại kỹ năng khác hệ đang mang | *(aura `arcane/magic-circle-cast`)* | Ngũ sắc nhạt |
| 20 | **Tiên Thiên Khí Hải** | Bị Động / **Linh Văn** | Chung | +15% Max Linh Lực, hồi 4% Linh Lực mỗi lượt | *(aura `pickups/xp-orb`)* | Ngọc lam |

*(Ghi chú: hiệu ứng nền cảnh quan dùng thêm `weather/fireflies`, `weather/fog`, `weather/cherry-blossoms`, `weather/rain`; độ kiếp dùng `lightning/storm-cloud` + `lightning/lightning-strike` + `ui/level-up`; rơi đồ dùng `pickups/loot-beam`.)*

---

## 5. Cơ chế Chiến Đấu & Trận Hình Tổ Đội

> **Đề xuất thiết kế:** **Di chuyển tự do Real-Time trên bản đồ 2D Top-Down + Đấu Pháp Theo Lượt Chiến Thuật (Turn-Based theo Tốc độ)** trên sân khấu 2D pixel (chuyển mượt từ bản đồ sang trận đánh hoặc mở trực tiếp ngay giữa cảnh).

**Vì sao đề xuất này là tối ưu nhất cho `Du-an-1`?**
1. **Phát huy 100% hệ thống kỹ năng *Phong Vân Truyền Kỳ*:** Kỹ năng **Tự Động Lượt 1 → 2 → 3**, **`Linh Thú Hộ Chủ`**, **`Huyền Quang Kết Giới`** buff lên pet, đọc bài đối thủ khi PK chỉ thực sự sâu sắc và rõ ràng trong combat theo lượt!
2. **Hợp với Web-first Multiplayer & Mobile:** Không bị phá hủy trải nghiệm do mạng lag/ping cao (so với ARPG thời gian thực trên trình duyệt), server kiểm chứng hoàn toàn kết quả chống hack dễ dàng.
3. **Tận dụng hoàn hảo `pixelfx` `createAct`:** Dễ dàn dựng nhịp *tích lực (wind-up) → chớp trắng → khựng đòn (hit-stop) → rung màn hình → giật lùi mục tiêu* cực kỳ mãn nhãn.
4. **Trận Hình Tổ Đội (2–5 người) trực quan:** Đặt đội hình *Tiền Phong (Hộ Chủ)* / *Hậu Phương (Kiếm–Pháp–Đan)* để kích hoạt:
   - **Lưỡng Nghi Kiếm Trận:** tăng Công & Bạo kích hàng sau.
   - **Huyền Vũ Hộ Trận:** tăng Thủ & MST cho tuyến trước.
   - **Ngũ Hành Tụ Linh Trận:** hồi Linh Lực & tăng sát thương nguyên tố khi đội có ≥ 3 hệ.

---

## 6. Kiến trúc Kỹ thuật Web-First Multiplayer & Lộ trình M1 → M4

### 6.1. Cấu trúc Monorepo TypeScript đề xuất (khi bắt đầu dựng code)
```text
Du-an-1/
├── apps/
│   ├── client/          # Vite + TypeScript + Phaser 3 (pixelArt: true) + HUD HTML/CSS cổ trang
│   │                    # Tích hợp pixelfx (live 2-buffer hoặc sprite sheets), Noto Serif tự host,
│   │                    # công tắc "Giảm chớp & rung" & lọc đồ họa (Độ Mượt / Hình Đẹp / Tiết Kiệm Pin)
│   └── server/          # Node.js + TypeScript + WebSocket (hoặc Colyseus) authoritative server:
│                        # quản lý kênh bản đồ, chat, phòng đấu pháp theo lượt, kinh tế & chống gian lận
├── packages/
│   └── shared/          # Công thức sát thương, giới hạn Hard Cap, bảng cảnh giới, định nghĩa 20 kỹ năng,
│                        # schema gói tin client↔server (dùng chung 1 nguồn sự thật!)
├── assets/              # Sprite cuối cùng từ nb3 (pixel_chars/*/out), tilemap, font Noto Serif, SFX/BGM
└── docs/                # research/ & gdd/
```

- **Xác thực & Lưu trữ:** Phễu không ma sát (vào chơi ngay bằng **tài khoản khách lưu mã trên thiết bị**, gắn nhãn rõ *"Chơi ngay (Lưu trên máy)"*, sau đó liên kết Google hoặc tài khoản/mật khẩu để đồng bộ thiết bị & mở giao dịch/PvP). Database triển khai dễ bằng SQLite (dev) → PostgreSQL / Firestore (production).
- **Quy ước UX sửa toàn bộ lỗi của 2 game tham khảo:**
  1. Toast/lỗi **luôn hiển thị bên trong modal hiện hành**, không bị che sau lớp mờ.
  2. **`Lực chiến`** luôn hiển thị ngay trên thanh Header chính.
  3. Khung preview nhân vật màn đầu có **kích thước cố định** — phóng to chỉ zoom camera bên trong canvas, không đẩy nút CTA trôi khỏi màn hình `1280×712`.
  4. **Self-host `Noto Serif`**, tùy chỉnh thanh cuộn đồng bộ nền tối `#07111a`, tách chuỗi văn bản chuẩn để dễ mở rộng ngôn ngữ.
  5. **Tôn trọng khả năng tiếp cận:** nút **`Giảm chớp & rung`** (giảm `light` của `pixelfx` còn 30% và tắt rung `act.shake`).
- **Pipeline đồ họa (`nb3-pixel-character-craft`):** MVP dùng **`studio_64` `topdown4`** (chỉ 3 lần sinh ảnh/nhân vật, `foot_y = 58`, `9 FPS` walk) + **`quad_pet_64`** (`fox_spirit`) + **14 hành động NPC** cho sinh hoạt tông môn/phường thị.

### 6.2. Lộ trình 4 Milestone (M1 → M4)

| Milestone | Mục tiêu chính | Kết quả kiểm chứng được (Deliverable) |
|---|---|---|
| **M1 — Prototype Lõi & Sân Khấu Đấu Pháp** | Dựng được vẻ đẹp *Cổ trang + Pixel + VFX* & cảm giác build PVTK | Màn tạo nhân vật (preview `studio_64` xoay/đi thử) → Bản đồ *Phường Thị* nhỏ đi bằng `WASD`/chạm → Vào sân khấu đấu pháp theo lượt 1v1 + Pet với **6–8 kỹ năng có VFX `pixelfx` sống động** + cài đặt **3 ô Tự Động Lượt 1–2–3** + nút `Giảm chớp & rung`. |
| **M2 — Vertical Slice Tu Tiên & Độ Kiếp** | Hoàn thiện vòng lặp cá nhân | *Động Phủ* (bế quan offline, Dược Viên, ghép đan `10→1`), *Treo Thưởng* (`📍 Rơi từ`), đầy đủ **20 kỹ năng MVP**, Linh Căn, **Độ Kiếp 3 đợt sét** chọn **`Đạo Quả`**, khảm *Linh Văn* trang bị, lọc bán rác. |
| **M3 — Multiplayer Thế Giới Chung** | Sống đúng chất Online | Authoritative server kênh bản đồ (thấy người chơi khác + linh thú đi lại thời gian thực), Chat Thế Giới / Tông Môn, **Tổ Đội & Trận Hình** đi *Bí Cảnh*, **Luận Kiếm Đài 1v1/3v3**, tài khoản Cloud Save. |
| **M4 — Tông Môn, Kinh Tế & Live-Ops** | Giữ chân dài hạn | **Tông Môn** người chơi quản lý + **Tàng Kinh Các** đặt thuế `0%–20%` học chéo phái, Chợ / **Đấu Giá Hội**, sự kiện **Thú Triều** kèm **cột mốc đèn lồng toàn server**, mở rộng lên Nguyên Anh / Hóa Thần / Dị Hỏa. |
