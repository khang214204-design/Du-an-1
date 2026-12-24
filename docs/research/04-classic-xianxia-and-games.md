# Nghiên cứu Truyện Tu Tiên Kinh Điển & Hệ thống Kỹ năng (*Phong Vân Truyền Kỳ* + Game Tu Tiên)

Tài liệu này bổ sung đợt 2 để nắm chắc **chất liệu tu tiên truyền thống**, giải phẫu sâu **hệ thống kỹ năng đa tầng nổi tiếng của *Phong Vân Truyền Kỳ* (PVTK)**, và đúc kết thêm cơ chế từ *Quỷ Cốc Bát Hoang* & *Nhất Niệm Tiêu Dao* nhằm phục vụ trực tiếp cho thiết kế [GDD v0.1](../gdd/00-game-vision-and-architecture.md).

---

## Phần 1 — Tinh hoa từ các bộ truyện Tu Tiên Trung Quốc kinh điển

Để game mang đúng "hồn" tu tiên truyền thống chứ không chỉ là RPG đổi tên chữ, ta bóc tách 5 bộ truyện tiêu biểu và chuyển hóa từng motip thành cơ chế gameplay rõ ràng:

### 1. *Phàm Nhân Tu Tiên* (Vong Ngữ) — Chuẩn mực sinh tồn & hệ cảnh giới truyền thống
- **Thang cảnh giới gốc:** `Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Phi Thăng` *(mỗi đại cảnh giới chia Sơ / Trung / Hậu kỳ / Viên Mãn hoặc 9–13 tầng đầu)*.
- **Ngũ Hành Linh Căn (Kim / Mộc / Thủy / Hỏa / Thổ):** *Thiên Linh Căn* (1 hệ tinh thuần) tụ khí cực nhanh, đột phá dễ; *Tạp/Ngũ Linh Căn* tu chậm hơn nhưng đổi lại tương thích rộng với nhiều loại công pháp/phù lục.
- **Tài nguyên thực dụng:** Luyện đan, Trận pháp phòng hộ khi bế quan, Phù lục tiêu hao, *Bản Mệnh Pháp Bảo* nuôi dưỡng chung với Đan Điền, và bí cảnh có giới hạn cảnh giới (kiểu *Huyết Sắc Thí Luyện* — buộc tu sĩ đồng cấp tự tranh đoạt dược liệu Trúc Cơ).
- **Tinh thần:** Cẩn trọng, tính toán rủi ro/lợi ích, chuẩn bị đan dược + trận pháp kỹ trước khi đột phá hoặc bước vào bí cảnh.

### 2. *Đấu Phá Thương Khung* (Thiên Tàm Thổ Đậu) — Phẩm cấp công pháp, Luyện Đan & Dị Hỏa
- **Phân tầng phẩm cấp rõ rệt:** `Hoàng – Huyền – Địa – Thiên` (mỗi phẩm chia Sơ / Trung / Cao giai) — cực kỳ dễ đọc trên UI game cổ trang thay vì nhồi quá nhiều bậc ngay từ đầu.
- **Nghề Luyện Đan có phẩm giai & *Đan Lôi*:** Đan dược cấp cao sinh ra tia sét thử thách lò đan (*Đan Lôi*), tạo khoảnh khắc kịch tính khi luyện thành công.
- **Dị Hỏa (Ngọn lửa đặc dị):** Có thể thu thập, thuần hóa và dung hợp — khớp hoàn hảo với **`pixelfx`** (`fire/spirit-flame`, `fire/flame-pillar`, `fire/fire-ring`) chỉ bằng cách đổi `palette` từng loại hỏa (thanh ngọc, tử hỏa, ngân bạch, hắc viêm...).
- **Linh Hồn Lực:** Tách riêng với Pháp Lực/Tu Vi — dùng cho luyện đan, điều khiển nhiều pháp bảo và trấn áp thần thức.

### 3. *Tiên Nghịch* & *Nhất Niệm Vĩnh Hằng* (Nhĩ Căn) — Ý Cảnh, Tâm Ma & Luyện Linh
- **Ý Cảnh / Đạo Vực (Domain):** Từ Hóa Thần trở lên, kỹ năng không chỉ cộng % sát thương mà mở rộng *lĩnh vực* (hào quang bao phủ sân đấu: giảm tốc địch, thiêu đốt, hoặc đóng băng).
- **Tâm Ma & Nhân Quả:** Đột phá lớn đi kèm khảo nghiệm đạo tâm; sát nghiệp/chấp niệm quá nặng sẽ hút Tâm Ma mạnh hơn khi độ kiếp.
- **Luyện Linh (cường hóa phát sáng nhiều tầng):** Pháp bảo luyện thành từng tầng hào quang ngân/kim/huyền — khớp tốt với hiệu ứng `light` cộng sáng của `pixelfx` và ngoại trang đạo bào.
- **Quan hệ Tông Môn sống động:** Ngoại môn → Nội môn → Chân truyền → Trưởng lão; có cạnh tranh cống hiến, tranh đài luận kiếm và chính trị nội bộ tông môn.

### 4. *Già Thiên* (Thần Đông) — Thiên Kiếp nhiều đợt & Pháp Tướng / Dị Tượng
- **Thiên Kiếp phân tầng:** Từ `Tam Cửu Lôi Kiếp` tới `Cửu Cửu Lôi Kiếp` — không chỉ là một lần gieo xúc xắc % thành/bại mà là **một màn đấu sinh tồn theo từng đợt sét** (`lightning/storm-cloud` + `lightning/lightning-strike`!), người chịu được sét còn rèn lại thân thể (*Lôi Kiếp Tôi Thể*).
- **Cổ Kinh / Bí Thuật đặc thù:** Một số bí thuật không phụ thuộc hệ nguyên tố (tăng tốc bùng nổ, phục hồi, trấn áp).
- **Dị Tượng / Pháp Tướng:** Khi tung tuyệt kỹ hoặc đạt cảnh giới cao, sau lưng hiện quầng sáng/vòng pháp trận xoay (`arcane/rune-circle`, `holy/halo`, `shadow/eclipse`).

### 5. *Tru Tiên* (Tiêu Đỉnh) — Trận pháp Kiếm Trận & Chính–Tà đối lập
- **Tổ đội Kiếm Trận:** Nhiều người chơi đứng đúng vị trí lập trận (lấy cảm hứng từ *Tru Tiên Kiếm Trận*) để cộng hưởng sức mạnh đánh Boss hoặc công thành.
- **Chính Đạo vs Ma Đạo:** Khác biệt rõ về công pháp, màu sắc hiệu ứng (`Thanh Vân` xanh ngọc/trắng vs `Huyết Sát` đỏ đen), nhiệm vụ và thái độ NPC.
- **Pháp Bảo có linh tính:** Pháp bảo không chỉ là món đồ cộng chỉ số mà có thể tự hộ chủ, hấp thụ linh khí và tung kỹ năng riêng.

### Bảng chuyển hóa motip truyện thành cơ chế cho `Du-an-1`

| Motip truyện kinh điển | Nguồn tiêu biểu | Cơ chế game tương ứng trong `Du-an-1` | Liên kết `nb3` / `pixelfx` |
|---|---|---|---|
| Cảnh giới truyền thống + chia kỳ | *Phàm Nhân Tu Tiên* | Mở khóa dần tab/hệ thống theo đại cảnh giới; chênh lệch đại cảnh rõ rệt | `ui/level-up`, `holy/holy-pillar` |
| Ngũ Hành & Dị Linh Căn | *Phàm Nhân Tu Tiên* | Thiên Linh Căn tu nhanh 1 hệ; Đa Linh Căn phối chiêu chéo hệ rộng | Bảng màu `palette` theo 5 hành + Lôi/Băng/Phong |
| Công pháp Hoàng–Huyền–Địa–Thiên | *Đấu Phá Thương Khung* | 4 phẩm giai nền tảng ở MVP (dễ đọc, dễ lọc bán rác) | `pickups/loot-beam` đổi màu theo phẩm |
| Dị Hỏa & Luyện Đan có Đan Lôi | *Đấu Phá Thương Khung* | Mini-event/rủi ro khi luyện đan cao phẩm; sưu tầm Hỏa chủng | `fire/spirit-flame`, `lightning/zap-hit` |
| Thiên Kiếp nhiều đợt | *Già Thiên* | Màn vượt kiếp 3–9 đợt sét đánh thực sự (dùng Đan/Phù/Hộ Thể) | `lightning/storm-cloud`, `lightning/lightning-strike` |
| Ý Cảnh / Dị Tượng / Kiếm Trận | *Tiên Nghịch*, *Tru Tiên* | Hào quang trận pháp, kỹ năng Trận Hình tổ đội (2–5 người) | `arcane/rune-circle`, `arcane/magic-circle-cast` |
| Bản Mệnh Pháp Bảo & Luyện Linh | *Phàm Nhân*, *Nhất Niệm Vĩnh Hằng* | Pháp bảo đi cùng nhân vật, gắn 1 kỹ năng/hiệu ứng riêng, phát sáng theo bậc | `arcane/arcane-orb`, `holy/divine-shield` |

---

## Phần 2 — Giải phẫu hệ thống kỹ năng của *Phong Vân Truyền Kỳ* (PVTK / *The World Online*)

*Phong Vân Truyền Kỳ* là một trong những MMORPG đánh theo lượt trên mobile/PC được cộng đồng Việt Nam nhớ nhất nhờ **độ tự do build nhân vật gần như vô hạn**. Không có một công thức duy nhất: cùng một phái vẫn có người chơi *Tu Chân Tay Không*, *Pháp Sư Đao Đỏ*, hay *Hiệp Khách Sưu Thú*.

Dưới đây là **5 trụ cột đáng học nhất** của PVTK:

### 2.1. Chia 3 tầng kỹ năng tách bạch: Chủ Động / Bị Động / Tự Động
Khác với game chỉ có 4 nút chiêu giống nhau, PVTK tách rõ vai trò từng nhóm:
1. **Kỹ năng Chủ Động (Active):** Người chơi tự chọn dùng trong lượt (đánh đơn dứt điểm như *Phá Long Trảm* / *Tam Muội*, đánh diện rộng dọn quái như *Lưu Tinh Bão*, hút máu trụ Boss như *Hấp Huyết Quỷ*, khống chế/giải bùa/hồi sinh như *Hỗn Loạn Thuật*, *Định Thân Thuật*, *Phá Ma Chú*, *Hoàn Hồn Chú*, hay kỹ năng chiến thuật tạo miễn sát thương ngắn như *Ảo Pháp Cầu* — thậm chí buff lên linh thú!).
2. **Kỹ năng Bị Động (Passive):** Hàng loạt nội tại cộng sâu vào cả chỉ số nền (*Thần Bí Học*, *Chuyên Chú*, *Kiện Tráng Thân*, *Tiên Thiên Khí*), tinh thông vũ khí (*Dùng Trượng*, tay không, đao/kiếm), lẫn **chỉ số chiến thuật chuyên sâu** (tốc độ ra đòn, xuyên/thấu phép, chuẩn xác, **miễn sát thương [MST]**, kháng trạng thái, đỡ đòn chém/đâm).
3. **Kỹ năng Tự Động (Auto — Lập trình thứ tự Lượt 1 → Lượt 2 → Lượt 3!):** Điểm ăn tiền nhất của PVTK! Người chơi cài sẵn **trình tự tự thi triển** đầu trận (ví dụ: *Lượt 1: `Ảo Ảnh Thuật` / `Tam Hoa Tụ Đỉnh` → Lượt 2: `Pháp Sư Hộ Giáp` / `Ác Mộng Phá Diệt` → Lượt 3: `Thuật Gia Tốc`*). Trận đánh vừa nhanh gọn (không phải bấm lại combo buff mỗi trận farm), vừa đậm tính đấu trí khi PK (đọc bài lượt 1–2–3 của đối thủ để khắc chế bằng giải bùa hoặc xuyên phòng ngự!).

### 2.2. Học kỹ năng chéo phái qua kiến trúc Quốc Gia / Tông Môn có đặt thuế
- Trong PVTK, người chơi không bị khóa chết trong bảng skill của phái gốc. Các **Quốc Gia / Bang Hội** do người chơi xây dựng nâng cấp công trình dạy kỹ năng, và **tự đặt mức thuế** (từ `0%` miễn phí để thu hút nhân tài, đến cao hơn để kiếm ngân quỹ).
- Điều này biến **hệ thống kỹ năng thành động lực xã hội & kinh tế Multiplayer** cực kỳ tự nhiên: người chơi muốn build dị phải đi giao lưu, xin vào tông môn mạnh hoặc giao dịch để học bí tịch phái khác!

### 2.3. Ép kỹ năng lên trang bị (*Skill-on-Gear*)
- Trong PVTK, từng món trang bị (quần, găng, ủng, hộ vai, mũ, vũ khí, nhẫn, bùa...) có thể **ép thêm dòng kỹ năng** cụ thể (như *Kiện Tráng Thân*, *Tiên Thiên Khí*, *Linh Thú Thủ Hộ*, *Pháp Sư Chiến Đấu*...).
- Nhờ vậy, đồ đạc không chỉ là "chỉ số to hơn" mà là **mảnh ghép mở khóa lối build mới** — đồ bậc trung có dòng skill hiếm vẫn rất có giá trên chợ giao dịch người chơi!

### 2.4. Hệ thống Linh Thú (Pet) cực sâu với vai trò chiến thuật thật
- Thú cưng có **chỉ số riêng** (phẩm chất, trưởng thành, lãnh ngộ, phân loại nhanh nhẹn/dũng mãnh/duệ trí), **tuổi thọ** (có thể hồi phục bằng vật phẩm), **giao dịch được giữa người chơi**, và học tới **14 ô kỹ năng** (gồm đủ Chủ Động / Bị Động / Tự Động, nâng cấp tới cấp 22; có thể tẩy skill để build lại).
- Nổi bật nhất là **build Pet Tank `Trung Tâm Hộ Chủ`**: pet học max thủ/máu + `Chống đòn chém/đâm`, đứng trước **chịu đòn thay cho chủ**, trong khi chủ đứng sau dồn sát thương hoặc buff khiên miễn thương cho chính con pet — biến pet thành một đồng đội chiến thuật đúng nghĩa thay vì cục sát thương bay theo sau.

### 2.5. Trận Hình Tổ Đội (`Kỹ Năng Trận Hình`) & Đa chế độ Đấu Trường / Phụ Bản
- Kỹ năng Trận Hình nâng cấp được để khuyến khích **lập tổ đội** đi phụ bản thường, săn Boss, hầm mộ.
- Phân tách rõ đấu trường ngẫu nhiên (*Đấu Trường Thiên Không*) và đấu trường cá nhân / tổ đội (*Đấu Trường Thiên Hạ*), giữ nhịp cạnh tranh lâu dài.

### Bài học cân bằng cần tránh từ PVTK cũ
Dù thiết kế tự do của PVTK rất cuốn, khi đưa vào `Du-an-1` cần **khắc phục 4 nhược điểm kinh điển** của bản cũ:
1. **Không để miễn sát thương / né / đỡ đòn đạt 100% vĩnh viễn:** PVTK đời đầu có các combo tạo nhân vật/pet gần như bất tử nếu không có đồ phá chuyên dụng. **Giải pháp:** đặt **trần cứng (Hard Cap)** cho `MST`, `Né tránh`, `Đỡ đòn` (ví dụ trần 60–70%), và giới hạn số lượt miễn thương (tối đa 1 lượt + hồi chiêu dài hoặc chỉ chặn tối đa X% HP / có hiệu ứng *Phá Thuẫn* khắc chế).
2. **Tránh rác bị động trùng lặp:** Không tách 10 skill bị động na ná nhau cùng cộng "+1% công phép". Thay bằng ít nhưng chất — mỗi Tâm Pháp tạo lối chơi hoặc tương tác rõ (ví dụ: *phá giáp khi bạo kích*, *tích tầng Kiếm Ý*, *đổi HP lấy sát thương*).
3. **Đừng bắt người mới tự bơi trong biển skill:** PVTK rất khó cho tân thủ nếu không đọc blog hướng dẫn. **Giải pháp:** tích hợp sẵn **3–4 "Đạo Lộ Gợi Ý" (Starter Presets)** bấm 1 nút xem trước cách phối Chủ Động + Tự Động + Bị Động, vẫn giữ toàn quyền tẩy/đổi tự do về sau.
4. **Cân nhắc cơ chế tuổi thọ Pet:** Tuổi thọ giảm về 0 khiến pet *biến mất hẳn* dễ gây ức chế mạnh với người chơi web hiện đại. **Giải pháp:** đổi thành **Độ Thân Mật / Linh Lực** (về 0 chỉ mệt/tạm nghỉ cần cho ăn linh quả hồi lại, không xóa mất pet tâm huyết).

---

## Phần 3 — Tham khảo bổ sung cho Tu Tiên & Nhịp chơi Multiplayer

### 3.1. *Quỷ Cốc Bát Hoang* (*Tale of Immortal*)
- **Nghịch Thiên Cải Mệnh:** Mỗi lần đột phá đại cảnh giới, người chơi được **chọn 1 trong 3 thiên phú thay đổi hẳn lối chơi** (kiểu: *phi kiếm tự phóng*, *giảm hồi chiêu khi bạo kích*, *triệu hồi linh thể trợ chiến*...). Kết hợp vào `Du-an-1` thành hệ thống **`Đạo Quả` khi Độ Kiếp** sẽ tạo cảm giác bứt phá cực sướng và khiến mỗi người chơi có nhân vật khác nhau!
- **Phân loại khung kỹ năng dễ đọc:** Gồm *Chiêu cơ bản / Tuyệt kỹ / Thân pháp / Thần thông + Tâm pháp*, rất dễ trình bày gọn gàng trên giao diện Web/Mobile.

### 3.2. *Nhất Niệm Tiêu Dao* (*Overmortal*)
- **Nhịp chơi Bán-Idle Multiplayer đã được kiểm chứng:** Người chơi bế quan tích tu vi trong Động Phủ (có *Dược Viên* trồng linh thảo, lò luyện đan, lò luyện khí), nhưng **mọi tài nguyên đỉnh cao đều cần ra ngoài tranh/phối hợp** trong Tông Môn, Bí Cảnh chung và sự kiện toàn cõi (*Hung Thú Xâm Lấn*, tranh đoạt *Bản Nguyên Thế Giới*).
- **Chênh lệch Đại Cảnh Giới rõ rệt:** Đúng tinh thần tu tiên cổ điển (Kim Đan áp đảo Trúc Cơ), tạo mục tiêu rất rõ để người chơi phấn đấu và rủ tổ đội vượt ải.
- **Sắp thứ tự xuất chiêu (*Thần Thông*):** Tương đồng cao với **Kỹ năng Tự Động Lượt 1–2–3** của PVTK — khẳng định hướng thiết kế hàng đợi chiến thuật cực kỳ hợp với game tu tiên Web/Mobile bán-idle!
