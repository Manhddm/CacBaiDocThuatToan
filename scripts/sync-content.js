const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TARGETS = [path.join(ROOT, 'website'), path.join(ROOT, 'docs')];

const CATALOG = {
  categories: [
    {
      id: 'data-structures',
      title: 'Cấu Trúc Dữ Liệu',
      shortTitle: 'Cấu trúc dữ liệu',
      description: 'Tổ chức dữ liệu hiệu quả để truy vấn đoạn, hợp nhất tập hợp và tối ưu độ phức tạp.',
      subcategories: [
        {
          id: 'basic',
          title: 'Nguyên Lý Cơ Bản',
          articles: [
            {
              id: 'stack-queue',
              title: 'Ngăn Xếp & Hàng Đợi Tùy Biến',
              description: 'Sửa đổi ngăn xếp và hàng đợi để truy xuất phần tử nhỏ nhất trong O(1).',
              difficulty: 'Trung bình',
              complexity: 'O(1)',
              tags: ['stack', 'queue', 'deque', 'sliding-window'],
              source: 'CauTrucDuLieu/NguyenLyCoBan/NganXep_HangDoi_TuyBien/README.md'
            },
            {
              id: 'sparse-table',
              title: 'Sparse Table',
              description: 'Cấu trúc dữ liệu bất biến cho phép trả lời truy vấn RMQ trong thời gian O(1).',
              difficulty: 'Nâng cao',
              complexity: 'O(1) / O(n log n)',
              tags: ['sparse-table', 'rmq', 'range-query'],
              source: 'CauTrucDuLieu/NguyenLyCoBan/SparseTable/README.md'
            }
          ]
        },
        {
          id: 'trees',
          title: 'Cây & Phân Đoạn',
          articles: [
            {
              id: 'dsu',
              title: 'Disjoint Set Union (DSU)',
              description: 'Quản lý các tập hợp rời rạc với tối ưu nén đường đi và hợp nhất theo hạng.',
              difficulty: 'Trung bình',
              complexity: 'O(α(n))',
              tags: ['dsu', 'union-find', 'graph', 'trees'],
              source: 'CauTrucDuLieu/Trees/DisjointSetUnion/README.md'
            },
            {
              id: 'fenwick',
              title: 'Fenwick Tree (BIT)',
              description: 'Cây chỉ số nhị phân gọn nhẹ cho truy vấn tổng tiền tố và cập nhật điểm.',
              difficulty: 'Trung bình',
              complexity: 'O(log n)',
              tags: ['fenwick', 'bit', 'range-sum', 'trees'],
              source: 'CauTrucDuLieu/Trees/FenwickTree/README.md'
            },
            {
              id: 'segment',
              title: 'Segment Tree',
              description: 'Cây phân đoạn đa năng hỗ trợ truy vấn đoạn, lazy propagation và phiên bản bền vững.',
              difficulty: 'Nâng cao',
              complexity: 'O(log n)',
              tags: ['segment-tree', 'lazy-propagation', 'range-query'],
              source: 'CauTrucDuLieu/Trees/SegmentTree/README.md'
            },
            {
              id: 'sqrt',
              title: 'Sqrt Decomposition',
              description: 'Kỹ thuật chia khối kích thước √n cân bằng giữa cập nhật và truy vấn đoạn.',
              difficulty: 'Trung bình',
              complexity: 'O(√n)',
              tags: ['sqrt-decomposition', 'mo-algorithm', 'blocks'],
              source: 'CauTrucDuLieu/Trees/SqrtDecomposition/README.md'
            },
            {
              id: 'treap',
              title: 'Treap (Cây Descartes)',
              description: 'Cây tìm kiếm nhị phân ngẫu nhiên kết hợp Heap, hỗ trợ split/merge và Implicit Treap.',
              difficulty: 'Nâng cao',
              complexity: 'O(log n)',
              tags: ['treap', 'cartesian-tree', 'bst', 'implicit-treap'],
              source: 'CauTrucDuLieu/Trees/Treap/README.md'
            },
            {
              id: 'sqrt-tree',
              title: 'Sqrt Tree',
              description: 'Cây căn bậc hai trả lời truy vấn đoạn cho mọi phép toán kết hợp trong O(1).',
              difficulty: 'Nâng cao',
              complexity: 'O(1) / O(n log log n)',
              tags: ['sqrt-tree', 'range-query', 'associative'],
              source: 'CauTrucDuLieu/Trees/SqrtTree/README.md'
            },
            {
              id: 'randomized-heap',
              title: 'Randomized Heap',
              description: 'Hàng đợi ưu tiên hỗ trợ gộp hai đống ngẫu nhiên cực gọn trong O(log n) kỳ vọng.',
              difficulty: 'Trung bình',
              complexity: 'O(log n)',
              tags: ['heap', 'meldable-heap', 'randomized', 'priority-queue'],
              source: 'CauTrucDuLieu/Trees/RandomizedHeap/README.md'
            }
          ]
        },
        {
          id: 'advanced-ds',
          title: 'Kỹ Thuật Nâng Cao',
          articles: [
            {
              id: 'deleting-ds',
              title: 'Xóa Phần Tử Trong O(T(n) log n)',
              description: 'Segment Tree trên trục thời gian kết hợp rollback để hỗ trợ xóa trên cấu trúc chỉ-thêm.',
              difficulty: 'Nâng cao',
              complexity: 'O(T(n) log q)',
              tags: ['rollback-dsu', 'dynamic-connectivity', 'offline', 'segment-tree'],
              source: 'CauTrucDuLieu/NangCao/XoaPhanTuTrongO_TlogN/README.md'
            }
          ]
        }
      ]
    },
    {
      id: 'algebra',
      title: 'Đại Số',
      shortTitle: 'Đại số',
      description: 'Thuật toán số học, lý thuyết số, số nguyên tố và số học modulo trong lập trình thi đấu.',
      subcategories: [
        {
          id: 'basics',
          title: 'Nguyên Tắc Cơ Bản',
          articles: [
            {
              id: 'binary-exp',
              title: 'Lũy Thừa Nhị Phân',
              description: 'Tính lũy thừa aⁿ và phép toán kết hợp trong thời gian logarit bằng bình phương và nhân.',
              difficulty: 'Cơ bản',
              complexity: 'O(log n)',
              tags: ['binary-exponentiation', 'fast-power', 'modular'],
              source: 'DaiSo/NguyenTacCoBan/LuyThuaNhiPhan/README.md'
            },
            {
              id: 'gcd',
              title: 'Thuật Toán Euclid (GCD)',
              description: 'Tìm ước chung lớn nhất và bội chung nhỏ nhất của hai số nguyên.',
              difficulty: 'Cơ bản',
              complexity: 'O(log min(a, b))',
              tags: ['gcd', 'lcm', 'euclid'],
              source: 'DaiSo/NguyenTacCoBan/ThuatToanEulid/README.md'
            },
            {
              id: 'extended-gcd',
              title: 'Thuật Toán Euclid Mở Rộng',
              description: 'Tìm hệ số Bézout x, y thỏa mãn ax + by = gcd(a, b) và các ứng dụng số học.',
              difficulty: 'Trung bình',
              complexity: 'O(log min(a, b))',
              tags: ['extended-gcd', 'bezout', 'modular-inverse'],
              source: 'DaiSo/NguyenTacCoBan/ThuatToanEuclid_MoRong/README.md'
            },
            {
              id: 'linear-diophantine',
              title: 'Phương Trình Diophantine Tuyến Tính',
              description: 'Tìm nghiệm nguyên và đếm nghiệm của phương trình ax + by = c trong đoạn cho trước.',
              difficulty: 'Trung bình',
              complexity: 'O(log min(a, b))',
              tags: ['diophantine', 'extended-gcd', 'equations'],
              source: 'DaiSo/NguyenTacCoBan/PhuongTrinhDiophantineTuyenTinh/README.md'
            },
            {
              id: 'fibonacci',
              title: 'Dãy Số Fibonacci',
              description: 'Tính chất, mã hóa Zeckendorf, dạng ma trận và phương pháp nhân đôi nhanh O(log n).',
              difficulty: 'Cơ bản',
              complexity: 'O(log n)',
              tags: ['fibonacci', 'matrix-exponentiation', 'fast-doubling'],
              source: 'DaiSo/NguyenTacCoBan/DaySoFibonacci/README.md'
            }
          ]
        },
        {
          id: 'primes',
          title: 'Số Nguyên Tố',
          articles: [
            {
              id: 'sieve-eratosthenes',
              title: 'Sàng Eratosthenes',
              description: 'Thuật toán cổ điển và các tối ưu hóa sàng đoạn để tìm số nguyên tố đến n.',
              difficulty: 'Cơ bản',
              complexity: 'O(n log log n)',
              tags: ['sieve', 'primes', 'eratosthenes'],
              source: 'DaiSo/SoNguyenTo/SangEratosthenes/README.md'
            },
            {
              id: 'linear-sieve',
              title: 'Sàng Tuyến Tính',
              description: 'Sàng số nguyên tố và ước nguyên tố nhỏ nhất trong thời gian tuyến tính O(n).',
              difficulty: 'Trung bình',
              complexity: 'O(n)',
              tags: ['linear-sieve', 'primes', 'spf'],
              source: 'DaiSo/SoNguyenTo/SangTuyenTinh/README.md'
            },
            {
              id: 'primality-test',
              title: 'Kiểm Tra Số Nguyên Tố',
              description: 'Từ chia thử O(√n) đến kiểm tra xác suất Fermat và Miller-Rabin tất định.',
              difficulty: 'Trung bình',
              complexity: 'O(k log³ n)',
              tags: ['primality', 'miller-rabin', 'fermat'],
              source: 'DaiSo/SoNguyenTo/KiemTraSoNguyenTo/README.md'
            },
            {
              id: 'factorization',
              title: 'Phân Tích Thừa Số Nguyên',
              description: 'Chia thử bánh xe, phương pháp Fermat và thuật toán Pollard’s rho.',
              difficulty: 'Nâng cao',
              complexity: 'O(n^¼)',
              tags: ['factorization', 'pollard-rho', 'primes'],
              source: 'DaiSo/SoNguyenTo/PhanTichThuaSoNguyen/README.md'
            }
          ]
        },
        {
          id: 'number-theory',
          title: 'Lý Thuyết Số',
          articles: [
            {
              id: 'euler-phi',
              title: 'Hàm Phi Euler',
              description: 'Đếm số nguyên tố cùng nhau với n, định lý Euler và tính toán trên toàn đoạn.',
              difficulty: 'Trung bình',
              complexity: 'O(√n)',
              tags: ['euler-phi', 'totient', 'number-theory'],
              source: 'DaiSo/LyThuyetSo/HamPhiEuler/README.md'
            },
            {
              id: 'divisors',
              title: 'Số Ước Số & Tổng Ước Số',
              description: 'Các hàm số học nhân tính cơ bản: đếm ước số d(n) và tính tổng ước số σ(n).',
              difficulty: 'Trung bình',
              complexity: 'O(√n)',
              tags: ['divisors', 'multiplicative', 'number-theory'],
              source: 'DaiSo/LyThuyetSo/SoUocSo_TongUocSo/README.md'
            }
          ]
        },
        {
          id: 'modular',
          title: 'Số Học Modulo',
          articles: [
            {
              id: 'modular-inverse',
              title: 'Nghịch Đảo Modular',
              description: 'Tìm nghịch đảo nhân modulo m bằng Euclid mở rộng, định lý Euler và tiền xử lý O(m).',
              difficulty: 'Trung bình',
              complexity: 'O(log m)',
              tags: ['modular-inverse', 'modular', 'euclid'],
              source: 'DaiSo/SoHocModule/NghichDaoModular/README.md'
            },
            {
              id: 'linear-congruence',
              title: 'Phương Trình Đồng Dư Tuyến Tính',
              description: 'Giải phương trình ax ≡ b (mod n) và liệt kê đầy đủ các lớp nghiệm.',
              difficulty: 'Trung bình',
              complexity: 'O(log n)',
              tags: ['congruence', 'modular', 'equations'],
              source: 'DaiSo/SoHocModule/PhuongTrinhDongDuTuyenTinh/README.md'
            },
            {
              id: 'chinese-remainder',
              title: 'Định Lý Số Dư Trung Quốc',
              description: 'Giải hệ phương trình đồng dư với các modulo nguyên tố cùng nhau từng đôi một.',
              difficulty: 'Nâng cao',
              complexity: 'O(k²)',
              tags: ['crt', 'modular', 'congruence'],
              source: 'DaiSo/SoHocModule/DinhLySoDuTrungQuoc/README.md'
            },
            {
              id: 'garner',
              title: 'Thuật Toán Garner',
              description: 'Biểu diễn số lớn theo hệ cơ số hỗn hợp từ Định lý số dư Trung Quốc tránh tràn số.',
              difficulty: 'Nâng cao',
              complexity: 'O(k²)',
              tags: ['garner', 'crt', 'bigint'],
              source: 'DaiSo/SoHocModule/ThuatToanGarner/README.md'
            },
            {
              id: 'factorial-mod',
              title: 'Giai Thừa Modulo p',
              description: 'Tính n! mod p nhanh khi bỏ qua thừa số p bằng định lý Wilson và phân rã.',
              difficulty: 'Nâng cao',
              complexity: 'O(p logₚ n)',
              tags: ['factorial', 'wilson', 'modular'],
              source: 'DaiSo/SoHocModule/GiaiThuaModulo/README.md'
            },
            {
              id: 'discrete-log',
              title: 'Logarit Rời Rạc',
              description: 'Giải phương trình aˣ ≡ b (mod m) bằng thuật toán Baby-step Giant-step.',
              difficulty: 'Nâng cao',
              complexity: 'O(√m)',
              tags: ['discrete-log', 'bsgs', 'modular'],
              source: 'DaiSo/SoHocModule/LogaritRoiRac/README.md'
            },
            {
              id: 'primitive-root',
              title: 'Căn Nguyên Thủy',
              description: 'Định nghĩa, điều kiện tồn tại và thuật toán tìm phần tử sinh của nhóm nhân modulo n.',
              difficulty: 'Nâng cao',
              complexity: 'O(Ans · log φ(n))',
              tags: ['primitive-root', 'group-theory', 'modular'],
              source: 'DaiSo/SoHocModule/CanNguyenThuy/README.md'
            },
            {
              id: 'discrete-root',
              title: 'Căn Bậc Rời Rạc',
              description: 'Tìm mọi nghiệm của xᵏ ≡ a (mod n) dựa trên căn nguyên thủy và logarit rời rạc.',
              difficulty: 'Nâng cao',
              complexity: 'O(√n)',
              tags: ['discrete-root', 'primitive-root', 'modular'],
              source: 'DaiSo/SoHocModule/CanBacRoiRac/README.md'
            },
            {
              id: 'montgomery',
              title: 'Nhân Montgomery',
              description: 'Tăng tốc phép nhân modulo không cần phép chia bằng biến đổi miền Montgomery.',
              difficulty: 'Nâng cao',
              complexity: 'O(1)',
              tags: ['montgomery', 'modular', 'optimization'],
              source: 'DaiSo/SoHocModule/NhanMontgomery/README.md'
            }
          ]
        },
        {
          id: 'numeral-systems',
          title: 'Hệ Thống Số',
          articles: [
            {
              id: 'balanced-ternary',
              title: 'Hệ Tam Phân Cân Bằng',
              description: 'Biểu diễn số nguyên duy nhất theo cơ số 3 với chữ số {-1, 0, +1} không cần dấu.',
              difficulty: 'Cơ bản',
              complexity: 'O(log₃ n)',
              tags: ['ternary', 'numeral-system', 'balanced-ternary'],
              source: 'DaiSo/HeThongSo/HeTamPhanCanBang/README.md'
            },
            {
              id: 'gray-code',
              title: 'Mã Gray',
              description: 'Hệ mã nhị phân mà hai số liên tiếp chỉ khác nhau đúng 1 bit, ứng dụng chu trình Hamilton.',
              difficulty: 'Cơ bản',
              complexity: 'O(1)',
              tags: ['gray-code', 'bitmask', 'hamiltonian'],
              source: 'DaiSo/HeThongSo/MaGray/README.md'
            }
          ]
        },
        {
          id: 'algebra-misc',
          title: 'Mở Rộng & Đa Thức',
          articles: [
            {
              id: 'bit-manipulation',
              title: 'Thao Tác Bit',
              description: 'Các toán tử bit, biểu diễn tập hợp bằng bitmask, Gosper’s Hack và hàm dựng sẵn CPU.',
              difficulty: 'Cơ bản',
              complexity: 'O(1)',
              tags: ['bitwise', 'bitmask', 'popcount', 'tricks'],
              source: 'DaiSo/MoRong/ThaoTacBit/README.md'
            },
            {
              id: 'submask-enumeration',
              title: 'Liệt Kê Tập Con Bitmask',
              description: 'Duyệt toàn bộ tập con của mọi mask độ dài n trong O(3ⁿ) cho quy hoạch động trạng thái.',
              difficulty: 'Trung bình',
              complexity: 'O(3ⁿ)',
              tags: ['submask', 'bitmask-dp', 'bitwise'],
              source: 'DaiSo/MoRong/LietKeTapConBitmask/README.md'
            },
            {
              id: 'big-integer',
              title: 'Số Học Độ Chính Xác Tùy Ý (BigInt)',
              description: 'Biểu diễn và cài đặt cộng, trừ, nhân, chia số nguyên lớn theo cơ số 10⁹ trong C++.',
              difficulty: 'Trung bình',
              complexity: 'O(n²)',
              tags: ['bigint', 'bignum', 'arbitrary-precision'],
              source: 'DaiSo/MoRong/SoHocDoChinhXacTuyY/README.md'
            },
            {
              id: 'fft',
              title: 'Biến Đổi Fourier Nhanh (FFT & NTT)',
              description: 'Nhân đa thức và tính tích chập trong O(n log n) với số phức và modulo 998244353.',
              difficulty: 'Nâng cao',
              complexity: 'O(n log n)',
              tags: ['fft', 'ntt', 'polynomial', 'convolution'],
              source: 'DaiSo/MoRong/BienDoiFourierNhanh/README.md'
            },
            {
              id: 'polynomial-ops',
              title: 'Phép Toán Trên Đa Thức & Chuỗi Lũy Thừa',
              description: 'Nghịch đảo, chia có dư, logarit, hàm mũ và lũy thừa đa thức bằng phương pháp Newton.',
              difficulty: 'Nâng cao',
              complexity: 'O(n log n)',
              tags: ['polynomial', 'fps', 'newton-method', 'ntt'],
              source: 'DaiSo/MoRong/PhepToanTrenDaThuc/README.md'
            },
            {
              id: 'continued-fractions',
              title: 'Phân Số Liên Tục',
              description: 'Giản phân, xấp xỉ hữu tỉ tốt nhất theo định lý Legendre và giải phương trình Pell.',
              difficulty: 'Nâng cao',
              complexity: 'O(log min(p, q))',
              tags: ['continued-fractions', 'pell-equation', 'euclid', 'approximations'],
              source: 'DaiSo/MoRong/PhanSoLienTuc/README.md'
            }
          ]
        }
      ]
    },
    {
      id: 'graphs',
      title: 'Đồ Thị',
      shortTitle: 'Đồ thị',
      description: 'Duyệt đồ thị, liên thông, đường đi ngắn nhất, cây khung, chu trình, LCA, luồng cực đại và cặp ghép.',
      subcategories: [
        {
          id: 'graph-traversal',
          title: 'Duyệt Đồ Thị',
          articles: [
            {
              id: 'bfs',
              title: 'Tìm Kiếm Theo Chiều Rộng (BFS)',
              description: 'Duyệt đồ thị theo lớp khoảng cách, tìm đường đi ngắn nhất trên đồ thị không trọng số.',
              difficulty: 'Cơ bản',
              complexity: 'O(n + m)',
              tags: ['bfs', 'graph-traversal', 'shortest-path', 'queue'],
              source: 'DoThi/DuyetDoThi/BFS/README.md'
            },
            {
              id: 'dfs',
              title: 'Tìm Kiếm Theo Chiều Sâu (DFS)',
              description: 'Cây duyệt DFS, dấu thời gian tin/tout, định lý dấu ngoặc và phân loại cạnh.',
              difficulty: 'Cơ bản',
              complexity: 'O(n + m)',
              tags: ['dfs', 'graph-traversal', 'dfs-tree', 'tin-tout'],
              source: 'DoThi/DuyetDoThi/DFS/README.md'
            }
          ]
        },
        {
          id: 'connectivity',
          title: 'Liên Thông, Cầu & Khớp',
          articles: [
            {
              id: 'connected-components',
              title: 'Tìm Thành Phần Liên Thông',
              description: 'Phân hoạch đồ thị vô hướng thành các thành phần liên thông và biến thể trên đồ thị bù.',
              difficulty: 'Cơ bản',
              complexity: 'O(n + m)',
              tags: ['connected-components', 'dfs', 'bfs'],
              source: 'DoThi/LienThong/ThanhPhanLienThong/README.md'
            },
            {
              id: 'bridges',
              title: 'Tìm Cầu Trong Đồ Thị',
              description: 'Thuật toán Tarjan với mảng tin/low tìm mọi cạnh cầu và dựng cây thành phần song liên thông.',
              difficulty: 'Trung bình',
              complexity: 'O(n + m)',
              tags: ['bridges', 'tarjan', 'biconnected', 'dfs'],
              source: 'DoThi/LienThong/TimCau/README.md'
            },
            {
              id: 'bridges-online',
              title: 'Tìm Cầu Trực Tuyến',
              description: 'Duy trì số lượng cạnh cầu khi thêm cạnh online bằng 2 DSU và Bridge Tree.',
              difficulty: 'Nâng cao',
              complexity: 'O(log n)',
              tags: ['bridges', 'online', 'dsu', 'bridge-tree'],
              source: 'DoThi/LienThong/TimCauTrucTuyen/README.md'
            },
            {
              id: 'articulation-points',
              title: 'Tìm Đỉnh Khớp (Cutpoints)',
              description: 'Thuật toán Tarjan phát hiện đỉnh khớp trong O(n + m) và mở rộng Block-Cut Tree.',
              difficulty: 'Trung bình',
              complexity: 'O(n + m)',
              tags: ['articulation-points', 'cutpoints', 'tarjan', 'dfs'],
              source: 'DoThi/LienThong/TimDinhKhop/README.md'
            },
            {
              id: 'scc',
              title: 'Thành Phần Liên Thông Mạnh (SCC)',
              description: 'Thuật toán Kosaraju & Tarjan tìm SCC và xây dựng đồ thị cô đặc DAG.',
              difficulty: 'Trung bình',
              complexity: 'O(n + m)',
              tags: ['scc', 'kosaraju', 'tarjan', 'condensation-graph'],
              source: 'DoThi/LienThong/ThanhPhanLienThongManh/README.md'
            },
            {
              id: 'strong-orientation',
              title: 'Định Hướng Mạnh (Strong Orientation)',
              description: 'Định lý Robbins và cách định hướng cạnh theo cây DFS để tối thiểu hóa số SCC.',
              difficulty: 'Nâng cao',
              complexity: 'O(n + m)',
              tags: ['strong-orientation', 'robbins-theorem', 'bridges'],
              source: 'DoThi/LienThong/DinhHuongManh/README.md'
            }
          ]
        },
        {
          id: 'sssp',
          title: 'Đường Đi Ngắn Nhất Từ Một Nguồn',
          articles: [
            {
              id: 'dijkstra',
              title: 'Thuật Toán Dijkstra',
              description: 'Tìm đường đi ngắn nhất trọng số không âm cho cả đồ thị dày O(n²) và đồ thị thưa O((n+m) log n).',
              difficulty: 'Cơ bản',
              complexity: 'O((n + m) log n)',
              tags: ['dijkstra', 'shortest-path', 'priority-queue'],
              source: 'DoThi/DuongDiNganNhatMotNguon/Dijkstra/README.md'
            },
            {
              id: 'bellman-ford',
              title: 'Thuật Toán Bellman–Ford & SPFA',
              description: 'Đường đi ngắn nhất hỗ trợ cạnh trọng số âm, phát hiện chu trình âm và tối ưu hàng đợi SPFA.',
              difficulty: 'Trung bình',
              complexity: 'O(nm)',
              tags: ['bellman-ford', 'spfa', 'shortest-path', 'negative-weights'],
              source: 'DoThi/DuongDiNganNhatMotNguon/BellmanFord/README.md'
            },
            {
              id: 'bfs-01',
              title: '0-1 BFS',
              description: 'Dùng deque tìm đường đi ngắn nhất tuyến tính O(n + m) khi trọng số cạnh chỉ là 0 hoặc 1.',
              difficulty: 'Cơ bản',
              complexity: 'O(n + m)',
              tags: ['01-bfs', 'deque', 'shortest-path'],
              source: 'DoThi/DuongDiNganNhatMotNguon/BFS01/README.md'
            },
            {
              id: 'desopo-pape',
              title: 'Thuật Toán D’Esopo–Pape',
              description: 'Thuật toán đường đi ngắn nhất dùng deque ưu tiên đẩy lại đỉnh cũ, rất nhanh trong thực tế.',
              difficulty: 'Trung bình',
              complexity: 'Nhanh thực tế',
              tags: ['desopo-pape', 'shortest-path', 'deque'],
              source: 'DoThi/DuongDiNganNhatMotNguon/DEsopoPape/README.md'
            },
            {
              id: 'negative-cycle',
              title: 'Tìm Chu Trình Âm',
              description: 'Phát hiện và truy vết chính xác một chu trình tổng trọng số âm bằng Bellman–Ford & Floyd–Warshall.',
              difficulty: 'Trung bình',
              complexity: 'O(nm)',
              tags: ['negative-cycle', 'bellman-ford', 'difference-constraints'],
              source: 'DoThi/DuongDiNganNhatMotNguon/TimChuTrinhAm/README.md'
            }
          ]
        },
        {
          id: 'apsp',
          title: 'Đường Đi Ngắn Nhất Mọi Cặp Đỉnh',
          articles: [
            {
              id: 'floyd-warshall',
              title: 'Thuật Toán Floyd–Warshall',
              description: 'Quy hoạch động O(n³) tìm đường đi ngắn nhất giữa mọi cặp đỉnh, xử lý cạnh âm và truy vết.',
              difficulty: 'Cơ bản',
              complexity: 'O(n³)',
              tags: ['floyd-warshall', 'apsp', 'shortest-path'],
              source: 'DoThi/DuongDiNganNhatMoiCap/FloydWarshall/README.md'
            },
            {
              id: 'fixed-length-paths',
              title: 'Đường Đi Độ Dài Cố Định k',
              description: 'Đếm số đường đi và tìm đường đi ngắn nhất gồm đúng k cạnh bằng lũy thừa ma trận min-plus.',
              difficulty: 'Trung bình',
              complexity: 'O(n³ log k)',
              tags: ['matrix-exponentiation', 'min-plus', 'fixed-length-paths'],
              source: 'DoThi/DuongDiNganNhatMoiCap/DuongDiDoDaiCoDinh/README.md'
            }
          ]
        },
        {
          id: 'spanning-trees',
          title: 'Cây Khung (Spanning Trees)',
          articles: [
            {
              id: 'mst-prim',
              title: 'Cây Khung Nhỏ Nhất — Prim',
              description: 'Nuôi lớn cây khung nhỏ nhất từng đỉnh trong O(n²) cho đồ thị dày và O(m log n) cho đồ thị thưa.',
              difficulty: 'Cơ bản',
              complexity: 'O(m log n)',
              tags: ['mst', 'prim', 'spanning-tree'],
              source: 'DoThi/CayKhung/Prim/README.md'
            },
            {
              id: 'mst-kruskal',
              title: 'Cây Khung Nhỏ Nhất — Kruskal (DSU)',
              description: 'Sắp xếp cạnh kết hợp DSU tìm MST trong O(m log n) cùng các tính chất bất biến của MST.',
              difficulty: 'Cơ bản',
              complexity: 'O(m log n)',
              tags: ['mst', 'kruskal', 'dsu', 'spanning-tree'],
              source: 'DoThi/CayKhung/Kruskal/README.md'
            },
            {
              id: 'second-best-mst',
              title: 'Cây Khung Nhỏ Thứ Hai',
              description: 'Kết hợp Kruskal và Binary Lifting LCA để tìm cây khung nhỏ thứ hai nghiêm ngặt trong O(m log n).',
              difficulty: 'Nâng cao',
              complexity: 'O((n + m) log n)',
              tags: ['second-best-mst', 'mst', 'lca', 'binary-lifting'],
              source: 'DoThi/CayKhung/CayKhungNhoThuHai/README.md'
            },
            {
              id: 'kirchhoff-theorem',
              title: 'Định Lý Kirchhoff (Đếm Cây Khung)',
              description: 'Đếm số cây khung vô hướng và có hướng bằng định thức ma trận Laplace trong O(n³).',
              difficulty: 'Nâng cao',
              complexity: 'O(n³)',
              tags: ['kirchhoff', 'matrix-tree', 'laplacian', 'determinant'],
              source: 'DoThi/CayKhung/DinhLyKirchhoff/README.md'
            },
            {
              id: 'prufer-code',
              title: 'Mã Prüfer (Prüfer Code)',
              description: 'Song ánh mã hóa/giải mã cây có nhãn trong O(n) và các hệ quả đếm cây từ công thức Cayley.',
              difficulty: 'Trung bình',
              complexity: 'O(n)',
              tags: ['prufer-code', 'cayley', 'trees', 'combinatorics'],
              source: 'DoThi/CayKhung/MaPrufer/README.md'
            }
          ]
        },
        {
          id: 'cycles-and-order',
          title: 'Chu Trình & Thứ Tự Tô-pô',
          articles: [
            {
              id: 'topological-sort',
              title: 'Sắp Xếp Tô-pô (Topological Sort)',
              description: 'Tìm thứ tự tuyến tính của DAG bằng DFS và thuật toán Kahn (kèm thứ tự từ điển nhỏ nhất).',
              difficulty: 'Cơ bản',
              complexity: 'O(n + m)',
              tags: ['toposort', 'dag', 'kahn', 'dfs'],
              source: 'DoThi/ChuTrinh/SapXepTopo/README.md'
            },
            {
              id: 'cycle-detection',
              title: 'Kiểm Tra & Tìm Chu Trình',
              description: 'Phát hiện và truy vết chu trình trên đồ thị có hướng (3 màu) và đồ thị vô hướng trong O(n + m).',
              difficulty: 'Cơ bản',
              complexity: 'O(n + m)',
              tags: ['cycle-detection', 'dfs', 'dag'],
              source: 'DoThi/ChuTrinh/KiemTraVaTimChuTrinh/README.md'
            },
            {
              id: 'eulerian-path',
              title: 'Đường Đi & Chu Trình Euler',
              description: 'Điều kiện Euler và thuật toán Hierholzer tìm đường đi qua mỗi cạnh đúng một lần trong O(n + m).',
              difficulty: 'Trung bình',
              complexity: 'O(n + m)',
              tags: ['eulerian-path', 'hierholzer', 'de-bruijn'],
              source: 'DoThi/ChuTrinh/DuongDiEuler/README.md'
            }
          ]
        },
        {
          id: 'lca',
          title: 'Tổ Tiên Chung Gần Nhất (LCA)',
          articles: [
            {
              id: 'lca-binary-lifting',
              title: 'LCA — Binary Lifting (Nhảy Nhị Phân)',
              description: 'Truy vấn tổ tiên chung gần nhất, tổ tiên thứ k và khoảng cách trên cây trong O(log n).',
              difficulty: 'Trung bình',
              complexity: 'O(log n)',
              tags: ['lca', 'binary-lifting', 'trees'],
              source: 'DoThi/LCA/LCA_BinaryLifting/README.md'
            },
            {
              id: 'lca-rmq',
              title: 'LCA — Euler Tour, RMQ & Farach-Colton–Bender',
              description: 'Quy LCA về RMQ qua Euler Tour để truy vấn O(1) tuyệt đối và tiền xử lý tuyến tính O(n).',
              difficulty: 'Nâng cao',
              complexity: 'O(1) / O(n)',
              tags: ['lca', 'euler-tour', 'rmq', 'farach-colton-bender'],
              source: 'DoThi/LCA/LCA_RMQ_FarachColtonBender/README.md'
            },
            {
              id: 'lca-tarjan',
              title: 'LCA — Tarjan Ngoại Tuyến (Offline)',
              description: 'Trả lời toàn bộ q truy vấn LCA trong 1 lượt DFS kết hợp DSU với bộ nhớ tuyến tính O(n + q).',
              difficulty: 'Trung bình',
              complexity: 'O((n + q) α(n))',
              tags: ['lca', 'tarjan', 'dsu', 'offline'],
              source: 'DoThi/LCA/LCA_Tarjan/README.md'
            }
          ]
        },
        {
          id: 'flows',
          title: 'Luồng Cực Đại & Lát Cắt',
          articles: [
            {
              id: 'edmonds-karp',
              title: 'Luồng Cực Đại — Ford–Fulkerson & Edmonds–Karp',
              description: 'Định lý Max-Flow Min-Cut, mạng thặng dư và tìm đường tăng luồng ngắn nhất bằng BFS.',
              difficulty: 'Trung bình',
              complexity: 'O(VE²)',
              tags: ['max-flow', 'min-cut', 'edmonds-karp', 'ford-fulkerson'],
              source: 'DoThi/Luong/EdmondsKarp/README.md'
            },
            {
              id: 'dinic',
              title: 'Luồng Cực Đại — Thuật Toán Dinic',
              description: 'Đồ thị phân tầng và luồng chắn trong O(V²E), đạt O(E√V) trên mạng đơn vị và cặp ghép.',
              difficulty: 'Nâng cao',
              complexity: 'O(V²E)',
              tags: ['max-flow', 'dinic', 'blocking-flow', 'level-graph'],
              source: 'DoThi/Luong/Dinic/README.md'
            },
            {
              id: 'push-relabel',
              title: 'Luồng Cực Đại — Push–Relabel',
              description: 'Thuật toán tiền luồng cục bộ kết hợp Highest Label và Gap Heuristic đạt O(V²√E).',
              difficulty: 'Nâng cao',
              complexity: 'O(V²√E)',
              tags: ['max-flow', 'push-relabel', 'preflow'],
              source: 'DoThi/Luong/PushRelabel/README.md'
            },
            {
              id: 'min-cost-flow',
              title: 'Luồng Chi Phí Cực Tiểu & Luồng Có Cận Dưới',
              description: 'Successive Shortest Path với Dijkstra + Johnson Potentials và biến đổi ràng buộc cận dưới.',
              difficulty: 'Nâng cao',
              complexity: 'O(F · E log V)',
              tags: ['mcmf', 'min-cost-flow', 'johnson-potential', 'demands'],
              source: 'DoThi/Luong/LuongChiPhiCucTieu/README.md'
            },
            {
              id: 'stoer-wagner',
              title: 'Lát Cắt Toàn Cục — Stoer–Wagner & Độ Liên Thông',
              description: 'Tìm lát cắt cực tiểu toàn cục không cần nguồn/đích trong O(V³) và độ liên thông cạnh/đỉnh.',
              difficulty: 'Nâng cao',
              complexity: 'O(V³)',
              tags: ['min-cut', 'stoer-wagner', 'connectivity', 'menger'],
              source: 'DoThi/Luong/LatCatToanCuc_StoerWagner/README.md'
            }
          ]
        },
        {
          id: 'matchings-misc',
          title: 'Cặp Ghép & Kỹ Thuật Nâng Cao',
          articles: [
            {
              id: 'bipartite-check',
              title: 'Kiểm Tra Đồ Thị Hai Phía',
              description: 'Tô 2 màu bằng BFS/DFS trong O(n + m), định lý König và kiểm tra trực tuyến bằng DSU.',
              difficulty: 'Cơ bản',
              complexity: 'O(n + m)',
              tags: ['bipartite', 'two-coloring', 'bfs', 'dsu'],
              source: 'DoThi/CapGhepVaNangCao/DoThiHaiPhia/README.md'
            },
            {
              id: 'kuhn-matching',
              title: 'Cặp Ghép Cực Đại — Thuật Toán Kuhn',
              description: 'Tìm đường mở bằng DFS cho đồ thị hai phía trong O(nm), kèm định lý König phủ đỉnh nhỏ nhất.',
              difficulty: 'Trung bình',
              complexity: 'O(nm)',
              tags: ['matching', 'kuhn', 'bipartite', 'konig'],
              source: 'DoThi/CapGhepVaNangCao/CapGhepKuhn/README.md'
            },
            {
              id: 'hungarian',
              title: 'Bài Toán Phân Công — Thuật Toán Hungary',
              description: 'Tìm cặp ghép đầy đủ trọng số nhỏ nhất trên đồ thị hai phía trong O(n²m) bằng thế năng đối ngẫu.',
              difficulty: 'Nâng cao',
              complexity: 'O(n²m)',
              tags: ['hungarian', 'assignment', 'bipartite-matching'],
              source: 'DoThi/CapGhepVaNangCao/ThuatToanHungary/README.md'
            },
            {
              id: 'two-sat',
              title: '2-SAT (Thỏa Mãn Biểu Thức 2-CNF)',
              description: 'Giải hệ mệnh đề logic 2-CNF trong thời gian tuyến tính O(n + m) bằng đồ thị kéo theo và SCC.',
              difficulty: 'Nâng cao',
              complexity: 'O(n + m)',
              tags: ['2-sat', 'scc', 'implication-graph', 'logic'],
              source: 'DoThi/CapGhepVaNangCao/TwoSAT/README.md'
            },
            {
              id: 'hld',
              title: 'Phân Rã Đường Nặng-Nhẹ (HLD)',
              description: 'Trải phẳng cây thành O(log n) chuỗi nặng để cập nhật và truy vấn đường đi / cây con trong O(log² n).',
              difficulty: 'Nâng cao',
              complexity: 'O(log² n)',
              tags: ['hld', 'heavy-light-decomposition', 'trees', 'segment-tree'],
              source: 'DoThi/CapGhepVaNangCao/HeavyLightDecomposition/README.md'
            }
          ]
        }
      ]
    },
    {
      id: 'dp',
      title: 'Quy Hoạch Động',
      shortTitle: 'Quy hoạch động',
      description: 'Tư duy thiết kế trạng thái DP, các bài toán kinh điển và kỹ thuật tối ưu giảm bậc độ phức tạp.',
      subcategories: [
        {
          id: 'dp-basics',
          title: 'Cơ Bản & Kinh Điển',
          articles: [
            {
              id: 'dp-intro',
              title: 'Nhập Môn Quy Hoạch Động',
              description: 'Cấu trúc con tối ưu, bài toán con gối nhau, Top-Down vs. Bottom-Up và truy vết lời giải.',
              difficulty: 'Cơ bản',
              complexity: 'O(nS)',
              tags: ['dp', 'memoization', 'tabulation', 'coin-change'],
              source: 'QuyHoachDong/CoBan/NhapMonQHD/README.md'
            },
            {
              id: 'knapsack',
              title: 'Bài Toán Cái Túi (Knapsack)',
              description: '0-1, Unbounded, Bounded (gom nhóm nhị phân), đảo trạng thái giá trị và tối ưu bitset.',
              difficulty: 'Cơ bản',
              complexity: 'O(nW)',
              tags: ['knapsack', 'dp', 'subset-sum', 'bitset'],
              source: 'QuyHoachDong/CoBan/BaiToanCaiTui/README.md'
            },
            {
              id: 'lis',
              title: 'Dãy Con Tăng Dài Nhất (LIS)',
              description: 'Thuật toán O(n log n) với tìm kiếm nhị phân, truy vết dãy con và định lý Dilworth.',
              difficulty: 'Cơ bản',
              complexity: 'O(n log n)',
              tags: ['lis', 'dp', 'binary-search', 'dilworth'],
              source: 'QuyHoachDong/CoBan/DayConTangDaiNhat/README.md'
            }
          ]
        },
        {
          id: 'dp-optimizations',
          title: 'Tối Ưu Hóa Quy Hoạch Động',
          articles: [
            {
              id: 'dnc-dp',
              title: 'Tối Ưu Chia Để Trị (Divide & Conquer DP)',
              description: 'Khai thác tính đơn điệu điểm chia tối ưu để giảm DP phân hoạch từ O(mn²) xuống O(mn log n).',
              difficulty: 'Nâng cao',
              complexity: 'O(mn log n)',
              tags: ['dp-optimization', 'divide-and-conquer', 'quadrangle-inequality'],
              source: 'QuyHoachDong/ToiUuHoa/ChiaDeTriQHD/README.md'
            },
            {
              id: 'knuth-dp',
              title: 'Tối Ưu Knuth (Knuth’s Optimization)',
              description: 'Giảm quy hoạch động trên đoạn từ O(n³) xuống O(n²) nhờ bất đẳng thức tứ giác Knuth–Yao.',
              difficulty: 'Nâng cao',
              complexity: 'O(n²)',
              tags: ['dp-optimization', 'knuth', 'range-dp', 'quadrangle-inequality'],
              source: 'QuyHoachDong/ToiUuHoa/ToiUuKnuth/README.md'
            },
            {
              id: 'cht-lichao',
              title: 'Kỹ Thuật Bao Lồi & Cây Li Chao',
              description: 'Tối ưu chuyển trạng thái tuyến tính y = mx + c xuống O(1) (CHT đơn điệu) hoặc O(log X) (Li Chao Tree).',
              difficulty: 'Nâng cao',
              complexity: 'O(n) / O(n log X)',
              tags: ['cht', 'convex-hull-trick', 'li-chao-tree', 'dp-optimization'],
              source: 'QuyHoachDong/ToiUuHoa/ConvexHullTrick/README.md'
            }
          ]
        },
        {
          id: 'dp-tasks',
          title: 'Bài Toán Kinh Điển',
          articles: [
            {
              id: 'broken-profile-dp',
              title: 'QHĐ Trạng Thái Viền (Broken Profile DP)',
              description: 'Kỹ thuật đường viền gãy đếm cách lát gạch Domino (Parquet) trên lưới N × M trong O(NM · 2ᴺ).',
              difficulty: 'Nâng cao',
              complexity: 'O(NM · 2ᴺ)',
              tags: ['broken-profile', 'bitmask-dp', 'parquet', 'tiling'],
              source: 'QuyHoachDong/BaiToan/QHDTrangThaiVien/README.md'
            },
            {
              id: 'largest-zero-submatrix',
              title: 'Ma Trận Con Toàn Số 0 Lớn Nhất',
              description: 'Kết hợp DP chiều cao cột và ngăn xếp đơn điệu giải bài toán hình chữ nhật lớn nhất trong O(nm).',
              difficulty: 'Trung bình',
              complexity: 'O(nm)',
              tags: ['dp', 'monotonic-stack', 'histogram', 'submatrix'],
              source: 'QuyHoachDong/BaiToan/MaTranConToanKhong/README.md'
            }
          ]
        }
      ]
    },
    {
      id: 'combinatorics',
      title: 'Tổ Hợp & Đếm',
      shortTitle: 'Tổ hợp',
      description: 'Các nguyên lý đếm, hệ số nhị thức, số Catalan, bù trừ, đối xứng Burnside–Pólya và bài toán tổ hợp.',
      subcategories: [
        {
          id: 'comb-basics',
          title: 'Nguyên Lý Cơ Bản',
          articles: [
            {
              id: 'factorial-divisors',
              title: 'Số Mũ Trong Giai Thừa (Legendre)',
              description: 'Công thức Legendre tìm số mũ lớn nhất của ước nguyên tố và hợp số trong n!, cùng định lý Kummer.',
              difficulty: 'Cơ bản',
              complexity: 'O(log_p n)',
              tags: ['legendre', 'factorial', 'kummer', 'number-theory'],
              source: 'ToHop/CoBan/SoMuTrongGiaiThua/README.md'
            },
            {
              id: 'binomial-coefficients',
              title: 'Hệ Số Nhị Thức & Định Lý Lucas',
              description: 'Các đẳng thức nhị thức, tiền xử lý giai thừa O(n)/O(1) và định lý Lucas cho n ≤ 10¹⁸.',
              difficulty: 'Cơ bản',
              complexity: 'O(1) / O(log_p n)',
              tags: ['binomial', 'nCr', 'lucas-theorem', 'pascal'],
              source: 'ToHop/CoBan/HeSoNhiThuc/README.md'
            },
            {
              id: 'catalan-numbers',
              title: 'Số Catalan (Catalan Numbers)',
              description: 'Chứng minh nguyên lý phản xạ André và 7 bài toán đếm kinh điển có đáp án là số Catalan.',
              difficulty: 'Trung bình',
              complexity: 'O(n)',
              tags: ['catalan', 'reflection-principle', 'combinatorics'],
              source: 'ToHop/CoBan/SoCatalan/README.md'
            }
          ]
        },
        {
          id: 'comb-techniques',
          title: 'Kỹ Thuật Đếm',
          articles: [
            {
              id: 'inclusion-exclusion',
              title: 'Nguyên Lý Bù Trừ (PIE)',
              description: 'Đếm hợp nhiều tập hợp, số nguyên tố cùng nhau, hoán vị mất trật tự (derangements) và hàm Möbius.',
              difficulty: 'Trung bình',
              complexity: 'O(2ᵏ)',
              tags: ['inclusion-exclusion', 'derangements', 'mobius'],
              source: 'ToHop/KyThuat/NguyenLyBuTru/README.md'
            },
            {
              id: 'burnside-polya',
              title: 'Bổ Đề Burnside & Định Lý Pólya',
              description: 'Đếm số cấu hình phân biệt dưới nhóm đối xứng: bài toán tô màu vòng cổ, vòng tay và lưới xoay.',
              difficulty: 'Nâng cao',
              complexity: 'O(√n log n)',
              tags: ['burnside', 'polya', 'symmetry', 'necklaces'],
              source: 'ToHop/KyThuat/BoDeBurnside/README.md'
            },
            {
              id: 'stars-and-bars',
              title: 'Bài Toán Chia Kẹo Euler (Stars & Bars)',
              description: 'Đếm số nghiệm nguyên phương trình x₁ + … + xₖ = n với cận dưới, bất đẳng thức và cận trên (PIE).',
              difficulty: 'Cơ bản',
              complexity: 'O(k)',
              tags: ['stars-and-bars', 'combinatorics', 'equations'],
              source: 'ToHop/KyThuat/ChiaKeoEuler/README.md'
            },
            {
              id: 'generating-combinations',
              title: 'Sinh Tất Cả Tổ Hợp Chập K',
              description: 'Sinh tổ hợp kế tiếp theo thứ tự từ điển trong O(1) khấu hao và theo thứ tự Mã Gray.',
              difficulty: 'Cơ bản',
              complexity: 'O(C(n, k))',
              tags: ['combinations', 'gray-code', 'generation'],
              source: 'ToHop/KyThuat/SinhToHop/README.md'
            }
          ]
        },
        {
          id: 'comb-tasks',
          title: 'Bài Toán Đếm Kinh Điển',
          articles: [
            {
              id: 'bracket-sequences',
              title: 'Dãy Ngoặc Cân Bằng',
              description: 'Tìm dãy ngoặc đúng kế tiếp trong O(n) và tìm dãy ngoặc đứng thứ k theo thứ tự từ điển trong O(n²).',
              difficulty: 'Trung bình',
              complexity: 'O(n) / O(n²)',
              tags: ['brackets', 'catalan', 'lexicographical', 'dp'],
              source: 'ToHop/BaiToan/DayNgoacDung/README.md'
            },
            {
              id: 'labeled-graphs-bishops',
              title: 'Đếm Đồ Thị Có Nhãn & Xếp Quân Tượng',
              description: 'Đếm số đồ thị liên thông có nhãn trong O(n²) và xếp K quân tượng không ăn nhau trong O(NK).',
              difficulty: 'Trung bình',
              complexity: 'O(n²) / O(NK)',
              tags: ['labeled-graphs', 'bishops', 'combinatorics', 'dp'],
              source: 'ToHop/BaiToan/DemDoThiVaXepTuong/README.md'
            }
          ]
        }
      ]
    },
    {
      id: 'numerical-linear',
      title: 'Phương Pháp Số & Tuyến Tính',
      shortTitle: 'Phương pháp số',
      description: 'Tìm kiếm tam phân, phương pháp Newton, tích phân Simpson, khử Gauss, định thức và hạng ma trận.',
      subcategories: [
        {
          id: 'numerical-methods',
          title: 'Phương Pháp Số',
          articles: [
            {
              id: 'ternary-search',
              title: 'Tìm Kiếm Tam Phân (Ternary Search)',
              description: 'Tìm cực trị hàm đơn đỉnh trên miền số thực và số nguyên không cần đạo hàm trong O(log n).',
              difficulty: 'Cơ bản',
              complexity: 'O(log((r-l)/ε))',
              tags: ['ternary-search', 'unimodal', 'optimization'],
              source: 'PhuongPhapSoVaTuyenTinh/PhuongPhapSo/TimKiemTamPhan/README.md'
            },
            {
              id: 'newtons-method',
              title: 'Phương Pháp Newton Tìm Nghiệm',
              description: 'Thuật toán hội tụ bậc hai giải f(x) = 0 và tính căn bậc hai số nguyên lớn chính xác tuyệt đối.',
              difficulty: 'Trung bình',
              complexity: 'O(log log n)',
              tags: ['newton', 'roots', 'isqrt', 'numerical'],
              source: 'PhuongPhapSoVaTuyenTinh/PhuongPhapSo/PhuongPhapNewton/README.md'
            },
            {
              id: 'simpson-integration',
              title: 'Tính Tích Phân Simpson',
              description: 'Công thức Simpson ghép sai số O(h⁴) và Adaptive Simpson tự động chia nhỏ cho hình học cong.',
              difficulty: 'Trung bình',
              complexity: 'O(N) / Adaptive',
              tags: ['simpson', 'integration', 'numerical', 'geometry'],
              source: 'PhuongPhapSoVaTuyenTinh/PhuongPhapSo/TichPhanSimpson/README.md'
            }
          ]
        },
        {
          id: 'linear-algebra',
          title: 'Đại Số Tuyến Tính',
          articles: [
            {
              id: 'gaussian-elimination',
              title: 'Khử Gauss Giải Hệ Tuyến Tính',
              description: 'Gauss–Jordan chọn phần tử trụ trên số thực, modulo nguyên tố p và tăng tốc 64× trên F₂ bằng bitset.',
              difficulty: 'Trung bình',
              complexity: 'O(n³)',
              tags: ['gauss', 'linear-equations', 'bitset', 'matrix'],
              source: 'PhuongPhapSoVaTuyenTinh/DaiSoTuyenTinh/KhuGaussHeTuyenTinh/README.md'
            },
            {
              id: 'matrix-determinant',
              title: 'Tính Định Thức Ma Trận',
              description: 'Khử Gauss trên số thực O(n³) và thủ thuật khử Euclid tính định thức modulo hợp số bất kỳ.',
              difficulty: 'Trung bình',
              complexity: 'O(n³)',
              tags: ['determinant', 'gauss', 'arbitrary-mod', 'matrix'],
              source: 'PhuongPhapSoVaTuyenTinh/DaiSoTuyenTinh/DinhThucMaTran/README.md'
            },
            {
              id: 'matrix-rank',
              title: 'Hạng Ma Trận & Cơ Sở Tuyến Tính XOR',
              description: 'Tìm hạng ma trận bằng khử Gauss và cấu trúc XOR Linear Basis O(60) cho tập con XOR cực đại.',
              difficulty: 'Trung bình',
              complexity: 'O(n³) / O(nB)',
              tags: ['matrix-rank', 'xor-basis', 'linear-algebra'],
              source: 'PhuongPhapSoVaTuyenTinh/DaiSoTuyenTinh/HangCuaMaTran/README.md'
            }
          ]
        }
      ]
    }
  ]
};

function estimateReadingMinutes(markdown) {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, ' ');
  const words = withoutCode.trim().split(/\s+/).filter(Boolean).length;
  const codeBlocks = (markdown.match(/```/g) || []).length / 2;
  const minutes = Math.max(4, Math.round(words / 180 + codeBlocks * 0.8));
  return `${minutes} phút`;
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

let syncedCount = 0;

for (const target of TARGETS) {
  ensureDir(path.join(target, 'content', 'articles'));
}

for (const cat of CATALOG.categories) {
  for (const sub of cat.subcategories) {
    for (const art of sub.articles) {
      const srcAbs = path.join(ROOT, art.source);
      if (!fs.existsSync(srcAbs)) {
        throw new Error(`Missing source markdown: ${art.source}`);
      }
      const mdContent = fs.readFileSync(srcAbs, 'utf8');
      art.timeToRead = estimateReadingMinutes(mdContent);
      art.format = 'markdown';
      art.file = `content/articles/${art.id}.md`;

      for (const target of TARGETS) {
        const destAbs = path.join(target, 'content', 'articles', `${art.id}.md`);
        fs.writeFileSync(destAbs, mdContent, 'utf8');
      }
      syncedCount++;
    }
  }
}

const indexPayload = JSON.stringify(
  {
    version: 2,
    generatedAt: new Date().toISOString().slice(0, 10),
    totalArticles: syncedCount,
    categories: CATALOG.categories
  },
  null,
  2
);

for (const target of TARGETS) {
  fs.writeFileSync(path.join(target, 'content', 'index.json'), indexPayload + '\n', 'utf8');
}

// Sync core static assets from website/ to docs/ if website/ files exist and --sync-assets is passed
if (process.argv.includes('--sync-assets')) {
  for (const file of ['index.html', 'styles.css', 'script.js']) {
    const src = path.join(ROOT, 'website', file);
    const dst = path.join(ROOT, 'docs', file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dst);
    }
  }
  console.log('Synced index.html, styles.css, script.js from website/ to docs/.');
}

console.log(`Synced ${syncedCount} articles and updated content/index.json in website/ and docs/.`);
