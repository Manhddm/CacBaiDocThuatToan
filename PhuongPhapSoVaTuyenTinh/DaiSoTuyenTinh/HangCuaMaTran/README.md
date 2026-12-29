# Tìm Hạng Của Ma Trận (Rank of a Matrix) & Cơ Sở Tuyến Tính XOR

**Hạng của ma trận (Rank)** $A$ kích thước $n \times m$ là số lượng lớn nhất các **hàng độc lập tuyến tính** (cũng bằng đúng số lượng lớn nhất các **cột độc lập tuyến tính**) của $A$.

Các phép biến đổi sơ cấp theo hàng trong **khử Gauss** không bao giờ làm thay đổi không gian hàng của ma trận — do đó sau khi đưa ma trận về dạng bậc thang (row echelon form), **hạng của ma trận chính là số lượng hàng khác không (tức số phần tử trụ tìm được)**!

---

## 1. Thuật toán tìm hạng ma trận $n \times m$ bằng khử Gauss — $O(\min(n, m) \cdot n m)$

1. Khởi tạo `rank = 0` và mảng `row_selected[0..n-1] = false`.
2. Duyệt từng cột `i = 0 .. m - 1`:
   - Tìm một hàng `j` chưa được chọn (`!row_selected[j]`) sao cho `|A[j][i]| > EPS` (nên chọn hàng có `|A[j][i]|` lớn nhất để ổn định số học).
   - Nếu tìm thấy:
     - Tăng `rank++` và đánh dấu `row_selected[j] = true`.
     - Chuẩn hóa hàng `j` bằng cách chia mọi phần tử từ cột `i + 1` trở đi cho `A[j][i]`.
     - Khử cột `i` ở tất cả các hàng khác $k \ne j$ mà `|A[k][i]| > EPS`:
       $$A[k][p] \mathrel{-}= A[j][p] \cdot A[k][i] \quad \forall p > i$$
3. Trả về `rank`.

---

## 2. Trường hợp cực hay gặp trong thi đấu: Cơ Sở Tuyến Tính XOR (XOR Linear Basis)

Khi làm việc trên trường nhị phân $\mathbb{F}_2$ (phép cộng là **XOR**), tập $n$ số nguyên không âm $a_1, \dots, a_n$ ($a_i < 2^B$, với $B = 60$) có thể xem như một ma trận $n \times B$ trên $\mathbb{F}_2$.

**Cơ sở tuyến tính XOR (XOR Basis)** duy trì một mảng `basis[0..B-1]` (kích thước chỉ $60$ phần tử!) trong đó `basis[b]` là vector có **bit `1` cao nhất đúng tại vị trí $b$** (hoặc `0` nếu chưa có).

### Chèn một số `x` vào cơ sở trong $O(B)$:
Duyệt $b$ từ $B - 1$ về $0$:
- Nếu bit thứ $b$ của `x` bằng `0`, bỏ qua.
- Nếu `basis[b] == 0`: đặt `basis[b] = x`, tăng `rank++` và kết thúc!
- Ngược lại: khử bit $b$ bằng `x ^= basis[b]`.

### 4 bài toán giải ngay trong $O(B)$ với XOR Basis
1. **Hạng của tập số** (số lượng vector độc lập tuyến tính): bằng `rank`. Số giá trị XOR phân biệt tạo được từ mọi tập con là **$2^{\text{rank}}$**!
2. **Kiểm tra số $y$ có biểu diễn được bằng XOR một tập con không**: khử $y$ qua `basis[]`; biểu diễn được $\iff$ sau khi khử thu về `0`.
3. **Tìm XOR lớn nhất của một tập con**: khởi tạo `ans = 0`, duyệt $b$ từ $B - 1$ về $0$, gán `ans = max(ans, ans ^ basis[b])`!
4. **Tìm số XOR lớn thứ $k$** trong $2^{\text{rank}}$ giá trị phân biệt: chuẩn hóa cơ sở thành dạng bậc thang rút gọn rồi đọc theo biểu diễn nhị phân của $k$!

---

## Cài đặt

### Phiên bản C++ (Hạng ma trận số thực $O(n m \min(n, m))$ & XOR Linear Basis)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Tìm hạng ma trận số thực n x m — O(n * m * min(n, m))
int matrix_rank(vector<vector<double>> a) {
    const double EPS = 1e-9;
    int n = (int)a.size();
    if (n == 0) return 0;
    int m = (int)a[0].size();

    int rank = 0;
    vector<bool> row_selected(n, false);

    for (int col = 0; col < m; col++) {
        int sel = -1;
        for (int i = 0; i < n; i++) {
            if (!row_selected[i] && fabs(a[i][col]) > EPS) {
                if (sel == -1 || fabs(a[i][col]) > fabs(a[sel][col])) {
                    sel = i;
                }
            }
        }
        if (sel == -1) continue;

        rank++;
        row_selected[sel] = true;
        for (int p = col + 1; p < m; p++) {
            a[sel][p] /= a[sel][col];
        }
        for (int i = 0; i < n; i++) {
            if (i != sel && fabs(a[i][col]) > EPS) {
                for (int p = col + 1; p < m; p++) {
                    a[i][p] -= a[sel][p] * a[i][col];
                }
            }
        }
    }
    return rank;
}

// 2. Cơ sở tuyến tính XOR (60-bit) — O(60) mỗi thao tác
struct XorBasis {
    static constexpr int BITS = 60;
    long long basis[BITS] = {};
    int rank = 0;

    // Trả về true nếu x độc lập tuyến tính với cơ sở hiện tại
    bool insert(long long x) {
        for (int b = BITS - 1; b >= 0; b--) {
            if (!((x >> b) & 1LL)) continue;
            if (!basis[b]) {
                basis[b] = x;
                rank++;
                return true;
            }
            x ^= basis[b];
        }
        return false;
    }

    bool can_represent(long long x) const {
        for (int b = BITS - 1; b >= 0; b--) {
            if ((x >> b) & 1LL) x ^= basis[b];
        }
        return x == 0;
    }

    long long max_xor(long long x = 0) const {
        for (int b = BITS - 1; b >= 0; b--) {
            x = max(x, x ^ basis[b]);
        }
        return x;
    }
};
```

### Phiên bản Python

```python
def matrix_rank_mod(mat: list[list[int]], mod: int = 10**9 + 7) -> int:
    if not mat:
        return 0
    n, m = len(mat), len(mat[0])
    a = [[x % mod for x in row] for row in mat]
    rank = 0
    for col in range(m):
        if rank >= n:
            break
        sel = -1
        for i in range(rank, n):
            if a[i][col] != 0:
                sel = i
                break
        if sel == -1:
            continue
        a[rank], a[sel] = a[sel], a[rank]
        inv_p = pow(a[rank][col], mod - 2, mod)
        for i in range(rank + 1, n):
            if a[i][col] != 0:
                factor = a[i][col] * inv_p % mod
                for j in range(col, m):
                    a[i][j] = (a[i][j] - factor * a[rank][j]) % mod
        rank += 1
    return rank

class XorBasis:
    def __init__(self, bits: int = 60):
        self.bits = bits
        self.basis = [0] * bits
        self.rank = 0

    def insert(self, x: int) -> bool:
        for b in range(self.bits - 1, -1, -1):
            if not ((x >> b) & 1):
                continue
            if self.basis[b] == 0:
                self.basis[b] = x
                self.rank += 1
                return True
            x ^= self.basis[b]
        return False

    def max_xor(self, x: int = 0) -> int:
        for b in range(self.bits - 1, -1, -1):
            if (x ^ self.basis[b]) > x:
                x ^= self.basis[b]
        return x
```

---

## Độ phức tạp

- **Hạng ma trận tổng quát $n \times m$**: $O(n \cdot m \cdot \min(n, m))$.
- **XOR Linear Basis ($n$ số $B$-bit)**: **$O(n \cdot B)$** (nhanh gần như tuyến tính!).

---

## Bài tập luyện tập

- [Library Checker - Rank of Matrix](https://judge.yosupo.jp/problem/matrix_rank)
- [Codeforces - F. Mahmoud and Ehab and yet another xor task (XOR Basis)](https://codeforces.com/problemset/problem/959/F)
- [Codeforces - G. Zero XOR Subset-less](https://codeforces.com/problemset/problem/1101/G)
- [SPOJ - XMAX (XOR Maximization)](https://www.spoj.com/problems/XMAX/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding the rank of a matrix](https://cp-algorithms.com/linear_algebra/rank-matrix.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
