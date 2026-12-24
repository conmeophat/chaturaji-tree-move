# Chaturaji Tree Lab

Ứng dụng web local nghiên cứu biến thể **Chaturaji 4 người theo Chess.com**.

## Source package

Gói mã nguồn chạy được đã được tạo riêng trong phản hồi xây dựng dự án dưới tên `chaturaji-tree-move.zip`. Giải nén gói này để lấy `index.html`, `app.js`, `engine.js`, `styles.css`, tài liệu và kiểm thử.

## Chạy trên Windows

Mở PowerShell trong thư mục có file `index.html` và chạy:

```powershell
py -m http.server 8000
```

Mở http://localhost:8000 trong trình duyệt. Không cần cài thư viện Python/Node để chạy ứng dụng.

## Tính năng

- Bàn cờ 8×8 với bốn màu và vị trí khai cuộc Chaturaji.
- Hiển thị nước đi hợp lệ; bắt quân; ghi điểm; bắt Vua và loại người chơi.
- Cây biến thể nhiều nhánh, quay lui/tiến, ghi chú theo vị trí, xóa nhánh bằng chuột phải.
- Lọc theo màu, kéo/thu phóng sơ đồ, lưu tự động trong trình duyệt.
- Xuất/nhập cây JSON.

Luật tham chiếu: [Chess.com — Chaturaji](https://www.chess.com/terms/chaturaji), cập nhật 02/12/2026.

Đây là dự án nghiên cứu độc lập, không phải sản phẩm do Chess.com phát hành.