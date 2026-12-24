# 05 — Liminaut, bộ skill gamedev, netcode

## Liminaut (Evenss)
Nguồn: trang Steam `store.steampowered.com/app/5421340/Liminaut/`, TikTok của Evenss (link `vt.tiktok.com/ZSGKyr3Ps/` không đọc được bằng công cụ; nội dung xác định qua ảnh chụp màn hình bạn gửi).
Pixel-art, sinh tồn + xây nhà, co-op ≤ 8 người, sương/mưa/ngày đêm ảnh hưởng tầm nhìn, mỗi save một bản đồ khác, chết = tạo nhân vật mới ở cùng thế giới. Ý tưởng áp dụng: ánh sáng + sương làm điểm nhấn, tầm nhìn là tài nguyên, bản đồ nhiều biome. Chi tiết: GDD 02 §1–2.

## awesome-gamedev-agent-skills (Apache-2.0)
Repo `gamedev-skills/awesome-gamedev-agent-skills`: 82 skill, 12 engine. Đã vendor vào `.agents/skills/gamedev/` (kèm LICENSE + NOTICE): `game-feel`, `camera-systems`, `level-design`, `game-ai`, `rpg`, `web-game-playtest`. Hầu hết ví dụ là Godot/Unity nên chỉ dùng phần lý thuyết/công thức (trauma shake, hit-stop, deadzone, FSM/A*, ...), tự viết lại bằng JS. Các skill khác (phaser, pixijs, input-systems, save-systems...) có thể lấy thêm sau.

## Netcode (nguồn: Gabriel Gambetta, Heroic Labs, các bài trên gamedev.stackexchange)
- Server authoritative; client chỉ gửi input; tick thấp (10–20 Hz) để bắt đầu, tăng dần.
- Client-side prediction + reconciliation cho di chuyển bản thân; nội suy cho thực thể khác.
- Lag compensation (tua lại vị trí mục tiêu) cho xác nhận đòn đánh.
- Máy chủ giữ mọi thứ liên quan kinh tế/tiến trình (tiền, vật phẩm, tu vi).
