# LCA — Binary Lifting (Nhảy Nhị Phân)

Cho một cây có gốc gồm $n$ đỉnh. **Tổ tiên chung gần nhất (Lowest Common Ancestor — LCA)** của hai đỉnh $u$ và $v$ là đỉnh $w$ nằm sâu nhất trên cây sao cho $w$ là tổ tiên của cả $u$ lẫn $v$ (mỗi đỉnh được coi là tổ tiên của chính nó).

**Binary Lifting (Nhảy nhị phân)** là kỹ thuật phổ biến, linh hoạt và dễ cài đặt nhất để trả lời truy vấn LCA trực tuyến (*online*):
- **Tiền xử lý**: $O(n \log n)$
- **Mỗi truy vấn LCA**: $O(\log n)$
- **Ưu điểm vượt trội**: Dễ dàng mở rộng để tính tổng / min / max / gcd trên đường đi từ $u$ đến $v$, hoặc tìm **tổ tiên thứ $k$** của một đỉnh trong $O(\log n)$!

---

## Ý tưởng thuật toán

Gọi $L = \lceil \log_2 n \rceil$. Với mỗi đỉnh $v$ và mỗi số mũ $i \in \{0, 1, \dots, L\}$, ta tính trước bảng:
$$\text{up}[v][i] = \text{tổ tiên thứ } 2^i \text{ của đỉnh } v$$
(nếu nhảy vượt qua gốc thì gán bằng chính gốc `root`).

### Công thức xây dựng bảng `up`
- Cơ sở: $\text{up}[v][0] = \text{parent}[v]$ (với $\text{up}[\text{root}][0] = \text{root}$).
- Bước chuyển (nhảy $2^i$ bước = nhảy $2^{i-1}$ bước, rồi nhảy tiếp $2^{i-1}$ bước nữa):
  $$\text{up}[v][i] = \text{up}\big[\,\text{up}[v][i-1]\,\big][i-1]$$

Đồng thời trong lượt DFS tính `up`, ta lưu dấu thời gian vào/ra `tin[v]` và `tout[v]` để kiểm tra quan hệ *"u có phải tổ tiên của v không"* trong **$O(1)$**:
$$\text{is\_ancestor}(u, v) \iff \text{tin}[u] \le \text{tin}[v] \ \land\ \text{tout}[v] \le \text{tout}[u]$$

### Trả lời truy vấn `lca(u, v)` trong $O(\log n)$
1. Nếu `is_ancestor(u, v)` thì trả về `u`.
2. Nếu `is_ancestor(v, u)` thì trả về `v`.
3. Ngược lại, duyệt $i$ giảm dần từ $L$ về $0$:
   - Nếu `up[u][i]` **không phải** là tổ tiên của `v`, ta nhảy $u \leftarrow \text{up}[u][i]$.
4. Sau vòng lặp, `u` đang dừng ở **đỉnh cao nhất chưa phải là tổ tiên của `v`** — suy ra cha trực tiếp của nó `up[u][0]` **chính là $\text{LCA}(u, v)$**!

---

## Cài đặt

### Phiên bản C++ (LCA + Tổ tiên thứ $k$ + Khoảng cách giữa 2 đỉnh)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct BinaryLiftingLCA {
    int n, LOG, timer_cnt;
    vector<int> tin, tout, depth;
    vector<vector<int>> up;

    BinaryLiftingLCA(int n, const vector<vector<int>>& adj, int root = 0)
        : n(n), timer_cnt(0), tin(n), tout(n), depth(n, 0) {
        LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        up.assign(n, vector<int>(LOG, root));
        dfs(root, root, adj);
    }

    void dfs(int v, int p, const vector<vector<int>>& adj) {
        tin[v] = ++timer_cnt;
        up[v][0] = p;
        for (int i = 1; i < LOG; i++) {
            up[v][i] = up[up[v][i - 1]][i - 1];
        }
        for (int u : adj[v]) {
            if (u == p) continue;
            depth[u] = depth[v] + 1;
            dfs(u, v, adj);
        }
        tout[v] = ++timer_cnt;
    }

    bool is_ancestor(int u, int v) const {
        return tin[u] <= tin[v] && tout[v] <= tout[u];
    }

    int lca(int u, int v) const {
        if (is_ancestor(u, v)) return u;
        if (is_ancestor(v, u)) return v;
        for (int i = LOG - 1; i >= 0; i--) {
            if (!is_ancestor(up[u][i], v)) {
                u = up[u][i];
            }
        }
        return up[u][0];
    }

    // Tìm tổ tiên thứ k của đỉnh v (trả về -1 nếu vượt quá gốc)
    int kth_ancestor(int v, int k) const {
        if (k > depth[v]) return -1;
        for (int i = 0; i < LOG; i++) {
            if ((k >> i) & 1) v = up[v][i];
        }
        return v;
    }

    // Khoảng cách (số cạnh) giữa hai đỉnh u và v trên cây
    int dist(int u, int v) const {
        int w = lca(u, v);
        return depth[u] + depth[v] - 2 * depth[w];
    }
};
```

### Phiên bản Python

```python
class BinaryLiftingLCA:
    def __init__(self, n: int, adj: list[list[int]], root: int = 0):
        self.n = n
        self.LOG = max(1, n.bit_length())
        self.up = [[root] * n for _ in range(self.LOG)]
        self.depth = [0] * n

        # Dùng BFS/stack tránh RecursionError trong Python
        parent = [-1] * n
        order = [root]
        parent[root] = root
        for v in order:
            for u in adj[v]:
                if u == parent[v]:
                    continue
                parent[u] = v
                self.depth[u] = self.depth[v] + 1
                self.up[0][u] = v
                order.append(u)

        for k in range(1, self.LOG):
            prev = self.up[k - 1]
            curr = self.up[k]
            for v in range(n):
                curr[v] = prev[prev[v]]

    def kth_ancestor(self, v: int, k: int) -> int:
        if k > self.depth[v]:
            return -1
        for i in range(self.LOG):
            if (k >> i) & 1:
                v = self.up[i][v]
        return v

    def lca(self, u: int, v: int) -> int:
        if self.depth[u] < self.depth[v]:
            u, v = v, u
        u = self.kth_ancestor(u, self.depth[u] - self.depth[v])
        if u == v:
            return u
        for i in range(self.LOG - 1, -1, -1):
            if self.up[i][u] != self.up[i][v]:
                u = self.up[i][u]
                v = self.up[i][v]
        return self.up[0][u]

    def dist(self, u: int, v: int) -> int:
        return self.depth[u] + self.depth[v] - 2 * self.depth[self.lca(u, v)]
```

---

## Độ phức tạp

- **Tiền xử lý**: $O(n \log n)$ thời gian và $O(n \log n)$ bộ nhớ.
- **Truy vấn `lca(u, v)` / `kth_ancestor(v, k)` / `dist(u, v)`**: $O(\log n)$.

---

## Bài tập luyện tập

- [CSES - Company Queries I (Tổ tiên thứ $k$)](https://cses.fi/problemset/task/1687)
- [CSES - Company Queries II (LCA)](https://cses.fi/problemset/task/1688)
- [CSES - Distance Queries](https://cses.fi/problemset/task/1135)
- [SPOJ - LCA](https://www.spoj.com/problems/LCA/)
- [Codeforces - E. A and B and Lecture Rooms](https://codeforces.com/problemset/problem/519/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Lowest Common Ancestor - Binary Lifting](https://cp-algorithms.com/graph/lca_binary_lifting.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
