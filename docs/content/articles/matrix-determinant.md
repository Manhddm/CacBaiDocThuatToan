# Tính Định Thức Ma Trận (Gauss & Modulo Hợp Số)

Cho ma trận vuông $A$ kích thước $n \times n$. Định nghĩa định thức theo công thức Leibniz tổng qua tất cả $n!$ hoán vị tốn $O(n \cdot n!)$, nhưng nhờ các phép biến đổi sơ cấp theo hàng của **khử Gauss**, ta đưa $A$ về **ma trận tam giác trên** và tính $\det(A)$ chỉ trong **$O(n^3)$**!

---

## Các tính chất biến đổi hàng của định thức

1. **Hoán đổi hai hàng** $R_i \leftrightarrow R_j$: định thức **đổi dấu** ($\det \leftarrow -\det$).
2. **Cộng một bội của hàng này vào hàng khác** ($R_j \leftarrow R_j + c \cdot R_i$, $j \ne i$): định thức **KHÔNG ĐỔI**!
3. **Nhân một hàng với hằng số $c$**: định thức nhân thêm $c$.
4. **Ma trận tam giác trên** (mọi phần tử dưới đường chéo chính bằng $0$): định thức bằng **tích các phần tử trên đường chéo chính**:
   $$\det(A) = \prod_{i = 0}^{n - 1} A[i][i]$$

---

## 1. Tính định thức trên số thực — $O(n^3)$

Duyệt cột $i = 0 \dots n - 1$:
1. Tìm hàng `k` ($i \le k < n$) có `|A[k][i]|` **lớn nhất** (Partial Pivoting).
2. Nếu `|A[k][i]| < EPS`: ma trận suy biến $\implies \det(A) = 0$.
3. Nếu `k != i`: hoán đổi hàng $i$ và hàng $k$, đổi dấu `det = -det`.
4. Nhân `det *= A[i][i]`.
5. Khử toàn bộ các hàng $j > i$ bên dưới để biến $A[j][i] = 0$.

---

## 2. Tính định thức modulo hợp số bất kỳ $M$ (Không cần nghịch đảo!) — $O(n^3 + n^2 \log M)$

Khi đề bài yêu cầu tính $\det(A) \bmod M$ với **$M$ là hợp số** (ví dụ $M = 10^9$ hoặc $M$ bất kỳ không nguyên tố), phép chia nghịch đảo $A[i][i]^{-1} \bmod M$ **có thể không tồn tại**!

### Thủ thuật khử Euclid giữa hai hàng (Euclidean Row Reduction)
Thay vì chia cho $A[i][i]$, với mỗi hàng $j > i$ có $A[j][i] \ne 0$, ta **chạy trực tiếp thuật toán Euclid giữa $A[i][i]$ và $A[j][i]$**:
- Chừng nào $A[j][i] \ne 0$:
  - Tính thương nguyên $q = \lfloor A[i][i] / A[j][i] \rfloor$ (nếu $A[j][i]$ lớn hơn thì đổi chỗ ngay hai hàng).
  - Trừ $q$ lần hàng $j$ vào hàng $i$: $R_i \leftarrow R_i - q \cdot R_j \pmod M$ (không đổi định thức!).
  - **Hoán đổi hàng $i$ và hàng $j$** và đổi dấu `det = -det`!
- Sau tối đa $O(\log M)$ bước trên mỗi hàng $j$, ta chắc chắn đưa $A[j][i]$ về đúng $0$ mà **không dùng bất kỳ phép chia modulo nào**!
- Hơn nữa, vì mỗi bước giảm ít nhất một nửa, tổng số phép trừ hàng trên cả cột $i$ được đánh giá chỉ là $O(n + \log M)$ $\implies$ toàn thuật toán chỉ tốn **$O(n^3 + n^2 \log M)$**!

---

## Cài đặt

### Phiên bản C++ (Số thực & Modulo hợp số bất kỳ $M$)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Tính định thức ma trận số thực n x n — O(n^3)
double determinant_real(vector<vector<double>> a) {
    const double EPS = 1e-9;
    int n = (int)a.size();
    double det = 1.0;

    for (int i = 0; i < n; i++) {
        int k = i;
        for (int j = i + 1; j < n; j++) {
            if (fabs(a[j][i]) > fabs(a[k][i])) k = j;
        }
        if (fabs(a[k][i]) < EPS) return 0.0;
        if (k != i) {
            swap(a[i], a[k]);
            det = -det;
        }
        det *= a[i][i];
        for (int j = i + 1; j < n; j++) {
            a[i][j] /= a[i][i];
        }
        for (int j = i + 1; j < n; j++) {
            if (fabs(a[j][i]) > EPS) {
                for (int col = i + 1; col < n; col++) {
                    a[j][col] -= a[i][col] * a[j][i];
                }
            }
        }
    }
    return det;
}

// 2. Tính định thức modulo M BẤT KỲ (kể cả hợp số!) — O(n^3 + n^2 log M)
long long determinant_arbitrary_mod(vector<vector<long long>> a, long long M) {
    int n = (int)a.size();
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            a[i][j] = (a[i][j] % M + M) % M;

    long long det = 1 % M;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            while (a[j][i] != 0) {
                if (a[i][i] == 0) {
                    swap(a[i], a[j]);
                    det = (M - det) % M;
                    break;
                }
                long long q = a[i][i] / a[j][i];
                if (q != 0) {
                    for (int k = i; k < n; k++) {
                        a[i][k] = (a[i][k] - q * a[j][k] % M + M) % M;
                    }
                }
                swap(a[i], a[j]);
                det = (M - det) % M;
            }
        }
        det = det * a[i][i] % M;
        if (det == 0) return 0;
    }
    return det;
}
```

### Phiên bản Python (Modulo hợp số bất kỳ $M$)

```python
def determinant_arbitrary_mod(mat: list[list[int]], M: int) -> int:
    n = len(mat)
    a = [[x % M for x in row] for row in mat]
    det = 1 % M

    for i in range(n):
        for j in range(i + 1, n):
            while a[j][i] != 0:
                if a[i][i] == 0:
                    a[i], a[j] = a[j], a[i]
                    det = (M - det) % M
                    break
                q = a[i][i] // a[j][i]
                if q:
                    for k in range(i, n):
                        a[i][k] = (a[i][k] - q * a[j][k]) % M
                a[i], a[j] = a[j], a[i]
                det = (M - det) % M
        det = det * a[i][i] % M
        if det == 0:
            return 0
    return det
```

---

## Bài tập luyện tập

- [Library Checker - Matrix Determinant](https://judge.yosupo.jp/problem/matrix_det)
- [Library Checker - Matrix Determinant (Arbitrary Mod)](https://judge.yosupo.jp/problem/matrix_det_arbitrary_mod)
- [SPOJ - HIGH (Định lý Kirchhoff + Định thức)](https://www.spoj.com/problems/HIGH/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Calculating the determinant of a matrix by Gauss](https://cp-algorithms.com/linear_algebra/determinant-gauss.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
