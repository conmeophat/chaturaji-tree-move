# Chaturaji Tree Lab

Ứng dụng web chạy local để nghiên cứu **Chaturaji 4 người theo biến thể Chess.com**, với bàn cờ 8×8 và cây biến thể nhiều nhánh.

## Chạy trên Windows

1. Tải và giải nén thư mục dự án.
2. Mở PowerShell trong thư mục \`chaturaji-tree-move\`.
3. Chạy:

\`\`\`powershell
py -m http.server 8000
\`\`\`

4. Mở trình duyệt tại <http://localhost:8000>.
5. Để dừng máy chủ, nhấn \`Ctrl + C\` trong PowerShell.

Ứng dụng không cần cài package Python/Node và không cần tài khoản. Trình duyệt sẽ lưu cây vào \`localStorage\` trên máy hiện tại. Dùng **Xuất cây** để tải JSON sao lưu hoặc chuyển sang máy khác.

## Tính năng

- Bàn cờ Chaturaji 8×8 với vị trí khai cuộc bốn màu: Đỏ, Xanh dương, Vàng, Xanh lá.
- Chọn quân để hiển thị các ô hợp lệ; kiểm tra đường đi, quân cản, bắt quân và lượt đi.
- Cây nước đi nhiều nhánh: quay lui/tiến, chọn node, mở lại biến thể đã có, ghi chú từng node, xóa nhánh bằng chuột phải.
- Mỗi vị trí lưu đầy đủ trạng thái bàn cờ, lượt, điểm, quân bị bắt và trạng thái loại người chơi.
- Lọc/highlight theo màu, kéo/thu phóng sơ đồ, xuất/nhập JSON, sao chép nhánh hiện tại.
- Tự phong tốt thành Thuyền khi đến biên cuối.

## Luật được triển khai

Luật tham chiếu: [Chess.com — Chaturaji](https://www.chess.com/terms/chaturaji), bản cập nhật ngày 02/12/2026.

- Bàn cờ 8×8. Mỗi màu có 1 Vua, 1 Tượng, 1 Mã, 1 Thuyền và 4 Tốt.
- Thứ tự: Đỏ → Xanh dương → Vàng → Xanh lá.
- Tốt đi thẳng một ô theo hướng vào giữa; bắt chéo một ô; không có nước đi hai ô đầu tiên.
- Vua đi một ô mọi hướng; Tượng đi chéo; Mã đi chữ L; Thuyền đi ngang/dọc như xe.
- Không có chiếu hết/chiếu bắt buộc. Vua có thể bị bắt. Người mất Vua bị loại; các quân còn lại trở thành quân không hoạt động.
- Điểm bắt quân: Tốt 1, Mã 3, Vua 3, Tượng 5, Thuyền 5. Bắt quân đã bất hoạt không ghi điểm.
- Tốt tự phong thành Thuyền khi chạm hàng/cột cuối của hướng mình đi.
- Thưởng đánh chiếu hai Vua cùng lúc +1; ba Vua cùng lúc +5.

## Phạm vi và lưu ý chính xác

Chess.com công bố tổng quát quy tắc, nhưng không công bố toàn bộ chi tiết kỹ thuật về mọi tình huống biên trong bài hướng dẫn. Vì vậy:

- Bộ luật trên là implementation độc lập dựa trên hướng đi tiêu chuẩn thể hiện bởi vị trí khai cuộc Chess.com và nội dung luật công khai.
- Ứng dụng không phải máy chủ chơi Chess.com, không đồng bộ ván trực tuyến và không dùng Stockfish.
- Một màu không còn nước hợp lệ có thể bấm **Bỏ lượt**; nút chỉ mở khi không còn nước đi hợp lệ.
- Thưởng chiếu nhiều Vua được tính khi sau nước đi, quân đội của người vừa đi đang tấn công đồng thời 2 hoặc 3 Vua còn hoạt động. Cần đối chiếu thêm bằng một ván thực tế nếu muốn xác nhận mọi trường hợp tính điểm đặc biệt trùng khớp 100% với máy chủ Chess.com.
- Các quy tắc thời gian, xử lý hòa/đầu hàng/ngắt kết nối và xếp hạng không nằm trong phạm vi công cụ nghiên cứu cây nước đi.

## Kiểm thử engine

Cần Node.js để chạy kiểm thử (ứng dụng web không cần Node):

\`\`\`powershell
npm test
\`\`\`

## Cấu trúc

\`\`\`text
chaturaji-tree-move/
├── index.html
├── styles.css
├── app.js
├── engine.js
├── package.json
├── README.md
└── tests/
    └── engine.test.js
\`\`\`
