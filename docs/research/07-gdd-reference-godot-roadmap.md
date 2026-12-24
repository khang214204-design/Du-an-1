> Ghi chú: Đây là tài liệu GDD tham khảo do chủ dự án gửi kèm để định hướng các mốc phát triển về sau (M3–M5: Luyện Khí → Trúc Cơ mở **Ngự kiếm phi hành**, 5 môn phái Chính Đạo/Ma Đạo, luyện *Trúc Cơ Đan*, quái mở rộng *Hỏa Diệm Linh Lang* / *Bích Xà Yêu* / *Thạch Lôi Cự Quái* / *Hắc Dực Dạ Xoa* / *Cửu Vĩ Linh Hồ*, và tùy chọn đa nền tảng/Godot về sau).

# DỰ ÁN: GAME 2D TU TIÊN PIXEL (DU-AN-1)

Tài liệu thiết kế game (GDD) & Hướng dẫn triển khai dành cho AI/Subagents (Antigravity) trên engine **Godot**.

---

## 1. PHẠM VI MVP (GIAI ĐOẠN 1: LUYỆN KHÍ $\rightarrow$ TRÚC CƠ)
Mục tiêu tạo ra một vòng lặp gameplay (Core Loop) hoàn chỉnh, có thể chơi thử (playable prototype):
* **Khởi đầu:** Người chơi chọn nhân vật (Nam/Nữ), xuất hiện ở chân núi/thôn làng Tiên môn.
* **Săn quái & Thu thập:** Đánh *Hỏa Diệm Linh Lang* và *Bích Xà Yêu* để nhặt da, nanh, thịt yêu thú và hái dược thảo quanh bản đồ.
* **Chế tạo & Tu luyện:** Luyện *Tụ Khí Đan* để tăng tốc độ tích lũy Linh khí (EXP).
* **Đột phá:** Đánh bại Boss yêu thú đầu đàn kiếm nguyên liệu luyện *Trúc Cơ Đan* $\rightarrow$ Đột phá lên **Trúc Cơ kỳ**, mở khóa kỹ năng **Ngự kiếm phi hành** (bay nhanh qua địa hình).

---

## 2. DANH SÁCH NHÂN VẬT & QUÁI (PIXEL ART - BẢN QUYỀN SẠCH)

### Nhân vật chính (Player Characters)
* **Nam (Học Đồ Kiếm Tu / Tán Tu Đao Khách):** Áo bào gọn gàng, vũ khí khởi đầu là kiếm gỗ/kiếm sắt hoặc đao bản rộng.
* **Nữ (Thanh Y Tiên Tử / Thảo Dược Y Sư):** Dải lụa mềm mại, vũ khí là kiếm thanh mảnh hoặc hồ lô/pháp khí hỗ trợ.

### Yêu thú & Quái vật cơ bản (Monsters)
* **Cấp 1 (Luyện Khí sơ - trung kỳ):** *Hỏa Diệm Linh Lang* (sói lửa, tấn công áp sát), *Bích Xà Yêu* (rắn độc, bắn tia độc/gây rút máu).
* **Cấp 2 (Luyện Khí hậu kỳ - Boss khu vực):** *Thạch Lôi Cự Quái* (người đá phòng thủ cao, rơi nguyên liệu đột phá).
* **Mở rộng (Giai đoạn sau):** *Hắc Dực Dạ Xoa*, *Cửu Vĩ Linh Hồ*.

---

## 3. HỆ THỐNG CỐT LÕI (CORE SYSTEMS)

### A. Hệ thống Cảnh giới (Progression)
Mỗi cảnh giới chia làm Sơ kỳ - Trung kỳ - Hậu kỳ - Viên mãn (hoặc Tầng 1 $\rightarrow$ 9):
1. **Luyện Khí:** Tích tụ linh khí, dùng bùa chú/kiếm cơ bản.
2. **Trúc Cơ:** Mở khóa Ngự kiếm phi hành, chọn trường phái (Kiếm/Pháp/Đao).
3. **Kim Đan:** Bản mệnh Pháp bảo, đột phá có Lôi Kiếp nhẹ.
4. **Nguyên Anh:** Linh hồn xuất khiếu (cơ chế hồi sinh 1 lần).
5. **Hóa Thần $\rightarrow$ Luyện Hư $\rightarrow$ Hợp Thể $\rightarrow$ Độ Kiếp $\rightarrow$ Đại Thừa (Phi Thăng):** Nội dung End-game, lĩnh vực AoE, phân thân, vượt Thiên Lôi Kiếp.

### B. Môn phái & Công pháp
* **Chính Đạo:** Kiếm Tông (sát thương), Đan Thần Tông (hồi phục/buff), Trận Pháp Tông (khống chế).
* **Ma Đạo:** Huyết Ma Giáo (hút máu), Quỷ Môn (triệu hồi).
* **Phẩm cấp kỹ năng:** Hoàng $\rightarrow$ Huyền $\rightarrow$ Địa $\rightarrow$ Thiên $\rightarrow$ Thần/Tiên.

### C. Kinh tế & Chế tạo (Crafting)
* **Tiền tệ:** Linh Thạch (Hạ $\rightarrow$ Trung $\rightarrow$ Thượng $\rightarrow$ Cực phẩm).
* **Đan dược:** *Tụ Khí Đan* (tăng EXP), *Trúc Cơ Đan* (tăng % đột phá), *Hồi Khí Đan* (hồi máu/linh lực).
* **Trang bị (Pháp bảo):** Phàm khí $\rightarrow$ Pháp khí $\rightarrow$ Linh khí $\rightarrow$ Pháp bảo $\rightarrow$ Cổ bảo $\rightarrow$ Tiên bảo.

---

## 4. PHÂN CÔNG NHIỆM VỤ CHO ANTIGRAVITY (SUBAGENTS)

* **`game_designer`:**
  * Cân bằng chỉ số quái Cấp 1-2 và lượng Linh khí cần thiết để lên từ Luyện Khí tầng 1 đến Trúc Cơ.
  * Định nghĩa công thức chế tạo *Tụ Khí Đan* và *Trúc Cơ Đan* (số lượng nguyên liệu, tỉ lệ thành công).
* **`Pixel Artist`:**
  * Xuất sprite sheet (Idle, Walk, Attack, Hurt) kích thước chuẩn (ví dụ 32x32 hoặc 48x48) cho *Học Đồ Kiếm Tu*, *Thanh Y Tiên Tử*, *Hỏa Diệm Linh Lang*, và *Bích Xà Yêu*.
  * Tạo tileset cơ bản cho map chân núi (cỏ, đất, đá, dược thảo, cây cối).
* **`gameplay_coder` (Godot / GDScript):**
  * Lập trình hệ thống di chuyển 2D (top-down hoặc platformer tùy cấu hình dự án), cơ chế đánh thường + kỹ năng ngự kiếm cơ bản.
  * Xây dựng AI quái đơn giản (tuần tra $\rightarrow$ phát hiện $\rightarrow$ đuổi theo $\rightarrow$ tấn công) và hệ thống rớt vật phẩm (loot drop).
  * Lập trình hệ thống Cảnh giới (EXP, Đột phá, trừ nguyên liệu).
* **`ui_coder`:**
  * Thiết kế HUD cơ bản: Thanh Máu (HP), Thanh Linh Lực (MP), Thanh Linh Khí (EXP), nhãn hiển thị Cảnh giới hiện tại.
  * Giao diện Túi đồ (Inventory) và Bảng Luyện đan tối giản.
* **`qa_tester`:**
  * Kiểm thử vòng lặp: Đánh quái có rớt đồ đúng không $\rightarrow$ Có luyện được đan không $\rightarrow$ Đột phá lên Trúc Cơ có mở khóa kỹ năng bay không.