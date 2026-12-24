# GDD 01 — Cốt Truyện Mở Đầu & Thế Giới Quan (`Phàm Trần Vấn Đạo`)

> **Tên tạm thời (Working Title):** **Phàm Trần Vấn Đạo** *(Phàm Nhân Xuyên Không · Hệ Thống Thiên Đạo)*
> **Liên kết thiết kế tổng thể:** [00-game-vision-and-architecture.md](./00-game-vision-and-architecture.md)

---

## 1. Tiền đề cốt truyện gốc (Nguyên tác mở đầu)

> *"Từ một tai nạn bất ngờ ở thế giới hiện đại, linh hồn nhân vật chính xuyên không nhập vào thân xác một thiếu niên thợ săn mồ côi phàm nhân sống qua ngày ở ngôi làng nhỏ ven núi. Ngay khoảnh khắc tỉnh dậy giữa bìa rừng đẫm máu sau khi nguyên chủ bị yêu thú hạ sát, một giao diện tựa trò chơi điện tử — **Hệ Thống Thiên Đạo** — thức tỉnh trong thức hải, mở ra con đường khám phá thế giới tu tiên rộng lớn."*

Điểm mạnh của cốt truyện này:
- **Gắn kết chặt giữa cốt truyện và giao diện trò chơi:** Mọi thanh `Sinh Lực`, `Linh Lực`, `Tu Vi`, `No Bụng`, chỉ số `Lực Chiến`, nhiệm vụ và ô kỹ năng đều **hợp lý ngay trong thế giới game** nhờ Hệ Thống.
- **Khởi đầu gần gũi, dễ nhập vai:** Xuất thân phàm nhân thợ săn mồ côi giúp người chơi cảm nhận rõ sự khắc nghiệt của tu tiên giới ngay từ trận đầu tiên (không có gia tộc hùng mạnh chống lưng, phải tự săn yêu thú, hái thuốc và từng bước bước vào Luyện Khí).
- **Lý giải tự nhiên cho chế độ Nhiều Người Chơi (Multiplayer):** Các người chơi khác là những ***Thiên Ngoại Khách*** — những linh hồn dị giới cũng xuyên không vào các phàm nhân khắp hạ giới và sở hữu mảnh Hệ Thống tương đồng. Do đó *Truyền Âm Thế Giới*, tổ đội săn yêu thú, giao dịch phường thị và xây dựng Tông Môn đều khớp hoàn toàn với lore.

---

## 2. Cấu trúc Cảnh Mở Đầu (Cảnh 0 — Xuyên Không & Thức Tỉnh)

| Nhịp | Không khí hình ảnh | Nội dung chính | Mục tiêu trải nghiệm |
|---|---|---|---|
| **1. Tai Nạn Hiện Đại** | Nền đêm tĩnh, chớp sáng lướt qua, tiếng còi & khoảng lặng | Người chơi nhớ lại khoảnh khắc cuối cùng tại thế giới hiện đại trước khi ý thức bị cuốn vào khe nứt hư không. | Thiết lập gốc xuyên không rõ ràng, ngắn gọn, không lê thê. |
| **2. Thân Xác Thợ Săn** | Bìa rừng đêm mưa lất phất, sương mù, vết máu cạnh dao săn | Tỉnh dậy trong thân xác thiếu niên mồ côi sống bằng nghề săn bắn tại **Thanh Khê Thôn**. Ký ức cuối cùng của nguyên chủ ùa về: bị **Huyết Nhãn Yêu Lang** tập kích trọng thương. | Tạo cảm giác nguy hiểm sinh tử tức thời. |
| **3. Hệ Thống Thức Tỉnh** | Chớp vàng cổ kim + vòng phù văn xoay nhẹ dưới chân | `[ĐINH! KẾT NỐI LINH HỒN THÀNH CÔNG — HỆ THỐNG THIÊN ĐẠO KHỞI ĐỘNG]`. Quét nhanh thân xác: Cảnh giới *Phàm Nhân*, thể chất suy yếu, mở khóa kỹ năng săn cơ bản và `Chân Nguyên Hộ Thể` tân thủ. | Làm bật khoảnh khắc "wow" khi giao diện game thức tỉnh. |
| **4. Sống Sót Trước Yêu Lang** | Đẩy thẳng vào sân khấu đấu pháp 2D pixel (`pixelfx`) | Một con **Yêu Lang Bị Thương** (LC 38) quay lại kết liễu. Người chơi đánh trận đầu tiên có hướng dẫn nhịp đánh + VFX *Chém Ngang / Hỏa Phù / Hồi Máu*. | Cho người chơi **chơi thật ngay sau 20 giây** mở đầu. |

---

## 3. Địa Danh & Nhân Vật Khởi Đầu (Chương 1)

### 3.1. Hai bản đồ MVP (`Bìa Rừng Hắc Phong` ↔ `Thanh Khê Thôn`)

- **Bìa Rừng Hắc Phong (`forest`):** Vùng rừng núi sương đêm phía đông làng — nơi nguyên chủ gục ngã. Có cổ bia phủ rêu, đầm lầy/suối cạn, bụi **Thanh Tâm Thảo** phát sáng, **Mảnh Ngọc Giản Cổ** ẩn sau đàn lang và 3 bậc yêu thú (*Yêu Lang Bị Thương*, *Huyết Nhãn Yêu Lang*, *Độc Xà Rừng Đêm*, cùng tiểu Boss *Hắc Phong Lang Vương*).
- **Thanh Khê Thôn (`village`):** Ngôi làng phàm nhân yên bình ven núi với ánh đèn lồng vàng ấm, nhà gỗ ngói xám, ruộng dược nhỏ, cây cầu qua khe suối xanh và **Tụ Linh Thạch** cổ không ai trong làng hiểu công dụng (dành cho người chơi bế quan *Tu Luyện* tụ khí!).

### 3.2. Dàn NPC Chương 1 (dùng sprite CC0 `studio_64` & hành động đời thường)

| NPC | Vai trò | Sprite / Hoạt ảnh | Đóng góp vào cốt truyện |
|---|---|---|---|
| **Trần Bá** *(Lão Thợ Săn)* | Trưởng xóm săn bắn, người cưu mang nguyên chủ từ nhỏ | `npc_elder_tea.png` *(ngồi uống trà)* | Đưa **Hồi Khí Đan** & *Hỏa Phù* sơ cấp, kể lại chuyện yêu thú quanh rừng bất ngờ dữ tợn bất thường. |
| **Tô Nương** *(Dược Sư)* | Thầy thuốc hái dược ở bìa làng | `npc_herbalist_chat.png` *(trò chuyện)* | Thu mua *Thanh Tâm Thảo* & thịt yêu thú, đổi *Hồi Khí Đan* và gợi ý công dụng *Tụ Linh Thạch*. |
| **Mạc Kiếm Khách** *(Tán Tu)* | Tu sĩ Luyện Khí bị thương ghé qua làng | `npc_scout_bow.png` *(chắp tay hành lễ)* | Người đầu tiên xác nhận thế giới này có **tu tiên**, chỉ dẫn cách hấp thu linh khí qua *Mảnh Ngọc Giản Cổ* để bước vào *Luyện Khí*. |
| **Linh Khuyển Tiểu Hoàng** | Chú chó săn trung thành của nguyên chủ | `pet_shiba.png` | Chờ ở cổng làng; mở lối cho hệ thống *Linh Thú* (nuôi dưỡng, tiến hóa, `Hộ Chủ` ở M2+). |

---

## 4. Mạch Nhiệm Vụ Chương 1 (4 Hồi — Dẫn dắt đến Luyện Khí Tầng 1)

1. **Hồi 1 — Sống Sót Giữa Rừng Đêm:** Hạ *Yêu Lang Bị Thương* ngay sau khi thức tỉnh Hệ Thống → nhận *Thịt Yêu Lang*, *Linh Thạch Vụn* và hồi phục tinh thần.
2. **Hồi 2 — Trở Về Thanh Khê Thôn:** Men theo lối mòn về làng báo bình an cho **Trần Bá**, ghé **Tô Nương** học cách dùng đan dược và nghe **Mạc Kiếm Khách** nói về thế giới tu tiên.
3. **Hồi 3 — Bí Mật Rừng Hắc Phong:** Thu thập **2 Thanh Tâm Thảo**, săn thêm yêu thú để thu **Mảnh Ngọc Giản Cổ** (dị vật khiến *Huyết Nhãn Yêu Lang* nổi điên).
4. **Hồi 4 — Khai Mở Tiên Lộ:** Tới **Tụ Linh Thạch** ở quảng trường làng ngồi *Tu Luyện* (hoặc dùng đan từ Tô Nương) đạt **100 Tu Vi** → kích hoạt **Đột Phá: Phàm Nhân → Luyện Khí Tầng 1**, hứng tia sét *Khai Mạch*, chọn **1 trong 5 Ngũ Hành Linh Căn** và mở khóa kiếm khí / lôi pháp!

---

## 5. Hướng Mở Rộng Các Chương Sau (M2 → M4)
- **Chương 2 — Thanh Hà Phường Thị:** Cùng các *Thiên Ngoại Khách* khác rời làng ra phường thị tu sĩ, giao dịch/đấu giá, nhận nhiệm vụ *Treo Thưởng* (`📍 Rơi từ...`) và bái nhập 1 trong **5 Tông Môn**.
- **Chương 3 — Huyết Sắc Bí Cảnh & Độc Cô Mạch:** Điều tra nguồn gốc các *Mảnh Ngọc Giản* (mảnh tàn khuyết của Hệ Thống/công pháp thượng cổ), tranh đoạt tài nguyên Trúc Cơ và gặp **Đan Lôi** / **Lôi Kiếp**.
- **Chương 4 — Tông Môn Chiến & Thú Triều:** Hợp lực xây *Tàng Kinh Các* (cơ chế học chéo phái + thuế linh thạch lấy cảm hứng từ *Phong Vân Truyền Kỳ*), phòng thủ *Thú Triều* chung server.
