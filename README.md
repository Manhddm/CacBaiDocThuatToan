# Các Bài Đọc Thuật Toán

Cẩm nang tài liệu thuật toán và cấu trúc dữ liệu bằng tiếng Việt, biên soạn và dịch chuẩn từ [CP-Algorithms](https://cp-algorithms.com/) kèm chứng minh toán học (LaTeX), mã nguồn C++ / Python và danh sách bài tập luyện tập.

## Truy cập Website

**[https://manhddm.github.io/CacBaiDocThuatToan/](https://manhddm.github.io/CacBaiDocThuatToan/)**

## Nội dung hiện có (97 bài — 6 Chuyên mục đầy đủ theo CP-Algorithms)

### Cấu Trúc Dữ Liệu (10 bài)

#### Nguyên Lý Cơ Bản
- [x] **Ngăn Xếp & Hàng Đợi Tùy Biến** — Truy xuất phần tử nhỏ nhất trong $O(1)$
- [x] **Sparse Table** — Truy vấn RMQ trong $O(1)$

#### Cây & Phân Đoạn
- [x] **Disjoint Set Union (DSU)**
- [x] **Fenwick Tree (BIT)**
- [x] **Segment Tree**
- [x] **Sqrt Decomposition**
- [x] **Treap (Cây Descartes)**
- [x] **Sqrt Tree**
- [x] **Randomized Heap**

#### Kỹ Thuật Nâng Cao
- [x] **Xóa phần tử khỏi cấu trúc dữ liệu trong $O(T(n)\log n)$** (Rollback DSU + Segment Tree trên trục thời gian)

---

### Đại Số (28 bài)

#### Nguyên Tắc Cơ Bản
- [x] **Lũy Thừa Nhị Phân**
- [x] **Thuật Toán Euclid (GCD)**
- [x] **Thuật Toán Euclid Mở Rộng**
- [x] **Phương Trình Diophantine Tuyến Tính**
- [x] **Dãy Số Fibonacci**

#### Số Nguyên Tố
- [x] **Sàng Eratosthenes**
- [x] **Sàng Tuyến Tính**
- [x] **Kiểm Tra Số Nguyên Tố**
- [x] **Phân Tích Thừa Số Nguyên**

#### Lý Thuyết Số
- [x] **Hàm Phi Euler**
- [x] **Số Ước Số & Tổng Ước Số**

#### Số Học Modulo
- [x] **Nghịch Đảo Modular**
- [x] **Phương Trình Đồng Dư Tuyến Tính**
- [x] **Định Lý Số Dư Trung Quốc (CRT)**
- [x] **Thuật Toán Garner**
- [x] **Giai Thừa Modulo $p$**
- [x] **Logarit Rời Rạc (BSGS)**
- [x] **Căn Nguyên Thủy**
- [x] **Căn Bậc Rời Rạc**
- [x] **Nhân Montgomery**

#### Hệ Thống Số
- [x] **Hệ Tam Phân Cân Bằng (Balanced Ternary)**
- [x] **Mã Gray (Gray Code)**

#### Mở Rộng & Đa Thức
- [x] **Thao Tác Bit (Bit Manipulation)**
- [x] **Liệt Kê Tập Con Bitmask**
- [x] **Số Học Độ Chính Xác Tùy Ý (BigInt)**
- [x] **Biến Đổi Fourier Nhanh (FFT & NTT)**
- [x] **Các Phép Toán Trên Đa Thức & Chuỗi Lũy Thừa**
- [x] **Phân Số Liên Tục (Continued Fractions)**

---

### Đồ Thị (36 bài)

#### Duyệt Đồ Thị
- [x] **Tìm Kiếm Theo Chiều Rộng (BFS)**
- [x] **Tìm Kiếm Theo Chiều Sâu (DFS)**

#### Liên Thông, Cầu & Khớp
- [x] **Tìm Thành Phần Liên Thông**
- [x] **Tìm Cầu Trong Đồ Thị (Tarjan)**
- [x] **Tìm Cầu Trực Tuyến (Finding Bridges Online)**
- [x] **Tìm Đỉnh Khớp (Articulation Points / Cutpoints)**
- [x] **Thành Phần Liên Thông Mạnh (SCC) & Đồ Thị Cô Đặc**
- [x] **Định Hướng Mạnh (Strong Orientation)**

#### Đường Đi Ngắn Nhất Từ Một Nguồn
- [x] **Thuật Toán Dijkstra**
- [x] **Thuật Toán Bellman–Ford & SPFA**
- [x] **0-1 BFS**
- [x] **Thuật Toán D'Esopo–Pape**
- [x] **Tìm Chu Trình Âm**

#### Đường Đi Ngắn Nhất Mọi Cặp Đỉnh
- [x] **Thuật Toán Floyd–Warshall**
- [x] **Số Đường Đi & Đường Đi Ngắn Nhất Độ Dài Cố Định $k$**

#### Cây Khung (Spanning Trees)
- [x] **Cây Khung Nhỏ Nhất — Prim**
- [x] **Cây Khung Nhỏ Nhất — Kruskal (với DSU)**
- [x] **Cây Khung Nhỏ Thứ Hai (Second-Best MST)**
- [x] **Định Lý Kirchhoff (Đếm Số Cây Khung)**
- [x] **Mã Prüfer (Prüfer Code)**

#### Chu Trình & Thứ Tự Tô-pô
- [x] **Sắp Xếp Tô-pô (Topological Sorting)**
- [x] **Kiểm Tra Tính Phi Chu Trình & Tìm Chu Trình**
- [x] **Đường Đi & Chu Trình Euler (Hierholzer)**

#### Tổ Tiên Chung Gần Nhất (LCA)
- [x] **LCA — Binary Lifting (Nhảy Nhị Phân)**
- [x] **LCA — Euler Tour, RMQ & Farach-Colton–Bender $O(1)$**
- [x] **LCA — Tarjan Ngoại Tuyến (Offline)**

#### Luồng Cực Đại & Lát Cắt
- [x] **Luồng Cực Đại — Ford–Fulkerson & Edmonds–Karp**
- [x] **Luồng Cực Đại — Thuật Toán Dinic**
- [x] **Luồng Cực Đại — Push–Relabel (Highest Label)**
- [x] **Luồng Chi Phí Cực Tiểu (Min-Cost Flow) & Luồng Có Cận Dưới**
- [x] **Lát Cắt Toàn Cục — Stoer–Wagner & Độ Liên Thông Cạnh/Đỉnh**

#### Cặp Ghép & Kỹ Thuật Nâng Cao
- [x] **Kiểm Tra Đồ Thị Hai Phía (Bipartite Graph Check)**
- [x] **Cặp Ghép Cực Đại Đồ Thị Hai Phía — Thuật Toán Kuhn**
- [x] **Bài Toán Phân Công — Thuật Toán Hungary**
- [x] **2-SAT (Thỏa Mãn Biểu Thức 2-CNF)**
- [x] **Phân Rã Đường Nặng-Nhẹ (Heavy-Light Decomposition — HLD)**

---

### Quy Hoạch Động (8 bài)
- [x] **Nhập Môn Quy Hoạch Động**
- [x] **Bài Toán Cái Túi (Knapsack Problem)**
- [x] **Dãy Con Tăng Dài Nhất (LIS)**
- [x] **Tối Ưu Chia Để Trị (Divide & Conquer DP)**
- [x] **Tối Ưu Knuth (Knuth's Optimization)**
- [x] **Kỹ Thuật Bao Lồi & Cây Li Chao (CHT / Li Chao Tree)**
- [x] **QHĐ Trạng Thái Viền (Broken Profile DP — Parquet)**
- [x] **Ma Trận Con Toàn Số 0 Lớn Nhất**

---

### Tổ Hợp & Đếm (9 bài)
- [x] **Số Mũ Của Ước Số Trong $n!$ (Công Thức Legendre & Kummer)**
- [x] **Hệ Số Nhị Thức $\binom{n}{k}$ & Định Lý Lucas**
- [x] **Số Catalan (Catalan Numbers)**
- [x] **Nguyên Lý Bù Trừ (Inclusion–Exclusion Principle)**
- [x] **Bổ Đề Burnside & Định Lý Pólya**
- [x] **Bài Toán Chia Kẹo Euler (Stars and Bars)**
- [x] **Sinh Tất Cả Tổ Hợp Chập $K$**
- [x] **Dãy Ngoặc Cân Bằng (Balanced Bracket Sequences)**
- [x] **Đếm Đồ Thị Có Nhãn & Xếp Quân Tượng (Bishops)**

---

### Phương Pháp Số & Đại Số Tuyến Tính (6 bài)
- [x] **Tìm Kiếm Tam Phân (Ternary Search)**
- [x] **Phương Pháp Newton Tìm Nghiệm**
- [x] **Tính Tích Phân Bằng Công Thức Simpson (Composite & Adaptive)**
- [x] **Khử Gauss Giải Hệ Phương Trình Tuyến Tính (+ XOR Bitset)**
- [x] **Tính Định Thức Ma Trận (Gauss & Modulo Hợp Số)**
- [x] **Tìm Hạng Của Ma Trận & Cơ Sở Tuyến Tính XOR**

## Tính năng Website

- **3 chế độ đọc**: Sáng (Giấy in), Sepia (Sách giấy), Tối (Mực đêm).
- **Tìm kiếm nhanh (`Ctrl+K` / `/`)**: hỗ trợ gõ tiếng Việt không dấu và điều hướng hoàn toàn bằng bàn phím.
- **Mục lục bám dính (Sticky TOC)** với scrollspy & hỗ trợ render LaTeX ngay trong mục lục.
- **Công thức LaTeX (MathJax 3)** & **Syntax highlighting (Prism)** kèm nút sao chép nhanh mã nguồn.
- **Theo dõi tiến độ đọc** lưu cục bộ trên trình duyệt (`localStorage`).

## Chạy cục bộ & Đồng bộ nội dung

```bash
# Đồng bộ toàn bộ bài viết Markdown từ các thư mục nguồn sang website/ và docs/
node scripts/sync-content.js --sync-assets

# Khởi chạy server cục bộ tại http://localhost:3000/
cd website
node server.js
```

## Giấy phép

Các bản dịch dựa trên nội dung của [CP-Algorithms](https://cp-algorithms.com/) tuân thủ giấy phép **CC BY-SA 4.0**. Mã nguồn giao diện phát hành theo giấy phép **MIT**.
