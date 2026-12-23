# Quy ước dự án Đặt phòng họp

Các quyết định dưới đây chưa thể suy ra hết từ mã nguồn ban đầu. Đọc kèm hai ảnh tham khảo trong `docs/design/` trước khi sửa mã.

1. **Màu thương hiệu `#b3121b`**: Dùng `#b3121b` cho tên app trên thanh điều hướng, chữ và gạch chân mục đang chọn, nền nút hành động chính (ví dụ "Đặt phòng này"), cùng viền và chữ của nút phụ "Hủy lịch".
2. **Định dạng ngày**: Hiển thị mọi ngày cho người dùng theo dạng `DD/MM/YYYY` (ví dụ `14/12/2026`), không phụ thuộc locale trình duyệt. Trong API và SQLite vẫn lưu dạng `YYYY-MM-DD` (ví dụ `2026-12-14`).
3. **Danh sách dùng thẻ, không dùng bảng**: Danh sách phòng họp và danh sách lịch đã đặt trình bày bằng lưới thẻ co giãn theo chiều rộng màn hình (xem được trên điện thoại). Không dùng thẻ `<table>`.
4. **Thanh điều hướng ba mục**: Gồm `Đặt phòng`, `Phòng họp` và `Lịch của tôi`. Màn `Đặt phòng` có sẵn phải tiếp tục hoạt động bình thường.
5. **Màn Phòng họp**: Có bộ chọn ngày (hiển thị dạng `DD/MM/YYYY`), mỗi phòng một thẻ gồm tên phòng, `Sức chứa: N người`, các khung giờ đã đặt còn hiệu lực trong ngày đó (hoặc `Còn trống cả ngày`) và nút `Đặt phòng này` để mở đặt phòng với phòng đã chọn sẵn.
6. **Hủy lịch là hủy mềm**: Khi hủy, không xóa dòng trong bảng `bookings`. Đổi trạng thái dòng đó sang đã hủy (cột `status`, ví dụ `cancelled`), giữ lại thẻ lịch với nhãn `Đã hủy` và ẩn nút `Hủy lịch`. Lịch đã hủy không còn chặn đặt trùng giờ và không hiện là khung giờ đã đặt trên màn `Phòng họp`.
7. **Hỏi xác nhận trước khi hủy**: Bấm nút `Hủy lịch` phải hiện bước xác nhận trước khi gọi API hủy. Nếu người dùng chọn không xác nhận, lịch vẫn giữ nguyên trạng thái `Đã đặt`.
8. **Phạm vi và nội dung màn Lịch của tôi**: Chỉ hiển thị lịch của người dùng hiện tại (`Nam`), không hiện lịch của người khác (như `Hà`). Mỗi thẻ hiện tiêu đề cuộc họp, tên phòng, dòng ngày giờ dạng `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` hoặc `Đã hủy`) và nút `Hủy lịch` chỉ khi đang ở trạng thái `Đã đặt`.
9. **Thông báo bằng tiếng Việt**: Mọi nhãn, nút, trạng thái rỗng, hộp thoại xác nhận, thông báo thành công và lỗi hiển thị cho người dùng phải bằng tiếng Việt.
10. **Không quản lý phòng họp**: Chỉ cho xem phòng và đặt phòng. Không thêm màn hình, nút hay API thêm, sửa, xóa phòng họp.
11. **Một người dùng thử, không đăng nhập**: Dùng cố định người dùng `Nam`. Không thêm màn đăng nhập, đăng ký, đăng xuất hay ô chọn tài khoản.
12. **Không chép dữ liệu mẫu từ ảnh thiết kế**: Ảnh trong `docs/design/` chỉ để tham khảo bố cục và màu sắc. Không đưa tên hay lịch giả trong ảnh (như "Ôn tập sprint") vào seed data hoặc giao diện.

## Kiểm tra trước khi bàn giao

- Chạy `npm run build` thoát với mã 0.
- Kiểm tra trên trình duyệt cả ba màn (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`), tải lại trang sau khi đặt/hủy lịch, và kiểm tra không có lỗi console hay `<table>`.
