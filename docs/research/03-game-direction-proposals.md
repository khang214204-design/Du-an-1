# Đề xuất Biến tấu & Định hướng cho `Du-an-1`

Thay vì sao chép nguyên mẫu bất kỳ tựa game nào, tài liệu này kết nối **những mảng tốt nhất** từ cả 4 nguồn tham khảo đợt 1 thành một công thức riêng dễ triển khai, nhẹ cho web/mobile, nhưng vẫn có chiều sâu và "chất" tu tiên.

---

## 1. Bản đồ ghép nối 4 nguồn tham khảo

| Trụ cột của `Du-an-1` | Học / Lấy từ đâu | Biến tấu thành bản sắc riêng |
|---|---|---|
| **Chiều sâu hệ thống & nhịp chơi** | **Vô Định Tiên Đồ** *(cơ chế)* | Giữ lõi: kinh tế Ngày/Thể lực hoặc Linh lực, `Tâm cảnh & Nhân quả` ảnh hưởng chính–tà & giá cả, đột phá có rủi ro thật, `Lực chiến` hiện rõ ngay HUD, cổng cảnh báo trước trận nguy hiểm, ấp trứng `Linh thú`, bộ QOL (`📍 Rơi từ`, lọc rác, ghép đan). **Giảm tải:** mở tab dần theo cảnh giới, không đổ 9 tab ngay giây đầu. |
| **Thẩm mỹ & Trải nghiệm vào game** | **Tàn Đăng Vấn Tiên** *(thẩm mỹ & UX)* | Nền đêm thủy mặc/lam đen (`#07111a`) nhấn vàng đèn lồng + ngọc bích + `Noto Serif` tự host; màn đầu cho **xoay/đi thử nhân vật pixel 2D** trong khung cố định (không đẩy layout); vào chơi ngay kiểu khách gắn thiết bị (đổi nhãn rõ ràng), gắn tài khoản Cloud sau; có nút **`Giảm chớp & rung`** và **cột mốc cộng đồng**. |
| **Đồ họa Nhân vật & Linh thú** | **`nb3-pixel-character-craft`** *(CC0 + MIT)* | Dùng `studio_64` (từ 3 mẫu `cn_xianxia` sẵn có) để tạo bộ nhân vật riêng + `quad_pet_64` (`fox_spirit` + biến thể morph) cho linh thú đồng hành + 14 động tác NPC đời thường (hành lễ, uống trà, trò chuyện) cho tông môn/phường thị. |
| **Chiêu thức VFX & Lực đánh** | **`pixelfx`** *(MIT)* | Đổi `palette` các VFX sẵn có sang hệ màu Tu Tiên (Kiếm khí, Tử Lôi, Thanh Liên Hỏa, Cửu U Băng, Kim Quang Độ Kiếp, Huyết Sát Ma Công). Tận dụng `createAct` / timing `windup` + **hit-stop** + rung màn hình để mỗi cú xuất kiếm, trận pháp hay Thiên Kiếp đều có sức nặng thị giác. |

---

## 2. Đề xuất 3 hướng game cụ thể để lựa chọn

### Hướng 1 — Tu Tiên RPG Pixel 2D Top-Down / Isometric Bán-Idle *(Cân bằng nhất)*
- **Lối chơi:** Nhân vật di chuyển trực tiếp trong một số cảnh nhỏ (Động phủ, Tông môn, Phường thị, Bí cảnh) kết hợp bảng thao tác nhanh (Bế quan, Luyện đan, Đột phá, Treo thưởng, Săn yêu thú) và màn đấu pháp theo lượt/tự động có VFX.
- **Tài nguyên dùng ngay:** `studio_64` (`topdown4` chỉ 3 lần sinh ảnh/nhân vật, hoặc `iso8` 5 lần), `quad_pet_64` (linh thú chạy theo sau), 14 hành động NPC cho tông môn sống động, `pixelfx` cho chiêu thức + cột sáng rơi đồ + thời tiết (`cherry-blossoms`, `fireflies`, `fog`, `rain`).
- **Ưu điểm:** Gần cảm giác nhập vai thế giới tu tiên nhất, hình ảnh bán được ngay ở màn hình đầu, tận dụng tối đa cả 2 bộ skill.
- **Đánh đổi:** Cần thiết kế map 2D/isometric & va chạm (có thể mượn ý tưởng từ `nb3-pixel-scene-craft` sau này).

### Hướng 2 — Hành trình Tu Tiên Node-Based + Đấu Pháp Pixel Art trực quan *(Nhanh ra MVP, sâu hệ thống nhất)*
- **Lối chơi:** Di chuyển giữa các địa danh bằng bản đồ nút gọn gàng & nhật ký giàu văn phong (học **Voidpath**), nhưng **mọi khoảnh khắc cao trào** (tạo nhân vật, bế quan tụ khí, độ kiếp sét đánh, đấu pháp 1v1 cùng linh thú) đều mở **sân khấu Pixel Art sống động** với sprite `studio_64`/`heroic_128` + hiệu ứng `pixelfx` toàn phần (wind-up, hit-stop, shake, chữ sát thương).
- **Tài nguyên dùng ngay:** Tỷ lệ đầu tư art thấp (chỉ cần 1–2 hướng nhân vật `E`/`SE` hoặc `heroic_128` sắc nét cho màn đấu pháp), nhưng dồn sức viết lore, công pháp, kỳ ngộ, `Tâm cảnh`, `Nghề` và cân bằng chỉ số.
- **Ưu điểm:** Làm xong bản chơi thử cực nhanh trên web & mobile, giữ được toàn bộ chiều sâu nhập vai/roguelike tu tiên mà **vẫn đẹp mắt vượt trội** so với game thuần chữ!
- **Đánh đổi:** Không đi lại tự do bằng phím `WASD` trong bản đồ mở.

### Hướng 3 — Tu Tiên Màn Hình Ngang 2D Side-Scroller Chibi + Quản Lý Động Phủ *(Nhẹ chi phí vẽ nhất)*
- **Lối chơi:** Nhân vật chạy ngang qua các ải yêu thú/bí cảnh kiểu màn hình ngang (`side2` MapleStory), tung phi kiếm/pháp bảo `pixelfx`, quay về động phủ/tông môn để bế quan, trồng linh dược và ấp linh thú.
- **Tài nguyên dùng ngay:** `side_chibi_64` (`side2`) — **rẻ nhất toàn bộ pipeline** (chỉ 1 lần tạo ảnh `1×4` cho cả 2 hướng Trái/Phải!), cực hợp với chuyển động chém/lướt ngang sẵn có của `pixelfx` (`src/fx/moves/` vốn thiết kế hướng phải!).
- **Ưu điểm:** Chi phí đồ họa thấp nhất, khớp tự nhiên 100% với trục ngang của `pixelfx` (`moves/sword-combo`, `moves/dash-strike`, `moves/lightning-call`).
- **Đánh đổi:** Phong cách chibi dễ thương — cần kiểm tra xem có hợp không khí truyện tu tiên mà bạn muốn hướng tới không (u ám/hào hùng hay nhẹ nhàng/hài hước).

---

## 3. 5 câu hỏi chốt nhanh khi bạn quay lại ngày mai

Bạn chỉ cần trả lời ngắn gọn 5 ý sau (kèm gửi thêm truyện tu tiên nếu có), mình sẽ lên ngay **bản thiết kế cốt lõi (GDD v0.1)** và dựng prototype đầu tiên:

1. **Hướng game ưu tiên:** Hướng **1** *(Top-Down/Isometric)*, Hướng **2** *(Node-Based + Sân khấu đấu pháp Pixel)*, hay Hướng **3** *(Màn hình ngang `side2`)*?
2. **Không khí & Tỷ lệ Pixel:** Nghiêng về **hào hùng/cổ trang đêm tối** (`studio_64` hoặc `heroic_128`) hay **nhẹ nhàng/dễ thương** (`cozy_48` / `side_chibi_64`)?
3. **Nền tảng ưu tiên trước:** Chạy **Web trước (mobile-first hay chia đôi desktop?)** hay nhắm engine khác (Godot/Unity)?
4. **Chế độ chơi ở bản đầu:** Chơi đơn lưu trên máy / Cloud Save + bảng xếp hạng nhẹ (giống Voidpath), hay muốn tính tới co-op / MMO sau này?
5. **Chất liệu truyện tu tiên sắp gửi:** Bạn có muốn bám theo hệ cảnh giới truyền thống (*Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần...*) hay muốn sáng tạo một hệ cảnh giới / cơ chế đặc trưng riêng (ví dụ: song tu Tiên–Võ, Đèn Hồn, Linh Căn dị biến, Luân Hồi...)?
