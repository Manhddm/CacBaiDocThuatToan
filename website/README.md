# Website Các Bài Đọc Thuật Toán

Giao diện web tĩnh (HTML5 / CSS3 / Vanilla JS) cho bộ tài liệu thuật toán tiếng Việt, sử dụng Markdown làm nguồn nội dung chính, MathJax 3 cho công thức LaTeX và Prism.js cho syntax highlighting.

## Tính năng chính

- **3 chế độ đọc**: Sáng (Giấy in), Sepia (Sách giấy) và Tối (Mực đêm), tự lưu vào `localStorage`.
- **Tìm kiếm nhanh (`Ctrl+K` / `/`)**: hỗ trợ gõ tiếng Việt không dấu và điều hướng hoàn toàn bằng bàn phím.
- **Mục lục bám dính (Sticky TOC)**: tự sinh từ heading `h2`/`h3`, hỗ trợ render công thức MathJax và scrollspy.
- **Theo dõi tiến độ đọc**: đánh dấu bài đã đọc và hiển thị phần trăm hoàn thành trên thanh bên & trang chủ.
- **Tương thích hoàn toàn GitHub Pages**: mọi tài nguyên trong `website/` được đồng bộ sang `docs/` qua một lệnh duy nhất.

## Chạy cục bộ

```bash
# Từ thư mục gốc của dự án
node scripts/sync-content.js --sync-assets

cd website
node server.js
```

Sau đó mở trình duyệt tại `http://localhost:3000/`.

## Cấu trúc thư mục

```
├── scripts/sync-content.js   # Đồng bộ toàn bộ bài viết Markdown & assets sang website/ và docs/
├── website/                  # Bản phát triển cục bộ
│   ├── content/
│   │   ├── index.json        # Danh mục, độ khó, độ phức tạp, tags (tự sinh)
│   │   └── articles/*.md     # Toàn bộ bài viết Markdown đã đồng bộ
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── server.js
└── docs/                     # Bản triển khai GitHub Pages (đồng bộ từ website/)
```

## Thêm bài viết mới

1. Tạo tệp `README.md` trong thư mục chuyên mục tương ứng (`CauTrucDuLieu/`, `DaiSo/`, `DoThi/`, `QuyHoachDong/`, `ToHop/`, `PhuongPhapSoVaTuyenTinh/`, ...).
2. Đăng ký metadata bài viết vào `scripts/sync-content.js`.
3. Chạy `node scripts/sync-content.js --sync-assets` để cập nhật cả `website/` và `docs/`.
