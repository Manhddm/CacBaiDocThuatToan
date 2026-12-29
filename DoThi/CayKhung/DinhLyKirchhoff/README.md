# Định Lý Kirchhoff (Đếm Số Cây Khung — Matrix-Tree Theorem)

Cho đồ thị vô hướng $G = (V, E)$ gồm $n$ đỉnh (có thể chứa **đa cạnh**; bỏ qua cạnh khuyên tự nối). Bài toán đặt ra là: **đếm tổng số cây khung khác nhau** của đồ thị $G$ (thường tính modulo số nguyên tố $p$ hoặc số nguyên lớn).

**Định lý Ma trận – Cây của Kirchhoff** (*Kirchhoff's Matrix-Tree Theorem*) giải quyết bài toán này trong thời gian đa thức **$O(n^3)$** bằng cách tính **định thức** của một ma trận $(n-1) \times (n-1)$!

---

## Ma trận Laplace & Phát biểu Định lý Kirchhoff

Xây dựng **ma trận Laplace** $L$ kích thước $n \times n$ của đồ thị $G$:
$$L = D - A$$
trong đó:
- $D$ là ma trận bậc đường chéo: $D_{ii} = \deg(i)$ (tổng số cạnh liên thuộc với đỉnh $i$, bỏ qua khuyên).
- $A$ là ma trận kề: $A_{ij}$ là số cạnh nối giữa đỉnh $i$ và đỉnh $j$ ($i \ne j$).

Tức là:
$$L_{ij} = \begin{cases} \deg(i) & \text{nếu } i = j \\ -A_{ij} & \text{nếu } i \ne j \end{cases}$$

### Định lý Kirchhoff (1847)

> Xóa **bất kỳ một hàng $r$ và cùng cột $r$** khỏi ma trận Laplace $L$ (ví dụ xóa hàng cuối và cột cuối) để thu được ma trận con $L^{(r)}$ kích thước $(n-1) \times (n-1)$. Khi đó, **số lượng cây khung của $G$ bằng chính xác**:
> $$\tau(G) = \det\big(L^{(r)}\big)$$

Nếu $G$ không liên thông, $\det(L^{(r)}) = 0$.

### Ví dụ nhanh: Công thức Cayley cho đồ thị đầy đủ $K_n$
Với đồ thị đầy đủ $K_n$: mọi phần tử đường chéo của $L^{(n)}$ bằng $n - 1$, mọi phần tử ngoài đường chéo bằng $-1$. Tính định thức thu được ngay công thức Cayley nổi tiếng:
$$\tau(K_n) = n^{n-2}$$

---

## Hai mở rộng cực mạnh của Định lý Kirchhoff

### 1. Tổng tích trọng số của mọi cây khung
Nếu mỗi cạnh $e = (u, v)$ có trọng số $w_e$, đặt $L_{uu} \mathrel{+}= w_e$, $L_{vv} \mathrel{+}= w_e$, và $L_{uv} \mathrel{-}= w_e$, $L_{vu} \mathrel{-}= w_e$. Khi đó:
$$\det\big(L^{(r)}\big) = \sum_{T \text{ là cây khung}} \ \prod_{e \in T} w_e$$

### 2. Đếm số cây khung có hướng (Arborescence — Định lý BEST / Tutte)
Với đồ thị **có hướng**, nếu muốn đếm số cây khung có hướng gốc tại $r$ (mọi cạnh hướng ra xa gốc $r$):
- Đặt $L_{vv} = \deg^{\text{in}}(v)$ (bậc vào của đỉnh $v$).
- Đặt $L_{uv} = -(\text{số cạnh } u \to v)$ với $u \ne v$.
- Xóa **đúng hàng $r$ và cột $r$** $\implies$ $\det(L^{(r)})$ chính là số lượng cây khung có hướng gốc tại $r$!

---

## Cài đặt tính định thức modulo $p$ ($O(n^3)$)

### Phiên bản C++ (Khử Gauss modulo số nguyên tố $p$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

long long modpow(long long a, long long e) {
    long long r = 1;
    a %= MOD;
    while (e > 0) {
        if (e & 1) r = r * a % MOD;
        a = a * a % MOD;
        e >>= 1;
    }
    return r;
}

long long determinant_mod(vector<vector<long long>> a) {
    int n = (int)a.size();
    long long det = 1;
    for (int i = 0; i < n; i++) {
        int pivot = -1;
        for (int j = i; j < n; j++) {
            if (a[j][i] != 0) {
                pivot = j;
                break;
            }
        }
        if (pivot == -1) return 0;
        if (pivot != i) {
            swap(a[i], a[pivot]);
            det = (MOD - det) % MOD;
        }
        det = det * a[i][i] % MOD;
        long long inv_piv = modpow(a[i][i], MOD - 2);
        for (int j = i + 1; j < n; j++) {
            if (a[j][i] == 0) continue;
            long long factor = a[j][i] * inv_piv % MOD;
            for (int k = i; k < n; k++) {
                a[j][k] = (a[j][k] - factor * a[i][k] % MOD + MOD) % MOD;
            }
        }
    }
    return det;
}

long long count_spanning_trees(int n, const vector<pair<int, int>>& edges) {
    if (n <= 1) return 1;
    vector<vector<long long>> L(n, vector<long long>(n, 0));
    for (auto [u, v] : edges) {
        if (u == v) continue; // Bỏ qua cạnh khuyên
        L[u][u] = (L[u][u] + 1) % MOD;
        L[v][v] = (L[v][v] + 1) % MOD;
        L[u][v] = (L[u][v] - 1 + MOD) % MOD;
        L[v][u] = (L[v][u] - 1 + MOD) % MOD;
    }
    // Xóa hàng cuối và cột cuối -> ma trận (n-1) x (n-1)
    vector<vector<long long>> sub(n - 1, vector<long long>(n - 1));
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1; j++) {
            sub[i][j] = L[i][j];
        }
    }
    return determinant_mod(sub);
}
```

> **Mẹo khi modulo $M$ KHÔNG phải số nguyên tố**: Ta vẫn tính được $\det(L^{(r)}) \bmod M$ trong $O(n^3 + n^2 \log M)$ mà **không cần nghịch đảo modulo** bằng cách thực hiện bước khử giống thuật toán Euclid giữa hàng $i$ và hàng $j$ (lặp lại trừ $\lfloor a_{ji} / a_{ii} \rfloor$ lần hàng $i$ vào hàng $j$ rồi hoán đổi hai hàng cho đến khi $a_{ji} = 0$)!

### Phiên bản Python

```python
MOD = 10**9 + 7

def determinant_mod(mat: list[list[int]], mod: int = MOD) -> int:
    n = len(mat)
    a = [[x % mod for x in row] for row in mat]
    det = 1
    for i in range(n):
        pivot = -1
        for j in range(i, n):
            if a[j][i] != 0:
                pivot = j
                break
        if pivot == -1:
            return 0
        if pivot != i:
            a[i], a[pivot] = a[pivot], a[i]
            det = (mod - det) % mod
        det = det * a[i][i] % mod
        inv_p = pow(a[i][i], mod - 2, mod)
        for j in range(i + 1, n):
            if a[j][i] == 0:
                continue
            factor = a[j][i] * inv_p % mod
            for k in range(i, n):
                a[j][k] = (a[j][k] - factor * a[i][k]) % mod
    return det

def count_spanning_trees(n: int, edges: list[tuple[int, int]]) -> int:
    if n <= 1:
        return 1
    L = [[0] * n for _ in range(n)]
    for u, v in edges:
        if u == v:
            continue
        L[u][u] += 1
        L[v][v] += 1
        L[u][v] -= 1
        L[v][u] -= 1
    sub = [row[:-1] for row in L[:-1]]
    return determinant_mod(sub)
```

---

## Độ phức tạp

- **Thời gian**: $O(n^3)$.
- **Bộ nhớ**: $O(n^2)$.

---

## Bài tập luyện tập

- [SPOJ - HIGH (Highways)](https://www.spoj.com/problems/HIGH/)
- [Library Checker - Counting Spanning Trees (Undirected)](https://judge.yosupo.jp/problem/counting_spanning_tree_undirected)
- [Library Checker - Counting Spanning Trees (Directed)](https://judge.yosupo.jp/problem/counting_spanning_tree_directed)
- [Codeforces - D. Spanning Tree with One Fixed Degree / Kirchhoff Applications](https://codeforces.com/problemset/problem/917/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Kirchhoff's theorem. Finding the number of spanning trees](https://cp-algorithms.com/graph/kirchhoff-theorem.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
