# Phân tích 2 Tựa Game Tu Tiên Tham Khảo

Tài liệu này tổng hợp những gì quan sát được trực tiếp từ 2 tựa game tu tiên trên nền web, bóc tách **điểm hay nên học hỏi & biến tấu** và **điểm yếu UX/UI cần tránh** khi thiết kế `Du-an-1`.

---

## 1. Vô Định Tiên Đồ (`Voidpath`)

- **Địa chỉ:** https://play.voidpathgrown.workers.dev/ *(Bản thử nghiệm 3)*
- **Ngôn ngữ:** Song ngữ **Tiếng Việt** (gốc) / **English**, chuyển ngay từ màn mở đầu hoặc trong tab `Hệ thống`.
- **Truy cập:** **Chơi ngay không cần đăng nhập** (chế độ khách tặng sẵn bộ tân thủ 4 món `[Lam]`, 1 trứng linh thú `[Lam]` đang ấp và `Hồi Khí Đan`). Tài khoản `Cloud Save` chỉ bắt buộc khi đồng bộ liên thiết bị, vào `⚔️ Đấu Trường Tiên Đồ` (Arena Rank), hoặc gửi tin nhắn ở `💬 Thế Giới` (khách vẫn đọc được chat).

### 1.1. Quy mô & Phong cách thị giác
- Giới thiệu trên màn khởi đầu: **23 map**, **18 phẩm giai** (trang bị & bí tịch), **41 đại cảnh giới**.
- **Thẩm mỹ:** RPG chữ tối giản (dark-mode text RPG), không dùng sprite pixel hay thủy mặc sáng. Nền xanh đen sâu (`#0b111a` / `#0f1722`), viền xám xanh dịu (`#1e293b`), nhấn vàng đồng cổ cho tiêu đề và quyền lợi tông môn, xanh ngọc cho tu vi/sẵn sàng đột phá, đỏ san hô cho máu/cảnh báo, mã màu phẩm cấp quen thuộc (`Trắng` / `Lục` / `Lam` / `Cam` / `Đỏ`...).
- **Bố cục:** Một cột dọc trung tâm (kiểu mobile-first ~500–700px) gồm:
  1. **Header nhân vật:** `Đạo hiệu`, nút âm thanh, thư (`📬`), sự kiện mùa (`🎄 Noel`), `Cảnh giới`, Ngày & vị trí, Nghề & Thế lực, `Linh thạch (lt)`, và 3 thanh ngang (`Tu vi`, `Sinh lực`, `No bụng`).
  2. **Thanh 9 tab:** `Thuộc tính`, `Trang bị`, `Túi đồ`, `Thú`, `Nghề`, `Thế lực`, `Treo thưởng`, `Thư`, `Hệ thống` (mở dạng modal đè lên màn hình chính).
  3. **Nhật ký hành trình:** Khung log cuộn có nút `Thu gọn`, tô màu theo loại sự kiện.
  4. **Lưới nút hành động theo ngữ cảnh:** Tự thay đổi theo trạng thái khám phá / thị trấn / chiến đấu / di chuyển / cửa hàng.
  5. **Footer cố định:** `⚔️ Đấu Trường`, `☁️ Cloud Save` và nút nổi góc phải `💬 Thế Giới`.
- **Chi tiết không khí theo mùa:** Dịp sự kiện `Đêm Đông Thánh Đản` có hiệu ứng tuyết rơi và gờ tuyết đọng ngay trong khung nhật ký, kèm nhạc nền tiên cảnh (có thanh chỉnh âm lượng).

### 1.2. Hệ thống & Cơ chế nổi bật

1. **Khởi tạo nhân vật mở rộng (7 xuất thân):**
   - `Đạo hiệu` (để trống tự sinh, đổi lại tốn `10K lt`), giới tính người (`Nam`/`Nữ`).
   - 7 xuất thân: `Tự do` *(ngẫu nhiên thành người, cây cỏ, đá, linh thú hoặc đồ vật vừa khai linh trí)*, `Ngẫu nhiên trong các đề xuất`, `Cô nhi phàm nhân`, `Con em gia tộc sa sút`, `Đệ tử ngoại môn`, `Kẻ sống sót sau diệt môn`, `Hồ ly con khai linh trí`.
2. **Bộ chỉ số sâu + 5 trục `Tâm cảnh & Nhân quả`:**
   - **Cơ bản:** `Sinh lực`, `Vật công`, `Pháp công`, `Vật thủ`, `Pháp kháng`, `Tốc độ`, `Thần thức`, `Vận khí`.
   - **Chiến đấu & Nguyên tố:** `Tỷ lệ bạo kích`, `Sát thương bạo kích`, `Độc công`, `Hỏa công`, `Băng công`, `Quang công`, `Ám công`.
   - **Tách bạch nguồn sát thương mỗi đòn:** `Vật lý + Pháp thuật + Nguyên tố + Linh thú = Tổng`.
   - **5 trục Tâm cảnh & Nhân quả:** `Đạo tâm`, `Sát khí`, `Chấp niệm`, `Lòng tin`, `Công đức`. Đây **không chỉ là chỉ số trang trí**: chúng ảnh hưởng điều kiện gia nhập tông môn chính/tà, giá mua gốc trong cửa hàng, và cần tịnh hóa bằng `Tịnh Hồn Lộ`, `Thanh Tâm Thảo`, `Tịnh Tâm Đan` hoặc đi `Bố thí linh thạch`.
3. **Vòng lặp hành động theo Ngày (`Ngày`) & Sinh tồn (`No bụng`):**
   - Các hành động (`Tu luyện`, `Thám hiểm`, `Nghỉ ngơi dưỡng thương`, `Săn linh thú`, `Đi nơi khác`) đẩy ngày trôi và tiêu hao `No bụng` (ví dụ `-3` mỗi hành động).
   - Thắng trận tự có dòng *"Ngươi xẻ thịt ăn tạm cho đỡ đói"* giúp hồi `No bụng` — tạo nhịp sinh tồn tự nhiên, không bắt người chơi spam ăn đồ lặt vặt mỗi lượt.
4. **Đột phá có rủi ro thật:**
   - Cảnh giới đầu (`Phàm Thể`) tích `Tu vi` bằng `Tu luyện`. Đạt `20/20` mở nút `Đột phá Luyện Khí tầng 1 (đại cảnh giới)`.
   - Đột phá **có thể thất bại** (*"Đột phá thất bại, kinh mạch chấn động!"*), làm tụt `Tu vi` (-10) và mất ~35% `Sinh lực`.
   - *(Ghi chú từ thảo luận người chơi trong kênh Thế Giới)*: Từ khoảng `Kim Đan`, `Tu luyện` thụ động không còn cộng tu vi như đầu game, buộc chuyển sang cày nhiệm vụ, săn thưởng, chiến đấu và dùng đan dược.
5. **Chiến đấu theo lượt & Cổng cảnh báo `Lực chiến`:**
   - Trước các trận rủi ro (`Thông Thiên Tháp`, `Săn linh thú`), game hiện bảng so sánh `Lực chiến` và cho chọn `⚔️ Chấp nhận rủi ro` hoặc `🏃 Bỏ chạy` — đồng thời cảnh báo rõ: **đã vào trận là không thể rút lui**.
   - Trong trận có: `Giao chiến tự động (1 lượt)` (tóm gọn gọn gàng như `[Tự động 2 hiệp]`), `Tấn công`, `Tuyệt kỹ: Tụ Khí Nhất Kích` (1.6× Vật công), `Thần thức áp chế (1 lần/trận)`, và `Uống Hồi Khí Đan` (giới hạn `0/3` viên/trận).
6. **Hệ thống Thế giới, Kinh tế, Nghề, Tông môn & Linh thú:**
   - **Bản đồ nút (Node-based):** `Nơi khởi nguyên` (an toàn) nối sang `Làng Thanh Hà` (thị trấn); map cao hơn mở theo cảnh giới.
   - **Thị trấn:** `Cửa hàng & Lò rèn` (mua nhanh `x1/x10/x50/x100`, nhờ thợ rèn chế đồ, mua thảo mộc, **ghép đan 10→1**, mua `Đá cường hóa` & `Đá Cầu Vồng`, lương thực, cài đặt `Mốc bán rác`), `Thông Thiên Tháp` (leo tháp vô tận), `Bố thí linh thạch (+5 Công đức)`, sự kiện ngẫu nhiên `Đấu giá hội`.
   - **Trang bị (8 ô):** `Vũ khí`, `Giáp`, `Bội phù`, `Mũ`, `Giày`, `Nhẫn` (khóa), `Pháp bảo` (khóa), `Hộ mệnh phù` — có kích hoạt bộ (`Bộ Tân Thủ 4/6: Phá Giáp`), khóa ô và nút `Tự mặc đồ tốt hơn`.
   - **Linh thú (`Thú`):** Ấp từng trứng theo số ngày trong game (`0/6 ngày` → `Bạch Lang [Lam] Ấu thú`). Linh thú đánh phụ độc lập, kế thừa % công chủ (ví dụ `9%`), cho ăn thảo mộc để lớn (`Cho ăn hết`) và khóa để tránh bán/thả nhầm.
   - **13 `Nghề` & `Bí tịch`:** `Tán tu`, `Kiếm Tu`, `Thể Tu`, `Quang Minh Pháp Sư`, `Nguyên Tố Pháp Sư`, `Dạ Ma`, `Độc Sư`, `Thú Sư`, `Huyết Ma Tu`, `Lôi Pháp Sư`, `Trận Pháp Sư`, `Đan Sư`, `Tử Linh Pháp Sư`. Cấp `Lv.0 → 100` bằng cách hấp thụ `Bí tịch` đúng phẩm giai (`1→18`, sau đó `19→100`). Điểm thiết kế thông minh: mọi nghề đều cộng chỉ số cơ bản, nhưng chỉ nghề chính mới hưởng bonus +10%.
   - **5 `Thế lực`:** `Thanh Vân Tông`, `Huyết Sát Môn`, `Vạn Bảo Thương Hội`, `Linh Thú Cốc`, `Dược Vương Cốc` — yêu cầu cảnh giới/nhân quả/tài nguyên khác nhau, trả bổng lộc định kỳ mỗi 30 ngày và theo năm (tăng dần theo thâm niên).
   - **Treo thưởng (`Bounties`):** Tối đa 3 nhận cùng lúc, giới hạn ngày thực (`0/12` treo thưởng, `0/10` nhiệm vụ, reset 00:00), có **ghim nơi rơi vật phẩm** (`📍 Rơi từ: Làng Thanh Hà (Trộm vặt)`).
   - **Live-Ops:** Sự kiện `Thú Triều` hàng ngày (12:00 & 20:00 VN) và sự kiện mùa Noel (Boss `Tuyết Ảnh Tuần Lộc Vương`, đổi quà `Ông Già Santa`, BXH toàn server `🧦 BXH Tất Đỏ`).

### 1.3. Điểm sáng đáng học hỏi
- **Cổng rủi ro `Lực chiến` trước trận không thể chạy:** vừa giữ được sự căng thẳng kiểu roguelike, vừa tôn trọng thời gian người chơi.
- **Anti-spoiler phẩm cấp:** mục `Hệ thống` ẩn các bậc phẩm giai cao hơn bằng `🔒 ???` cho tới khi người chơi thực sự chạm tới.
- **Hệ QOL rất thực tế:** lọc bán rác theo phẩm cấp, ghép đan 10→1, `Cho ăn hết` linh thú, ghim `📍 Rơi từ...` trên nhiệm vụ treo thưởng, tóm tắt đánh nhanh 1 lượt.
- **5 trục `Tâm cảnh & Nhân quả` gắn thẳng vào cơ chế chơi** (chính đạo vs ma đạo, giá shop, bổng lộc).

### 1.4. Điểm yếu & ma sát UX cần tránh
1. **Modal che mất phản hồi ở `Nhật ký hành trình`:** Khi người chơi bấm nhận nhiệm vụ/gia nhập tông môn lúc không ở thị trấn, thông báo lỗi lại in vào nhật ký *phía sau* modal khiến người chơi tưởng nút bị liệt. **Cách khắc phục cho `Du-an-1`:** luôn hiện toast/banner lỗi ngay *bên trong* modal hoặc gần nút vừa bấm.
2. **Giấu `Lực chiến` khỏi Header và tab `Thuộc tính`:** Phải vào `Trang bị` hoặc trước trận đánh mới thấy rõ. **Khắc phục:** đặt `Lực chiến` ngay trên HUD chính.
3. **Sót dịch tiếng Việt khi chuyển sang `EN`:** Một số thông báo động (`CẢNH BÁO NGUY HIỂM TÍNH MẠNG!`, `Đo lường thực lực`, `Đấu giá hội`, `💬 Thế Giới`) vẫn lẫn tiếng Việt. **Khắc phục:** tách 100% chuỗi hiển thị vào file i18n ngay từ đầu nếu làm đa ngôn ngữ.
4. **Lãng phí không gian màn hình desktop & thanh cuộn mặc định:** Khung giữa chiếm ~50% chiều ngang trên màn 1280×712, và thanh cuộn sáng mặc định của trình duyệt lệch tông nền tối. **Khắc phục:** bố cục responsive 2–3 cột trên desktop và style scrollbar đồng bộ.
5. **Phụ thuộc font ngoài (`fonts.googleapis.com`) & thiếu `favicon.ico` (404):** Môi trường mạng hạn chế sẽ rơi về font mặc định. **Khắc phục:** self-host font tiếng Việt trong repo.
6. **Không báo trước mốc đổi nhịp gameplay (như `Kim Đan`):** Người chơi bất ngờ khi `Tu luyện` ngừng cộng tu vi. **Khắc phục:** hiển thị chỉ dẫn trực quan/mốc chuyển giai đoạn ngay trên nút hoặc bảng cảnh giới.
7. **Mở đầu quá dày chữ:** Thả người chơi thẳng vào 9 tab, 8 ô đồ, 5 trục tâm cảnh và 13 nghề ngay giây đầu. **Khắc phục:** mở khóa tab dần theo cảnh giới hoặc có hướng dẫn 3 bước ngắn gọn.

---

## 2. Tàn Đăng Vấn Tiên

- **Địa chỉ:** https://play.tandangvantien.com/ *(Bản Alpha `2312.1`)*
- **Ngôn ngữ:** `Tiếng Việt` (mặc định), `English · Beta`, `繁體中文 · Beta`.
- **Truy cập:** **Không có chế độ sandbox/demo không tài khoản.** Tuy nhiên màn hình đầu cho phép chọn `Nam tu`/`Nữ tu`, đặt tên (2–14 ký tự) và bấm `Tạo tài khoản` để chơi ngay bằng **tài khoản khách lưu mã trên thiết bị** (theo `dieu-khoan.html`), sau đó mới cần gắn tên đăng nhập/mật khẩu hoặc Google để đồng bộ sang ứng dụng Android.

### 2.1. Phong cách thị giác lai (Hybrid Art Direction)
- **Nền Key Art:** Minh họa cổ trang đêm trăng u huyền — tháp lầu nhiều tầng nối cầu treo qua vách đá, thác nước, hoa bỉ ngạn đỏ dưới chân núi, trăng tròn lớn và kiếm khách cầm chiếc đèn lồng ánh vàng ấm (*Tàn Đăng*) nhìn xuống vực sương.
- **Nhân vật trong game:** **Sprite 2D pixel art độ chi tiết cao** (`Nam tu` — *Vân Tiêu Kiếm Tôn*, `Nữ tu` — *Huyền Dạ Lưu Tiên (Nữ)*, và ngoại trang sự kiện *Lạp Ảnh Cẩm Y* đội nón lá/đấu lạp kèm hào quang lửa đỏ).
- **Bảng màu & Typography:**
  - Nền chính đêm obsidian/xanh đen rất sâu (`#07111a`).
  - Nhấn: **vàng hổ phách ánh đèn** (tiêu đề, thanh tiến độ, mốc đèn lồng), **ngọc bích trầm / slate-teal** (tab `Nam tu`/`Nữ tu`, nút phụ), **đỏ đồng hun** (nút CTA chính bo góc vát kiểu cổ phong).
  - Font: **Noto Serif** (tự host file `woff2` tiếng Việt & latin) cho tiêu đề/nhãn cổ điển, kết hợp sans-serif sạch cho chú thích.
- **Bố cục màn hình đầu:**
  - **Desktop (1280×712):** Chia 60/40 mượt mà — trái 60% phô diễn tranh nền + tiêu đề + thẻ cột mốc cộng đồng; phải 40% hòa tan sang `#07111a` cho chọn server, đăng nhập/tạo nhân vật, preview pixel và footer 5 mục (`Tắt âm`, `Tiếng Việt`, `Cài đặt`, `Hỗ trợ`, `App Android`).
  - **Mobile (390×844):** Thu gọn thành 1 cột vừa khít màn hình đầu không cần cuộn.

### 2.2. Hệ thống & Điểm sáng thiết kế (từ giao diện công khai & `dieu-khoan.html`)
1. **Song tu `Tiên Đạo · Võ Đạo`:** Nhấn mạnh 3 trụ cột cốt lõi trên mô tả công khai: *đả thông kinh mạch*, *rèn linh binh*, *đấu pháp thế giới mở*.
2. **Xem trước Sprite Pixel tương tác ngay màn hình đầu:** Người chơi có thể **xoay `Trái`/`Phải`**, bật **`Đi thử`/`Đứng`**, và **`Phóng to`/`Thu nhỏ`** nhân vật pixel ngay trên cổng đá tối trước khi bấm vào game — bán ngay chất lượng đồ họa pixel art chỉ trong 3 giây đầu tiên!
3. **Biến nhiệm vụ cộng đồng thành thanh tiến độ trong thế giới game:** Yêu cầu 14 ngày test Android của Google Play được thể hiện như *"Cột mốc chung của cả cõi: 84/100 người"* với các đèn lồng thắp sáng ở mốc `12 / 25 / 50 / 100` để mở khóa ngoại trang `Lạp Ảnh Cẩm Y`.
4. **Cài đặt hiệu năng & Trợ năng rất chỉn chu (`Cài đặt`):**
   - Điều khiển lai nền tảng: chạm/kéo cho mobile, `WASD` + `F` chat cho desktop.
   - Mức đồ họa tự động ưu tiên (`Độ Mượt` / `Hình Đẹp` / `Tiết Kiệm Pin`) + 4 mức thủ công (`Siêu Thấp`, `Thấp`, `Trung Bình`, `Cao`), khóa FPS (`Theo máy`, `30`, `60`, `120`).
   - Tùy chọn bảo vệ mắt **`Chớp và rung`** (`Bình thường` / `Giảm`), tách riêng 3 thanh âm lượng (`Âm lượng`, `Nhạc nền`, `Hiệu ứng`), nút toàn màn hình.
5. **Kiến trúc Server & Tài khoản:** Chọn server/kênh có số người đang chơi trực tiếp (`S1 Tàn Đăng · 34 đang chơi · Kênh 1`), nút `Kiểm tra kết nối`, mục `Đạo Tịch → Quản lý dữ liệu` (tự xóa tài khoản với thời gian chờ 7 ngày), `Tụ Bảo Các` (thanh toán đơn lẻ theo SePay QR, không tự gia hạn) và `Tri Ân`.
6. **Gợi mở hệ thống từ danh sách tài nguyên client công khai (`<meta name="game-files">`):** *(chỉ ghi nhận tên module công khai, chưa vào trong game)* cho thấy game có đầu tư sâu vào lò rèn & xem trước VFX vũ khí (`gear-forge`, `forge-bench-view`, `smith-workshop`, `weapon-vfx-preview-canvas`, `craft-transmute`), hào quang đạo bào bằng GLSL (`robe-aura-glsl`, `robe-stage`, `native-costume`), bế quan & tinh bàn (`retreat-stream`, `astrolabe-ring`, `ember-trail`), phòng thủ triều dâng (`tide-defenders`, `tide-queue`), bảng tra cứu có tooltip (`codex-hover-tooltip`).

### 2.3. Điểm yếu & ma sát UX cần tránh
1. **Nút `Phóng to` gây tràn chiều cao trên laptop (`1280×712`):** Khi phóng to sprite, ô nhập `Tên nhân vật` và nút `Tạo tài khoản` bị đẩy ra ngoài màn hình phải cuộn xuống. **Khắc phục:** giới hạn kích thước khung preview cố định (scale trong canvas thay vì đẩy layout).
2. **Câu chữ nút `"Tạo tài khoản"` gây hiểu nhầm:** Người chơi mới không biết nút này tạo luôn tài khoản khách trên thiết bị (không cần mật khẩu), dễ tưởng bị ép đăng ký. **Khắc phục:** đổi nhãn rõ ràng kiểu `"Chơi ngay (Lưu trên máy)"` hoặc `"Bước vào Tiên Đồ"`.
3. **Dropdown `Đồ hoạ` bị cắt chữ** (`"Tự động, ưu tiên Độ M..."`). **Khắc phục:** rút gọn nhãn (`"Tự động (Mượt)"`) hoặc nới rộng dropdown.
4. **Chớp giao diện ngắn khi đổi ngôn ngữ** (nút `Facebook` OAuth hiện thoáng qua rồi biến mất; thẻ sự kiện Android ở góc trên trái không đổi sang tiếng Anh).
5. **Thiếu wiki/giới thiệu thế giới công khai** ngay ở trang đầu để người mới hiểu sơ cảnh giới, Tiên Đạo vs Võ Đạo trước khi tạo nhân vật.

---

## 3. Bảng so sánh đối chiếu (10 tiêu chí)

| Tiêu chí | Vô Định Tiên Đồ *(Voidpath)* | Tàn Đăng Vấn Tiên | Gợi ý lấy phần hay nhất cho `Du-an-1` |
|---|---|---|---|
| **1. Thể loại** | Text/Turn-based Tu Tiên + Sinh tồn + Roguelike | Online Open-World Tu Tiên MMORPG (Alpha) | Kết hợp chiều sâu hệ thống theo lượt/tác vụ + màn hiển thị/đấu pháp trực quan 2D pixel. |
| **2. Đồ họa** | Tối giản chữ, màu nền đêm navy | Key art cổ trang đêm trăng + **Sprite pixel 2D đa hướng + shader aura** | Dùng bộ đôi **`#07111a` / vàng đèn / ngọc bích** + sprite **`studio_64` / `quad_pet_64`** từ `nb3` + VFX **`pixelfx`**. |
| **3. Typography** | Font serif ngoài (dễ lỗi khi mất mạng) | **`Noto Serif` tự host** (hỗ trợ tiếng Việt chuẩn) | Self-host `Noto Serif` (hoặc font serif cổ phong Việt hóa miễn phí) ngay trong dự án. |
| **4. Vòng lặp lõi** | Ngày, `No bụng`, `Tu luyện`, `Đột phá` rủi ro, `Thám hiểm`, `Treo thưởng` | `Tiên Đạo · Võ Đạo`, `Đả thông kinh mạch`, `Rèn linh binh`, `Đấu pháp` | Kết hợp kinh tế Ngày/Thể lực + Kinh mạch/Luyện khí + Đột phá có cảnh báo & VFX Thiên Kiếp. |
| **5. Chiều sâu build** | Cực sâu: 7 xuất thân, 5 tâm cảnh, 13 nghề, 5 tông môn, linh thú ấp trứng | Đang tập trung song tu Tiên/Võ, ngoại trang hào quang, linh binh | Giữ lõi build tinh gọn lúc đầu (3–5 môn phái, 4–6 đạo lộ, linh thú đồng hành) rồi mở rộng dần. |
| **6. Phễu vào game** | **Chơi ngay không login**, tài khoản chỉ dùng cho Cloud/PvP/Chat | Tạo khách gắn thiết bị trên màn tạo nhân vật (không cần mật khẩu) | Tối ưu như **Voidpath + preview của Tàn Đăng**: vào xem nhân vật xoay/đi thử & chơi ngay, gắn tài khoản sau. |
| **7. Cảm giác chiến đấu** | Đánh theo lượt text + tự động 1 lượt gọn | Chưa vào trong game; manifest gợi ý VFX vũ khí & aura GLSL | Dùng **`pixelfx` `createAct`** (lấy đà, khựng đòn hit-stop, rung màn hình) để mỗi đòn kiếm/lôi đều có lực. |
| **8. Mobile / Desktop** | Rất gọn trên mobile; trống 2 bên trên desktop | Tốt cả hai; lỗi nhẹ tràn dọc khi bấm `Phóng to` trên 1280×712 | Thiết kế khung desktop 2–3 vùng tận dụng không gian + khóa khung preview không đẩy layout. |
| **9. Hiệu năng & Trợ năng** | Đơn giản, nhẹ, chỉnh âm lượng | Xuất sắc: `Độ Mượt`/`Tiết Kiệm Pin`, FPS cap, **`Chớp và rung`** | Tích hợp công tắc **`Giảm chớp & rung`** (rất hợp khi dùng nhiều VFX `pixelfx`) ngay từ MVP. |
| **10. QOL & Giữ chân** | `📍 Rơi từ`, lọc bán rác, ghép đan 10→1, chống spoil phẩm cấp, `Thú Triều` | Cột mốc cộng đồng đèn lồng, kiểm tra kết nối server, xóa TK minh bạch | Đưa trọn bộ QOL của Voidpath + cột mốc thế giới kiểu Tàn Đăng vào `Du-an-1`. |
