# Khử Gauss Giải Hệ Phương Trình Tuyến Tính (Gaussian Elimination)

Cho hệ gồm $n$ phương trình tuyến tính với $m$ ẩn $x_0, x_1, \dots, x_{m-1}$:
$$\begin{cases}
a_{0,0} x_0 + a_{0,1} x_1 + \dots + a_{0,m-1} x_{m-1} = b_0 \\
a_{1,0} x_0 + a_{1,1} x_1 + \dots + a_{1,m-1} x_{m-1} = b_1 \\
\vdots \\
a_{n-1,0} x_0 + a_{n-1,1} x_1 + \dots + a_{n-1,m-1} x_{m-1} = b_{n-1}
\end{cases}$$

**Phương pháp khử Gauss–Jordan** xác định chính xác xem hệ:
- **Vô nghiệm** (trả về `0`),
- Có **nghiệm duy nhất** (trả về `1`), hay
- Có **vô số nghiệm** (trả về `INF`), đồng thời tìm ra một nghiệm cụ thể — trong thời gian **$O(\min(n, m) \cdot n m)$** (với $n = m$ là **$O(n^3)$**)!

---

## Ý tưởng thuật toán Gauss–Jordan & Chọn phần tử trụ (Partial Pivoting)

Viết hệ dưới dạng ma trận mở rộng $A$ kích thước $n \times (m + 1)$ (cột cuối cùng chứa vế phải $b$).

Duyệt từng cột ẩn `col = 0 .. m - 1` cùng chỉ số hàng hiện tại `row = 0`:
1. **Chọn phần tử trụ (Partial Pivoting)**: Trong các hàng từ `row` đến $n - 1$, tìm hàng `sel` có **`|A[sel][col]|` lớn nhất**!
   - Tại sao chọn giá trị tuyệt đối lớn nhất thay vì phần tử khác $0$ đầu tiên? Để **giảm thiểu tối đa sai số làm tròn dấu phẩy động** khi chia!
   - Nếu `|A[sel][col]| < EPS`: cột `col` là **ẩn tự do** (không có phần tử trụ), bỏ qua cột này và giữ nguyên `row`.
2. Hoán đổi hàng `sel` với hàng `row`, lưu `where[col] = row`.
3. **Khử toàn bộ các hàng khác** $i \ne \text{row}$ (cả trên lẫn dưới hàng `row` — đây là bước Gauss–Jordan giúp không cần thế ngược phức tạp!):
   $$c = \frac{A[i][\text{col}]}{A[\text{row}][\text{col}]}, \qquad A[i][j] \mathrel{-}= A[\text{row}][j] \cdot c \quad \forall j \ge \text{col}$$
4. Tăng `row++`.

### Kết luận nghiệm
- Với mỗi ẩn `col`: nếu `where[col] != -1`, đặt $x_{\text{col}} = A[\text{where}[\text{col}]][m] / A[\text{where}[\text{col}]][\text{col}]$; ngược lại gán ẩn tự do $x_{\text{col}} = 0$.
- **Kiểm tra mâu thuẫn**: Thay vector nghiệm $x$ ngược lại vào cả $n$ phương trình gốc. Nếu bất kỳ phương trình nào có $\left|\sum_j A[i][j] x_j - A[i][m]\right| > \text{EPS} \implies$ **hệ vô nghiệm** (`0`).
- Nếu không mâu thuẫn: nếu tồn tại ít nhất một ẩn tự do (`where[col] == -1`) $\implies$ **vô số nghiệm** (`INF`); ngược lại $\implies$ **nghiệm duy nhất** (`1`)!

---

## Hệ phương trình tuyến tính trên $\mathbb{F}_2$ (XOR System) — Tăng tốc $64\times$ bằng `bitset`!

Trong lập trình thi đấu rất hay gặp hệ phương trình **modulo $2$ (phép XOR)** (ví dụ bài toán bật tắt công tắc đèn):
- Mỗi hàng là một `std::bitset<MAXM + 1>`.
- Bước khử hàng $i$ bằng hàng `row` chỉ còn đúng **1 dòng code** `a[i] ^= a[row];`!
- Độ phức tạp giảm $64\times$ từ $O(n^3)$ xuống **$O(n^3 / 64)$** — giải ngon lành với $n, m \le 2000$!

---

## Cài đặt

### Phiên bản C++ (Gauss–Jordan trên số thực & Gauss XOR bằng `bitset`)

```cpp
#include <bits/stdc++.h>
using namespace std;

const double EPS = 1e-9;
const int INF_SOL = 2; // 0: vô nghiệm, 1: duy nhất, 2: vô số nghiệm

// 1. Khử Gauss-Jordan trên miền số thực (ma trận mở rộng n x (m + 1))
int gauss_real(vector<vector<double>> a, vector<double>& ans) {
    int n = (int)a.size();
    int m = (int)a[0].size() - 1;
    vector<int> where(m, -1);

    for (int col = 0, row = 0; col < m && row < n; col++) {
        int sel = row;
        for (int i = row; i < n; i++) {
            if (fabs(a[i][col]) > fabs(a[sel][col])) sel = i;
        }
        if (fabs(a[sel][col]) < EPS) continue;

        swap(a[sel], a[row]);
        where[col] = row;

        for (int i = 0; i < n; i++) {
            if (i != row) {
                double c = a[i][col] / a[row][col];
                for (int j = col; j <= m; j++) {
                    a[i][j] -= a[row][j] * c;
                }
            }
        }
        row++;
    }

    ans.assign(m, 0.0);
    for (int i = 0; i < m; i++) {
        if (where[i] != -1) ans[i] = a[where[i]][m] / a[where[i]][i];
    }

    // Kiểm tra lại xem có phương trình mâu thuẫn không
    for (int i = 0; i < n; i++) {
        double sum = 0;
        for (int j = 0; j < m; j++) sum += ans[j] * a[i][j];
        if (fabs(sum - a[i][m]) > EPS) return 0;
    }

    for (int i = 0; i < m; i++) {
        if (where[i] == -1) return INF_SOL;
    }
    return 1;
}

// 2. Khử Gauss modulo 2 (XOR) tối ưu bằng bitset — O(n * m * min(n, m) / 64)
template <int MAXM>
int gauss_mod2(vector<bitset<MAXM>> a, int n, int m, bitset<MAXM>& ans) {
    vector<int> where(m, -1);
    for (int col = 0, row = 0; col < m && row < n; col++) {
        for (int i = row; i < n; i++) {
            if (a[i][col]) {
                swap(a[i], a[row]);
                break;
            }
        }
        if (!a[row][col]) continue;
        where[col] = row;

        for (int i = 0; i < n; i++) {
            if (i != row && a[i][col]) {
                a[i] ^= a[row];
            }
        }
        row++;
    }

    ans.reset();
    for (int i = 0; i < m; i++) {
        if (where[i] != -1) ans[i] = a[where[i]][m];
    }
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = 0; j < m; j++) sum ^= (ans[j] & a[i][j]);
        if (sum != a[i][m]) return 0;
    }
    for (int i = 0; i < m; i++) {
        if (where[i] == -1) return INF_SOL;
    }
    return 1;
}
```

### Phiên bản Python (Khử Gauss modulo số nguyên tố $p$)

```python
def gauss_mod(mat: list[list[int]], mod: int = 10**9 + 7):
    """
    Giải hệ phương trình tuyến tính modulo nguyên tố p.
    mat: ma trận mở rộng n x (m + 1).
    Trả về (status, solution) với status: 0 (vô nghiệm), 1 (duy nhất), 2 (vô số).
    """
    n = len(mat)
    m = len(mat[0]) - 1
    a = [[x % mod for x in row] for row in mat]
    where = [-1] * m

    row = 0
    for col in range(m):
        if row >= n:
            break
        sel = -1
        for i in range(row, n):
            if a[i][col] != 0:
                sel = i
                break
        if sel == -1:
            continue
        a[sel], a[row] = a[row], a[sel]
        where[col] = row
        inv_piv = pow(a[row][col], mod - 2, mod)
        for i in range(n):
            if i != row and a[i][col] != 0:
                factor = a[i][col] * inv_piv % mod
                for j in range(col, m + 1):
                    a[i][j] = (a[i][j] - factor * a[row][j]) % mod
        row += 1

    ans = [0] * m
    for col in range(m):
        if where[col] != -1:
            r = where[col]
            ans[col] = a[r][m] * pow(a[r][col], mod - 2, mod) % mod

    for i in range(n):
        lhs = sum(a[i][j] * ans[j] for j in range(m)) % mod
        if lhs != a[i][m]:
            return 0, []

    if -1 in where:
        return 2, ans
    return 1, ans
```

---

## Bài tập luyện tập

- [Library Checker - System of Linear Equations (mod 998244353)](https://judge.yosupo.jp/problem/system_of_linear_equations)
- [Library Checker - System of Linear Equations (mod 2)](https://judge.yosupo.jp/problem/system_of_linear_equations_mod_2)
- [Codeforces - D. Broken Robot (Hệ 3 đường chéo $O(n)$)](https://codeforces.com/problemset/problem/24/D)
- [SPOJ - XMAX (XOR Basis / Gauss mod 2)](https://www.spoj.com/problems/XMAX/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Gauss method for solving system of linear equations](https://cp-algorithms.com/linear_algebra/linear-system-gaussian.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
