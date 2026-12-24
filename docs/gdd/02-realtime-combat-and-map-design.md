# GDD 02 — Chiến đấu thời gian thực & thiết kế Map/Camera

> Phiên bản 0.2 · **Thay thế §5 (đánh theo lượt) của `00-game-vision-and-architecture.md`.**
> Quyết định của chủ dự án: **đánh tay (real-time action), KHÔNG theo lượt như Phong Vân Truyền Kỳ (PVTK).** Chỉ mượn một số cơ chế/kỹ năng của PVTK.

## 1. Ảnh tham chiếu: Liminaut (Evenss)
Ảnh/TikTok chủ dự án gửi là **Liminaut** — game pixel-art sinh tồn co-op (tối đa 8 người), nhìn **từ trên xuống nghiêng nhẹ (3/4 top-down)**, rừng thông tối, **sương mù mặt đất**, **nón sáng đèn pin**, lá rơi, mưa/sương/ngày đêm ảnh hưởng tầm nhìn.

Những gì ta học (và "tu tiên hoá"):

| Liminaut | Phàm Trần Vấn Đạo |
|---|---|
| Rừng thông tối, tầm nhìn hẹp | Rừng Hắc Phong: tùng/trúc đen, sương yêu khí |
| Nón sáng đèn pin | **Linh Đăng** (đèn lồng) / **Thần Thức** toả vòng sáng; ra ngoài vòng sáng thấy mờ → yêu thú ẩn nấp |
| Sương mù mặt đất tương tác khi đi qua | Sương linh khí: bị người/yêu thú đi qua thì tản ra; vùng linh mạch sương **sáng xanh** |
| Lá rơi, mưa, ngày/đêm | Lá rơi, mưa linh, đêm trăng; ban đêm yêu thú mạnh hơn, linh khí đậm hơn |
| Co-op tới 8 người | Party 4–5 người + cùng làng/tông môn đông người |
| Mỗi khu vực = thị trấn/rừng/sông/đầm | Làng Thanh Thạch / Rừng Hắc Phong / Đầm Độc / Núi Thanh Vân |

> Chỉ lấy **phong cách & kỹ thuật**; không sao chép asset, tên, logo của Liminaut.

## 2. Camera & Map
- **Góc nhìn**: top-down 3/4 (như Liminaut, Stardew, Zelda ALTTP). Không isometric chéo ở giai đoạn này (đơn giản hơn cho web, hitbox dễ).
- **Tile**: 16×16 px, nhân đôi hiển thị (scale nguyên 2×/3×, `image-rendering: pixelated`). Nhân vật 32×32 hoặc 64×64 (studio_64 canvas, chân căn theo `footY`).
- **Khung nhìn logic**: 480×270 (16:9) scale nguyên theo cửa sổ.
- **Lớp vẽ (thấp → cao)**: ground → ground-decal (cỏ, đá, vệt máu) → shadow → **y-sorted** (nhân vật, quái, cây, nhà, NPC, vật phẩm) → canopy (tán cây che nhân vật, mờ khi đứng dưới) → fog (ground fog + haze) → lighting (mask tối + vòng sáng) → weather (pixelfx `front`) → HUD.
- **Y-sort**: sắp theo `y` chân (footY) của mỗi thực thể.
- **Va chạm**: lưới `collision` riêng (1 bit/tile) + hình tròn nhỏ cho cây/đá. Nhân vật dùng hình tròn bán kính 6 px ở chân.
- **Bản đồ**: JSON do Tiled xuất (`public/assets/maps/*.json`): layers `ground`, `decor`, `collision`, `canopy`, object layer `spawns`, `portals`, `npcs`, `lights`, `mobSpawns`. Chia **zone** (khu) như hiện tại; mỗi zone ≤ 80×60 tile; chuyển zone qua portal (không streaming chunk ở M2).
- **Camera**: bám người chơi, deadzone 24 px, look-ahead nhẹ theo hướng, khoá biên map, rung theo "trauma" (có công tắc *Giảm chớp & rung*).
- **Ánh sáng**: canvas phụ vẽ lớp tối, "đục" vòng sáng quanh Linh Đăng/ngọn lửa/trận pháp bằng `destination-out` + gradient; ban đêm tối hơn.
- **Sương**: vài sprite sương lớn trôi chậm + đẩy tản khi thực thể đi qua (khoảng cách < 24 px).

## 3. Chiến đấu thời gian thực
### 3.1 Điều khiển (bàn phím + chuột/touch)
| Phím | Hành động |
|---|---|
| WASD / mũi tên | Di chuyển 8 hướng |
| Chuột trái / **J** | Đánh thường — combo 3 đòn (đòn 3 có hất lùi) |
| Chuột phải / **K** | **Né (Thân Pháp)** lướt 48 px, i-frame 0.2 s, hồi 1.2 s |
| **1–4** | 4 kỹ năng chủ động (cooldown + tốn Linh Lực) |
| **Q** | Pháp bảo/đan dược nhanh |
| **E** | Tương tác (NPC, thu thập, tu luyện) |
| Giữ **Space** | Ngồi thiền (ngoài chiến đấu) |
Mobile: joystick ảo + 4 nút kỹ năng (giai đoạn sau).

### 3.2 Công thức
- Sát thương = `ATK × hệ số kỹ năng × (1 − giảm sát thương)`; giảm sát thương = `DEF/(DEF+K)`, **trần 75%**.
- Hitbox: `arc` (đao/kiếm), `circle` (nổ), `line` (kiếm khí/phi tiễn), `cone`. Mỗi đòn có **windup – active – recovery** (ms).
- **Hit-stop** 40–100 ms (tier trung/đại), hất lùi, số sát thương nổi, choáng (poise) khi bị đánh liên tục.
- **Thể Lực** (Stamina) cho né/đòn thường; **Linh Lực** cho kỹ năng; **Thần Thức** quyết định tầm nhìn & tỉ lệ phát hiện ẩn thân.
- Ngũ hành khắc chế vẫn áp dụng: ×1.25 khắc, ×0.8 bị khắc.

### 3.3 Kỹ năng tự động (thay "Lượt 1-2-3" của PVTK)
Kỹ năng **bị động kích hoạt** gắn trên **Linh Văn** (ô trang bị): ví dụ "Hộ Thể Quang: khi HP < 40% tạo khiên 3 s, hồi 30 s" ; "Kiếm Khí Phản Kích: 15% khi bị đánh bắn kiếm khí". Có **internal cooldown** để tránh lặp vô hạn.

### 3.4 Quái & AI
FSM: `idle → patrol → alert → chase → telegraph → attack → recover → flee`. **Telegraph** (vạch đỏ, nháy) ≥ 400 ms để né kịp. Boss có pha (phase) theo %HP. Quái Hắc Phong: Sói Gió (lao), Heo Rừng (húc), Hắc Phong Lang Vương (boss, gọi sói con).

### 3.5 Đa người chơi (server-authoritative)
- Server tick **20 Hz** quyết định: vị trí, hitbox/sát thương, cooldown, drop, tiền, exp. Client **60 fps**.
- Client gửi **input** (có số thứ tự), **dự đoán cục bộ** di chuyển + hoạt ảnh đánh/né, server **reconcile**; thực thể khác **nội suy** trễ ~100 ms.
- Đòn đánh: client hiển thị ngay (animation), **server xác nhận trúng** bằng *lag compensation* (tua vị trí quái lại ≤ 150 ms).
- Chống gian lận: kiểm tốc độ, cooldown, tầm đánh ở server; client chỉ là màn hình.
- Chat/trạng thái hiện tại giữ nguyên; thêm gói `input`, `snapshot`, `hit`, `fx`.

## 4. Cái gì giữ/bỏ từ Phong Vân Truyền Kỳ
| Cơ chế PVTK | Quyết định |
|---|---|
| Đánh theo lượt, hàng trận | ❌ Bỏ |
| 3 tầng kỹ năng chủ động/bị động/tự động | ✅ Giữ, tự động → *bị động kích hoạt có cooldown* |
| Học kỹ năng chéo hệ ở Tàng Kinh Các, thuế 0–20% | ✅ Giữ (tông môn) |
| Kỹ năng gắn trên trang bị (Linh Văn) | ✅ Giữ |
| Linh thú **Hộ Chủ** đỡ đòn | ✅ Giữ → linh thú đi theo, chắn/hút aggro, có skill riêng |
| Trận hình đội | ✅ Giữ → **Trận Pháp aura** quanh đội (buff khi đứng trong vòng) |
| Trần né/chính xác chống bất tử | ✅ Giữ (trần né 40%, giảm sát thương 75%) |
| Tình cảm linh thú thay tuổi thọ | ✅ Giữ |
| Ngũ hành khắc chế | ✅ Giữ |

## 5. Lộ trình mã (trưởng code)
- **M2a** — Tách engine: `src/shared/combat.js` (hitbox, damage, cooldown) dùng chung server+client.
- **M2b** — Renderer mới: tilemap Tiled, y-sort, camera, ánh sáng + sương (dùng asset giữ chỗ procedural đến khi ai-pho giao asset).
- **M2c** — Server authoritative: vòng lặp 20 Hz, input/snapshot, quái do server điều khiển.
- **M2d** — Chiến đấu: combo, né, 4 skill, bị động Linh Văn, 1 boss.
- **M2e** — Party/Trận Pháp aura, linh thú Hộ Chủ.
- Tham khảo skill: `.agents/skills/gamedev/{game-feel,camera-systems,level-design,game-ai,rpg,web-game-playtest}`.
