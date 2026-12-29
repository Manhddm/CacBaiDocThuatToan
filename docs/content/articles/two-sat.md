# 2-SAT (Thỏa Mãn Biểu Thức Logic 2-CNF)

**2-SAT** (*2-Satisfiability*) là bài toán xác định xem có tồn tại phép gán giá trị chân lý (`true` / `false`) cho $n$ biến boolean $x_0, x_1, \dots, x_{n-1}$ sao cho một biểu thức dạng hội chuẩn 2-CNF (hội của các mệnh đề tuyển gồm tối đa 2 biến/phủ định biến) nhận giá trị `true` hay không:
$$(a_1 \lor b_1) \land (a_2 \lor b_2) \land \dots \land (a_m \lor b_m) = \text{true}$$
và nếu tồn tại, **tìm ra một phép gán hợp lệ cụ thể**.

Trong khi 3-SAT là bài toán NP-đầy đủ, **2-SAT giải được trong thời gian tuyến tính $O(n + m)$** nhờ quy về **Thành Phần Liên Thông Mạnh (SCC)**!

---

## Quy đổi sang Đồ thị Kéo Theo (Implication Graph)

Nhận xét cốt lõi: Mọi mệnh đề tuyển $(a \lor b)$ đều tương đương logic với **hai phép kéo theo**:
$$(a \lor b) \iff (\neg a \implies b) \ \land\ (\neg b \implies a)$$

Ta dựng **đồ thị có hướng gồm $2n$ đỉnh**: mỗi biến $x_i$ tương ứng với đúng 2 đỉnh:
- Đỉnh `2*i`: biểu thị $x_i = \text{true}$ (tức literal $x_i$).
- Đỉnh `2*i + 1`: biểu thị $x_i = \text{false}$ (tức literal $\neg x_i$).
- Phủ định của một đỉnh $u$ bất kỳ chỉ đơn giản là **`u ^ 1`**!

Với mỗi điều kiện $(a \lor b)$, ta thêm hai cạnh có hướng:
- $\neg a \to b$
- $\neg b \to a$

### Các ràng buộc logic phổ biến quy về mệnh đề 2-CNF

| Ràng buộc mong muốn | Mệnh đề 2-CNF tương đương |
|---|---|
| Bắt buộc $x = \text{true}$ | $(x \lor x)$ |
| Bắt buộc $x = \text{false}$ | $(\neg x \lor \neg x)$ |
| $x \implies y$ | $(\neg x \lor y)$ |
| $x = y$ (cùng giá trị) | $(\neg x \lor y) \land (x \lor \neg y)$ |
| $x \ne y$ (tức $x \oplus y = 1$) | $(x \lor y) \land (\neg x \lor \neg y)$ |
| Ít nhất 1 trong hai sai: $\neg(x \land y)$ | $(\neg x \lor \neg y)$ |

---

## Giải bằng Thành phần liên thông mạnh (SCC)

Chạy thuật toán **Kosaraju** tìm các SCC của đồ thị kéo theo, gán chỉ số `comp[v]` theo **đúng thứ tự tô-pô xuôi** (nếu có cạnh từ SCC $A$ sang SCC $B$ thì `comp[A] < comp[B]`):

1. **Điều kiện vô nghiệm**: Nếu tồn tại bất kỳ biến $x_i$ nào mà cả $x_i$ và $\neg x_i$ cùng nằm trong **cùng một SCC** (`comp[2*i] == comp[2*i + 1]`), thì $x_i \implies \neg x_i$ và $\neg x_i \implies x_i$ (mâu thuẫn!) $\implies$ **KHÔNG có nghiệm**.
2. **Xây dựng nghiệm khi tồn tại**: Với mọi biến $x_i$, chọn giá trị có **chỉ số SCC lớn hơn trong thứ tự tô-pô** (tức đứng **sau** trong DAG cô đặc để tránh dẫn suy sang phủ định của nó):
   $$x_i = \big(\text{comp}[2i] > \text{comp}[2i + 1]\big)$$

> **Tại sao chọn đỉnh đứng SAU trong thứ tự tô-pô?**
> Vì nếu có đường đi $x_i \rightsquigarrow \neg x_i$ thì $\text{comp}[x_i] < \text{comp}[\neg x_i]$. Khi đó chọn $x_i = \text{false}$ ($\neg x_i = \text{true}$) đảm bảo không bao giờ xảy ra phép kéo theo sai $\text{true} \implies \text{false}$!

---

## Cài đặt

### Phiên bản C++ (Struct `TwoSAT` đầy đủ & tiện dụng)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct TwoSAT {
    int n; // Số biến (0..n-1)
    vector<vector<int>> adj, adj_rev;
    vector<bool> assignment;

    TwoSAT(int n) : n(n), adj(2 * n), adj_rev(2 * n), assignment(n, false) {}

    // Chuyển biến (idx, is_true) thành đỉnh trong đồ thị 2n đỉnh
    // 2*idx = x_idx (true), 2*idx + 1 = !x_idx (false)
    int lit(int idx, bool is_true) const {
        return 2 * idx + (is_true ? 0 : 1);
    }

    // Thêm mệnh đề (a OR b) với a = (i, fi), b = (j, fj)
    void add_or(int i, bool fi, int j, bool fj) {
        int a = lit(i, fi);
        int b = lit(j, fj);
        adj[a ^ 1].push_back(b);
        adj[b ^ 1].push_back(a);
        adj_rev[b].push_back(a ^ 1);
        adj_rev[a].push_back(b ^ 1);
    }

    // Bắt buộc biến i nhận giá trị val
    void set_value(int i, bool val) {
        add_or(i, val, i, val);
    }

    // Ràng buộc i != j (XOR = true) hoặc i == j (XOR = false)
    void add_xor(int i, int j, bool must_differ) {
        if (must_differ) {
            add_or(i, true, j, true);
            add_or(i, false, j, false);
        } else {
            add_or(i, false, j, true);
            add_or(i, true, j, false);
        }
    }

    bool solve() {
        int N = 2 * n;
        vector<bool> used(N, false);
        vector<int> order;
        order.reserve(N);

        function<void(int)> dfs1 = [&](int v) {
            used[v] = true;
            for (int u : adj[v]) {
                if (!used[u]) dfs1(u);
            }
            order.push_back(v);
        };

        for (int i = 0; i < N; i++) {
            if (!used[i]) dfs1(i);
        }

        vector<int> comp(N, -1);
        function<void(int, int)> dfs2 = [&](int v, int cl) {
            comp[v] = cl;
            for (int u : adj_rev[v]) {
                if (comp[u] == -1) dfs2(u, cl);
            }
        };

        for (int i = N - 1, cid = 0; i >= 0; i--) {
            int v = order[i];
            if (comp[v] == -1) dfs2(v, cid++);
        }

        for (int i = 0; i < n; i++) {
            if (comp[2 * i] == comp[2 * i + 1]) return false;
            assignment[i] = (comp[2 * i] > comp[2 * i + 1]);
        }
        return true;
    }
};
```

### Phiên bản Python

```python
import sys
sys.setrecursionlimit(500000)

class TwoSAT:
    def __init__(self, n: int):
        self.n = n
        self.adj = [[] for _ in range(2 * n)]
        self.rev = [[] for _ in range(2 * n)]
        self.assignment = [False] * n

    def add_or(self, i: int, fi: bool, j: int, fj: bool):
        a = 2 * i + (0 if fi else 1)
        b = 2 * j + (0 if fj else 1)
        self.adj[a ^ 1].append(b)
        self.adj[b ^ 1].append(a)
        self.rev[b].append(a ^ 1)
        self.rev[a].append(b ^ 1)

    def solve(self) -> bool:
        N = 2 * self.n
        used = [False] * N
        order = []

        def dfs1(v: int):
            used[v] = True
            for u in self.adj[v]:
                if not used[u]:
                    dfs1(u)
            order.append(v)

        for i in range(N):
            if not used[i]:
                dfs1(i)

        comp = [-1] * N

        def dfs2(v: int, cid: int):
            comp[v] = cid
            for u in self.rev[v]:
                if comp[u] == -1:
                    dfs2(u, cid)

        cid = 0
        for v in reversed(order):
            if comp[v] == -1:
                dfs2(v, cid)
                cid += 1

        for i in range(self.n):
            if comp[2 * i] == comp[2 * i + 1]:
                return False
            self.assignment[i] = comp[2 * i] > comp[2 * i + 1]
        return True
```

---

## Mẹo hay: Mã hóa ràng buộc "tối đa 1 trong $k$ biến đúng" trong $O(k)$

Nếu có $k$ biến $x_1, \dots, x_k$ và muốn tối đa $1$ biến bằng `true`, cách ngây thơ tạo $\binom{k}{2} = O(k^2)$ mệnh đề $(\neg x_i \lor \neg x_j)$. Thay vào đó, tạo $k$ biến phụ tiền tố $p_1, \dots, p_k$ ($p_i$ nghĩa là *"có ít nhất một biến trong $x_1 \dots x_i$ bằng `true`"*):
- $x_i \implies p_i$
- $p_{i-1} \implies p_i$
- $p_{i-1} \implies \neg x_i$

Chỉ tốn đúng **$3k$ mệnh đề tuyến tính**!

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$ với $n$ biến và $m$ mệnh đề.
- **Bộ nhớ**: $O(n + m)$.

---

## Bài tập luyện tập

- [CSES - Giant Pizza](https://cses.fi/problemset/task/1684)
- [Library Checker - 2-SAT](https://judge.yosupo.jp/problem/two_sat)
- [Codeforces - D. The Door Problem](https://codeforces.com/problemset/problem/776/D)
- [Codeforces - F. Radio Stations (Prefix-optimization 2-SAT)](https://codeforces.com/problemset/problem/1215/F)

---

## Tài liệu tham khảo

- [CP-Algorithms — 2-SAT](https://cp-algorithms.com/graph/2SAT.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
