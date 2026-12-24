# Chaturaji Tree Lab

Ứng dụng local để nghiên cứu biến thể **Chaturaji 4 người theo Chess.com**: bàn cờ 8×8, nước đi hợp lệ, bắt quân/tính điểm, loại quân đội sau khi mất Vua, tự phong Tốt thành Thuyền và cây biến thể nhiều nhánh.

## Tải mã nguồn

Tải [chaturaji-tree-move.zip](https://github.com/conmeophat/chaturaji-tree-move/raw/refs/heads/main/chaturaji-tree-move.zip), giải nén, rồi chạy trên Windows:

```powershell
py -m http.server 8000
```

Mở http://localhost:8000 trong trình duyệt. Không cần cài thư viện bên ngoài.

## Tài liệu

Luật tham chiếu: [Chess.com — Chaturaji](https://www.chess.com/terms/chaturaji), cập nhật 02/12/2026.

Ứng dụng lưu cây trong localStorage. Dùng nút **Xuất cây** để sao lưu JSON; **Nhập** để khôi phục. Xem README.md bên trong gói ZIP để biết phạm vi luật và kiểm thử.

Đây là dự án nghiên cứu độc lập, không phải sản phẩm do Chess.com phát hành.