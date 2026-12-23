# SESSION06 - Cùng một lời giao, trước và sau khi có quy ước

Repo này là bản `app-b` của bài tập Session 06 (môn AI Driven Software Development), do sinh viên `Trần Nguyễn Hữu Khánh` thực hiện.

## Cấu trúc chính

- `AGENTS.md`: 12 quyết định ngắn, kiểm được trên web, soạn từ tin nhắn nhóm và ảnh thiết kế.
- `docs/design/`: ảnh tham khảo `rooms.png` và `my-bookings.png`.
- `docs/comparison/comparison.md`: bảng so sánh đủ 12 quyết định giữa lượt A (không có quy ước) và lượt B (có `AGENTS.md` và `docs/design/`), kèm bằng chứng đã kiểm trên trình duyệt và API.
- `docs/comparison/`: ảnh chụp theo cặp để đặt cạnh nhau:
  - `rooms-a.png` / `rooms-b.png`
  - `my-bookings-a.png` / `my-bookings-b.png`
  - `booking-b.png`, `cancel-confirm-b.png`, `my-bookings-b-after-cancel.png`, `rooms-b-mobile.png`
- `server/` và `src/`: mã nguồn ứng dụng đặt phòng họp (Node.js `node:sqlite`, React, Vite).

## Cách chạy

```bash
npm install
npm run server   # API tại http://localhost:5191
npm run dev      # Web tại http://localhost:5190
```

Kiểm tra bản build:

```bash
npm run build
```

## Lịch sử commit

- `chore: initial starter booking app`: mã nguồn khởi đầu.
- `docs: add AGENTS.md conventions and design references`: thêm `AGENTS.md` và `docs/design/`.
- `feat: add rooms and my bookings screens with conventions`: triển khai màn `Phòng họp`, `Lịch của tôi`, API hủy mềm và cập nhật `Đặt phòng` theo quy ước.
- `docs: add A/B comparison report and screenshots`: thêm `comparison.md`, ảnh chụp đối chiếu và `README.md`.
