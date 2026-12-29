# Số Đường Đi & Đường Đi Ngắn Nhất Độ Dài Cố Định $k$

Cho đồ thị có hướng $G$ gồm $n$ đỉnh ($n \le 100$) và số nguyên dương $k$ có thể rất lớn (ví dụ $k \le 10^{18}$). Ta xét hai bài toán kinh điển:
1. **Đếm số đường đi** có độ dài **đúng bằng $k$ cạnh** giữa mọi cặp đỉnh $(i, j)$ (cho phép đi lặp đỉnh và lặp cạnh).
2. **Tìm đường đi ngắn nhất** gồm **đúng $k$ cạnh** giữa mọi cặp đỉnh $(i, j)$ trên đồ thị có trọng số.

Cả hai bài toán đều có thể giải đẹp mắt trong **$O(n^3 \log k)$** bằng **nhân ma trận kết hợp lũy thừa nhị phân**!

---

## Bài toán 1: Đếm số đường đi độ dài đúng $k$

Gọi $A$ là **ma trận kề** kích thước $n \times n$ của đồ thị $G$ ($A[i][j]$ là số cạnh trực tiếp từ $i$ đến $j$).

Gọi $C_k[i][j]$ là số đường đi độ dài đúng $k$ từ $i$ đến $j$. Mọi đường đi độ dài $k$ đều tách duy nhất thành một đường đi độ dài $k - 1$ từ $i$ đến đỉnh trung gian $p$ và một cạnh từ $p$ đến $j$:
$$C_k[i][j] = \sum_{p=0}^{n-1} C_{k-1}[i][p] \cdot A[p][j]$$

Đây chính xác là phép **nhân ma trận thông thường**! Do đó bằng quy nạp:
$$C_k = A^k$$

Vì phép nhân ma trận có tính chất kết hợp, ta tính $A^k$ trong **$O(n^3 \log k)$** bằng **lũy thừa nhị phân**.

---

## Bài toán 2: Đường đi ngắn nhất gồm đúng $k$ cạnh

Gọi $W$ là ma trận trọng số ($W[i][j]$ là trọng số nhỏ nhất của cạnh trực tiếp $i \to j$, bằng $+\infty$ nếu không có cạnh).

Gọi $L_k[i][j]$ là độ dài đường đi ngắn nhất gồm **đúng $k$ cạnh** từ $i$ đến $j$. Với hai độ dài $a$ và $b$:
$$L_{a + b}[i][j] = \min_{0 \le p < n} \Big( L_a[i][p] + L_b[p][j] \Big)$$

Định nghĩa phép **nhân ma trận min-plus** (vành nhiệt đới — *Tropical Semiring*):
$$(X \odot Y)[i][j] = \min_{0 \le p < n} \big( X[i][p] + Y[p][j] \big)$$

Phép toán $\odot$ cũng có **tính chất kết hợp** $(X \odot Y) \odot Z = X \odot (Y \odot Z)$, với ma trận đơn vị $I_{\min}$ có $0$ trên đường chéo chính và $+\infty$ ở mọi vị trí khác!

Do đó:
$$L_k = \underbrace{W \odot W \odot \dots \odot W}_{k \text{ lần}} = W^{\odot k}$$
và có thể tính hoàn toàn bằng **lũy thừa nhị phân** trong **$O(n^3 \log k)$**!

### Mở rộng: Đường đi có độ dài KHÔNG QUÁ $k$ cạnh
- **Đếm số đường đi độ dài $\le k$**: thêm một đỉnh phụ (hoặc thêm cạnh tự khuyên trọng số $1$ ở mọi đỉnh đích) hay tính tổng cấp số nhân ma trận $I + A + \dots + A^k$ bằng chia để trị trong $O(n^3 \log k)$.
- **Đường đi ngắn nhất có tối đa $k$ cạnh**: chỉ cần đặt $W[i][i] = 0$ cho mọi đỉnh $i$ (cho phép "đứng yên" tại một đỉnh với chi phí $0$ để tiêu thụ hết các bước thừa), rồi tính $W^{\odot k}$!

---

## Cài đặt

### Phiên bản C++ (Đếm đường đi & Đường đi ngắn nhất đúng $k$ cạnh)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;
const long long INF = 4e18;

using Mat = vector<vector<long long>>;

// 1. Nhân ma trận chuẩn (mod MOD) để đếm đường đi
Mat mat_mul(const Mat& A, const Mat& B) {
    int n = (int)A.size();
    Mat C(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++) {
        for (int k = 0; k < n; k++) {
            if (A[i][k] == 0) continue;
            for (int j = 0; j < n; j++) {
                C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % MOD;
            }
        }
    }
    return C;
}

Mat count_paths_len_k(Mat A, long long k) {
    int n = (int)A.size();
    Mat res(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++) res[i][i] = 1;
    while (k > 0) {
        if (k & 1) res = mat_mul(res, A);
        A = mat_mul(A, A);
        k >>= 1;
    }
    return res;
}

// 2. Nhân ma trận Min-Plus để tìm đường đi ngắn nhất đúng k cạnh
Mat min_plus_mul(const Mat& A, const Mat& B) {
    int n = (int)A.size();
    Mat C(n, vector<long long>(n, INF));
    for (int i = 0; i < n; i++) {
        for (int k = 0; k < n; k++) {
            if (A[i][k] >= INF) continue;
            for (int j = 0; j < n; j++) {
                if (B[k][j] >= INF) continue;
                C[i][j] = min(C[i][j], A[i][k] + B[k][j]);
            }
        }
    }
    return C;
}

Mat shortest_paths_len_k(Mat W, long long k) {
    int n = (int)W.size();
    Mat res(n, vector<long long>(n, INF));
    for (int i = 0; i < n; i++) res[i][i] = 0;
    while (k > 0) {
        if (k & 1) res = min_plus_mul(res, W);
        W = min_plus_mul(W, W);
        k >>= 1;
    }
    return res;
}
```

### Phiên bản Python

```python
MOD = 10**9 + 7
INF = 10**18

def mat_mul(A, B):
    n = len(A)
    C = [[0] * n for _ in range(n)]
    for i in range(n):
        for k in range(n):
            aik = A[i][k]
            if aik == 0:
                continue
            for j in range(n):
                C[i][j] = (C[i][j] + aik * B[k][j]) % MOD
    return C

def count_paths_len_k(A, k: int):
    n = len(A)
    res = [[1 if i == j else 0 for j in range(n)] for i in range(n)]
    base = [row[:] for row in A]
    while k > 0:
        if k & 1:
            res = mat_mul(res, base)
        base = mat_mul(base, base)
        k >>= 1
    return res

def min_plus_mul(A, B):
    n = len(A)
    C = [[INF] * n for _ in range(n)]
    for i in range(n):
        for k in range(n):
            aik = A[i][k]
            if aik >= INF:
                continue
            for j in range(n):
                if B[k][j] < INF and aik + B[k][j] < C[i][j]:
                    C[i][j] = aik + B[k][j]
    return C
```

---

## Độ phức tạp

- **Thời gian**: $O(n^3 \log k)$.
- **Bộ nhớ**: $O(n^2)$.

---

## Bài tập luyện tập

- [CSES - Graph Paths I](https://cses.fi/problemset/task/1723)
- [CSES - Graph Paths II](https://cses.fi/problemset/task/1724)
- [Codeforces Gym - Matrix Exponentiation (D. Count Paths)](https://codeforces.com/gym/102644/problem/D)
- [Codeforces Gym - Matrix Exponentiation (F. Min Path)](https://codeforces.com/gym/102644/problem/F)

---

## Tài liệu tham khảo

- [CP-Algorithms — Number of paths of fixed length / Shortest paths of fixed length](https://cp-algorithms.com/graph/fixed_length_paths.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
