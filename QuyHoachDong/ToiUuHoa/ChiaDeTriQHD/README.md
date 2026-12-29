# Tối Ưu Chia Để Trị (Divide & Conquer DP)

**Divide & Conquer DP** là kỹ thuật tối ưu hóa quy hoạch động giúp giảm độ phức tạp của bài toán phân hoạch dãy $n$ phần tử thành $m$ đoạn liên tiếp từ **$O(m \cdot n^2)$** xuống còn **$O(m \cdot n \log n)$**!

---

## Dạng công thức áp dụng

Xét công thức truy hồi DP 2 chiều dạng:
$$dp(i, j) = \min_{0 \le k \le j} \Big( dp(i - 1, k - 1) + C(k, j) \Big)$$
trong đó:
- $dp(i, j)$ là chi phí nhỏ nhất để chia tiền tố $a[0 \dots j]$ thành đúng $i$ đoạn.
- $C(k, j)$ là chi phí của đoạn $[k, j]$ (tính được trong $O(1)$ hoặc di chuyển hai con trỏ kiểu thuật toán Mo).

Gọi $\text{opt}(i, j)$ là chỉ số $k$ tối ưu nhỏ nhất đạt được $\min$ trong công thức tính $dp(i, j)$.

### Điều kiện áp dụng (Tính đơn điệu của điểm chia tối ưu)
Kỹ thuật Divide & Conquer DP áp dụng được **khi và chỉ khi** với mỗi $i$ cố định, điểm chia tối ưu **không giảm theo $j$**:
$$\text{opt}(i, j) \le \text{opt}(i, j + 1) \quad \forall j$$

> **Điều kiện đủ dễ kiểm tra (Bất đẳng thức Tứ giác — Quadrangle Inequality)**:
> Nếu hàm chi phí $C$ thỏa mãn với mọi $a \le b \le c \le d$:
> $$C(a, c) + C(b, d) \le C(a, d) + C(b, c)$$
> (tức "tổng hai đoạn giao nhau $\le$ tổng hai đoạn lồng nhau") thì tính đơn điệu $\text{opt}(i, j) \le \text{opt}(i, j + 1)$ **chắc chắn đúng**! (Ví dụ: bình phương tổng đoạn $(S_r - S_{l-1})^2$, số cặp nghịch thế trên đoạn, số phần tử phân biệt trên đoạn, v.v.).

---

## Ý tưởng thuật toán Divide & Conquer

Tính lần lượt từng tầng $i = 1, 2, \dots, m$. Tại tầng $i$ cố định (mọi giá trị `dp_before[k]` của tầng $i - 1$ đã biết):

Ta viết hàm đệ quy `compute(l, r, optl, optr)` để tính toàn bộ `dp_cur[j]` cho $j \in [l, r]$, biết trước rằng mọi điểm chia tối ưu của đoạn này đều nằm trong `[optl, optr]`:
1. Chọn điểm giữa `mid = (l + r) / 2`.
2. Duyệt trực tiếp $k$ từ `optl` đến `min(mid, optr)` để tìm `dp_cur[mid]` và điểm chia tối ưu `opt` của nó.
3. Nhờ tính đơn điệu $\text{opt}(i, j) \le \text{opt}(i, \text{mid}) \le \text{opt}(i, j')$ với $j < \text{mid} < j'$:
   - Đệ quy nửa trái: `compute(l, mid - 1, optl, opt)`.
   - Đệ quy nửa phải: `compute(mid + 1, r, opt, optr)`.

### Chứng minh độ phức tạp $O(m \cdot n \log n)$
- Cây đệ quy của `compute(0, n - 1, 0, n - 1)` có chiều sâu đúng $\lceil \log_2 n \rceil$.
- Tại **cùng một tầng độ sâu** của cây đệ quy, các khoảng tìm kiếm `[optl, optr]` của tất cả các lời gọi con **hầu như rời nhau** (chỉ giao nhau ở các điểm biên `opt`)! Do đó tổng số lần lặp vòng `for (k = optl .. optr)` trên toàn bộ một tầng độ sâu không vượt quá $2n = O(n)$!
- Nhân với $O(\log n)$ tầng sâu và $m$ tầng DP $\implies$ tổng thời gian **$O(m \cdot n \log n)$**!

---

## Cài đặt

### Phiên bản C++ (Mẫu chuẩn + Rolling Array bộ nhớ $O(n)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

int n, m;
vector<long long> dp_before, dp_cur;

// Hàm chi phí đoạn [l, r] (0-indexed) — thay theo từng bài toán cụ thể
// Ví dụ minh họa: chi phí = (tổng đoạn [l, r])^2
vector<long long> pref;
inline long long cost(int l, int r) {
    long long s = pref[r + 1] - pref[l];
    return s * s;
}

void compute(int l, int r, int optl, int optr) {
    if (l > r) return;
    int mid = (l + r) >> 1;
    pair<long long, int> best = {INF, -1};

    for (int k = optl; k <= min(mid, optr); k++) {
        long long prev_val = (k == 0 ? 0 : dp_before[k - 1]);
        long long cand = prev_val + cost(k, mid);
        if (cand < best.first) {
            best = {cand, k};
        }
    }

    dp_cur[mid] = best.first;
    int opt = best.second;

    compute(l, mid - 1, optl, opt);
    compute(mid + 1, r, opt, optr);
}

long long solve_dnc_dp(const vector<long long>& a, int groups) {
    n = (int)a.size();
    m = groups;
    pref.assign(n + 1, 0);
    for (int i = 0; i < n; i++) pref[i + 1] = pref[i] + a[i];

    dp_before.assign(n, INF);
    dp_cur.assign(n, INF);

    // Tầng i = 1 (1 đoạn duy nhất [0..j])
    for (int j = 0; j < n; j++) dp_before[j] = cost(0, j);

    for (int i = 2; i <= m; i++) {
        compute(0, n - 1, 0, n - 1);
        dp_before = dp_cur;
    }
    return dp_before[n - 1];
}
```

### Phiên bản Python

```python
def solve_dnc_dp(a: list[int], groups: int) -> int:
    INF = 10**18
    n = len(a)
    pref = [0] * (n + 1)
    for i, x in enumerate(a):
        pref[i + 1] = pref[i] + x

    def cost(l: int, r: int) -> int:
        s = pref[r + 1] - pref[l]
        return s * s

    dp_before = [cost(0, j) for j in range(n)]
    dp_cur = [INF] * n

    def compute(l: int, r: int, optl: int, optr: int):
        if l > r:
            return
        mid = (l + r) // 2
        best_val = INF
        best_k = optl
        upper = min(mid, optr)
        for k in range(optl, upper + 1):
            prev_val = 0 if k == 0 else dp_before[k - 1]
            cand = prev_val + cost(k, mid)
            if cand < best_val:
                best_val = cand
                best_k = k
        dp_cur[mid] = best_val
        compute(l, mid - 1, optl, best_k)
        compute(mid + 1, r, best_k, optr)

    for _ in range(2, groups + 1):
        compute(0, n - 1, 0, n - 1)
        dp_before, dp_cur = dp_cur, [INF] * n

    return dp_before[n - 1]
```

---

## Mẹo hay: Kết hợp với hai con trỏ (Mo-like Cost Maintenance)

Ngay cả khi $C(l, r)$ **không có công thức $O(1)$** (ví dụ số cặp phần tử bằng nhau trong đoạn $[l, r]$), nếu ta có thể mở rộng/thu hẹp hai đầu mút $L, R$ thêm $1$ đơn vị trong $O(1)$, thì tổng quãng đường di chuyển của hai con trỏ $L, R$ xuyên suốt toàn bộ cây đệ quy Divide & Conquer DP vẫn chỉ là **$O(n \log n)$**!

---

## Độ phức tạp

- **Thời gian**: $O(m \cdot n \log n)$ (giảm từ $O(m \cdot n^2)$).
- **Bộ nhớ**: $O(n)$ với rolling array.

---

## Bài tập luyện tập

- [Codeforces - E. Ciel and Gondolas](https://codeforces.com/problemset/problem/321/E)
- [Codeforces - F. Yet Another Minimization Problem (D&C DP + 2 con trỏ)](https://codeforces.com/problemset/problem/868/F)
- [CSES - Subarray Squares](https://cses.fi/problemset/task/2086)
- [Codeforces - C. Bakery](https://codeforces.com/problemset/problem/833/B)

---

## Tài liệu tham khảo

- [CP-Algorithms — Divide and Conquer DP](https://cp-algorithms.com/dynamic_programming/divide-and-conquer-dp.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
