# Kỹ Thuật Bao Lồi & Cây Li Chao (Convex Hull Trick & Li Chao Tree)

Trong rất nhiều bài toán Quy hoạch động 1 chiều, ta gặp công thức truy hồi dạng tuyến tính:
$$dp[i] = \min_{j < i} \Big( \underbrace{b[j]}_{\text{hệ số góc } m_j} \cdot \underbrace{a[i]}_{x} + \underbrace{dp[j]}_{\text{tung độ gốc } c_j} \Big) + \text{const}[i]$$

Nếu tính trực tiếp, ta mất $O(n^2)$. Coi mỗi trạng thái $j$ trước đó là một **đường thẳng** $y = m_j x + c_j$, bài toán chuyển thành hai thao tác trên tập đường thẳng:
1. **Thêm đường thẳng** $y = m x + c$ vào tập.
2. **Truy vấn giá trị nhỏ nhất (hoặc lớn nhất)** tại hoành độ $x$: $\min_j (m_j x + c_j)$.

**Convex Hull Trick (CHT)** và **Cây Li Chao (Li Chao Tree)** giải quyết hai thao tác này trong **$O(1)$** (khi đơn điệu) hoặc **$O(\log n)$ / $O(\log X)$** (tổng quát), giảm toàn bộ bài toán DP từ $O(n^2)$ xuống **$O(n)$** hoặc **$O(n \log n)$**!

---

## 1. Convex Hull Trick (CHT) khi hệ số góc đơn điệu

Giả sử ta tìm **giá trị nhỏ nhất** $\min(m_j x + c_j)$ và các đường thẳng được thêm vào theo thứ tự **hệ số góc $m_j$ giảm dần** ($m_1 > m_2 > \dots > m_k$).

Đồ thị của hàm $f(x) = \min_j (m_j x + c_j)$ là **bao dưới lồi (lower envelope)** của tập các đường thẳng — gồm một dãy các đoạn thẳng nối tiếp nhau với hệ số góc giảm dần.

### Điều kiện loại bỏ đường thẳng thừa
Xét 3 đường thẳng liên tiếp $L_1, L_2, L_3$ có $m_1 > m_2 > m_3$. Gọi $x(L_a, L_b) = \frac{c_b - c_a}{m_a - m_b}$ là hoành độ giao điểm của $L_a$ và $L_b$.
Đường thẳng ở giữa $L_2$ trở nên **hoàn toàn vô dụng** (không bao giờ đạt min tại bất kỳ $x$ nào) **khi và chỉ khi**:
$$x(L_1, L_3) \le x(L_1, L_2)$$

Dùng nhân chéo (với `__int128` trong C++ để tránh tràn số và tránh sai số dấu phẩy động!):
$$(c_3 - c_1)(m_1 - m_2) \le (c_2 - c_1)(m_1 - m_3)$$

Ta duy trì một `deque` các đường thẳng tạo nên bao dưới:
- **Khi thêm đường thẳng mới**: chừng nào `deque.size() >= 2` và đường cuối bị che khuất bởi đường mới và đường áp chót, loại bỏ đường cuối (`pop_back`).
- **Khi truy vấn tại $x$**:
  - Nếu các hoành độ truy vấn **$x$ cũng tăng dần**: chỉ cần đẩy con trỏ đầu (`pop_front`) chừng nào đường thứ hai tốt hơn đường đầu tại $x$ $\implies$ **$O(1)$ khấu hao cho mỗi thao tác (tổng $O(n)$)**!
  - Nếu $x$ **bất kỳ**: tìm kiếm nhị phân trên `deque` trong **$O(\log n)$**.

---

## 2. Cây Li Chao (Li Chao Tree) — Hệ số góc & Truy vấn BẤT KỲ!

Khi **hệ số góc $m$ KHÔNG đơn điệu**, thay vì cài đặt `std::multiset` đường thẳng (Line Container) phức tạp, **Cây Li Chao** (một dạng Segment Tree trên miền tọa độ $x \in [L, R]$) giải quyết cực kỳ gọn nhẹ trong **$O(\log X)$** (hoặc $O(\log n)$ sau khi nén tọa độ các điểm truy vấn $x$)!

### Ý tưởng tuyệt đẹp của Cây Li Chao
Mỗi nút của Segment Tree quản lý đoạn $[l, r]$ (với trung điểm $mid = \lfloor(l + r)/2\rfloor$) lưu **đúng 1 đường thẳng** `best` hiện đang tốt nhất tại $mid$.

Khi chèn một đường thẳng mới `nw` vào nút quản lý $[l, r]$:
1. So sánh giá trị của `nw` và `best` tại điểm giữa $mid$. Nếu `nw` tốt hơn `best` tại $mid$, **hoán đổi** `nw` và `best`.
2. Lúc này đường thẳng thua cuộc `nw` **chỉ có thể đánh bại `best` trên TỐI ĐA MỘT nửa đoạn** (vì hai đường thẳng cắt nhau nhiều nhất tại 1 điểm!):
   - Nếu `nw(l) < best(l)`: giao điểm nằm bên nửa trái $\implies$ đệ quy chèn `nw` xuống con trái $[l, mid]$.
   - Ngược lại nếu `nw(r) < best(r)`: giao điểm nằm bên nửa phải $\implies$ đệ quy chèn `nw` xuống con phải $[mid + 1, r]$.
   - Ngược lại: `nw` thua trên cả đoạn, dừng ngay!
3. **Truy vấn min tại $x$**: đi từ gốc xuống lá chứa $x$, lấy $\min$ giá trị tại $x$ của tất cả các đường thẳng gặp trên đường đi ($O(\log X)$)!

---

## Cài đặt

### Phiên bản C++ (Cả CHT $O(n)$ đơn điệu & Li Chao Tree tổng quát)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Line {
    long long m, c;
    long long eval(long long x) const { return m * x + c; }
};

// 1. Monotonic Convex Hull Trick:
//    Tìm MIN, hệ số góc m GIẢM DẦN, truy vấn x TĂNG DẦN -> O(1) khấu hao!
struct MonotonicCHT {
    deque<Line> dq;

    // Kiểm tra L2 có bị che khuất giữa L1 và L3 không (m1 > m2 > m3)
    static bool bad(const Line& l1, const Line& l2, const Line& l3) {
        return (__int128)(l3.c - l1.c) * (l1.m - l2.m) <=
               (__int128)(l2.c - l1.c) * (l1.m - l3.m);
    }

    void add_line(long long m, long long c) {
        Line nw{m, c};
        if (!dq.empty() && dq.back().m == m) {
            if (c >= dq.back().c) return;
            dq.pop_back();
        }
        while (dq.size() >= 2 && bad(dq[dq.size() - 2], dq.back(), nw)) {
            dq.pop_back();
        }
        dq.push_back(nw);
    }

    long long query(long long x) {
        while (dq.size() >= 2 && dq[1].eval(x) <= dq[0].eval(x)) {
            dq.pop_front();
        }
        return dq[0].eval(x);
    }
};

// 2. Li Chao Tree (tìm MIN trên tập hoành độ nén xs[], thứ tự m và x BẤT KỲ)
struct LiChaoTree {
    static constexpr long long INF = 4e18;
    int n;
    vector<long long> xs;
    vector<Line> tree;

    LiChaoTree(vector<long long> coords) : xs(std::move(coords)) {
        sort(xs.begin(), xs.end());
        xs.erase(unique(xs.begin(), xs.end()), xs.end());
        n = (int)xs.size();
        tree.assign(4 * max(1, n), {0, INF});
    }

    void add_line(Line nw, int v, int l, int r) {
        int mid = (l + r) >> 1;
        bool left_better = nw.eval(xs[l]) < tree[v].eval(xs[l]);
        bool mid_better = nw.eval(xs[mid]) < tree[v].eval(xs[mid]);
        if (mid_better) swap(tree[v], nw);
        if (l == r) return;
        if (left_better != mid_better) {
            add_line(nw, v << 1, l, mid);
        } else {
            add_line(nw, v << 1 | 1, mid + 1, r);
        }
    }

    void add_line(long long m, long long c) {
        if (n > 0) add_line({m, c}, 1, 0, n - 1);
    }

    long long query(int idx, int v, int l, int r) const {
        long long res = tree[v].eval(xs[idx]);
        if (l == r) return res;
        int mid = (l + r) >> 1;
        if (idx <= mid) return min(res, query(idx, v << 1, l, mid));
        return min(res, query(idx, v << 1 | 1, mid + 1, r));
    }

    long long query(long long x) const {
        int idx = (int)(lower_bound(xs.begin(), xs.end(), x) - xs.begin());
        return query(idx, 1, 0, n - 1);
    }
};
```

### Phiên bản Python (Monotonic CHT + Li Chao Tree)

```python
from collections import deque

class MonotonicCHT:
    """Tìm min(m*x + c) khi m giảm dần và x tăng dần trong O(1) khấu hao."""
    def __init__(self):
        self.dq = deque()

    @staticmethod
    def _bad(l1, l2, l3) -> bool:
        m1, c1 = l1
        m2, c2 = l2
        m3, c3 = l3
        return (c3 - c1) * (m1 - m2) <= (c2 - c1) * (m1 - m3)

    def add_line(self, m: int, c: int):
        if self.dq and self.dq[-1][0] == m:
            if c >= self.dq[-1][1]:
                return
            self.dq.pop()
        nw = (m, c)
        while len(self.dq) >= 2 and self._bad(self.dq[-2], self.dq[-1], nw):
            self.dq.pop()
        self.dq.append(nw)

    def query(self, x: int) -> int:
        while len(self.dq) >= 2:
            m0, c0 = self.dq[0]
            m1, c1 = self.dq[1]
            if m1 * x + c1 <= m0 * x + c0:
                self.dq.popleft()
            else:
                break
        m0, c0 = self.dq[0]
        return m0 * x + c0
```

---

## So sánh các kỹ thuật CHT

| Kỹ thuật | Thêm đường thẳng | Truy vấn | Yêu cầu thứ tự |
|---|---|---|---|
| Monotonic CHT (`deque`) | $O(1)$ khấu hao | $O(1)$ khấu hao | $m$ đơn điệu, $x$ đơn điệu |
| CHT + Binary Search | $O(1)$ khấu hao | $O(\log n)$ | $m$ đơn điệu, $x$ bất kỳ |
| **Li Chao Tree** | **$O(\log X)$** | **$O(\log X)$** | **$m$ bất kỳ, $x$ bất kỳ** (+ hỗ trợ đoạn thẳng!) |

---

## Bài tập luyện tập

- [CSES - Monster Game I (Monotonic CHT)](https://cses.fi/problemset/task/2084)
- [CSES - Monster Game II (Li Chao Tree)](https://cses.fi/problemset/task/2085)
- [Codeforces - C. Kalila and Dimna in the Logging Industry](https://codeforces.com/problemset/problem/319/C)
- [AtCoder - DP Contest Z: Frog 3](https://atcoder.jp/contests/dp/tasks/dp_z)
- [Library Checker - Line Add Get Min](https://judge.yosupo.jp/problem/line_add_get_min)

---

## Tài liệu tham khảo

- [CP-Algorithms — Convex hull trick and Li Chao tree](https://cp-algorithms.com/geometry/convex_hull_trick.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
