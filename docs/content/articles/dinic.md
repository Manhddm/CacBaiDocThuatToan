# Luồng Cực Đại — Thuật Toán Dinic

**Thuật toán Dinic** (*Dinitz's algorithm*) là thuật toán **luồng cực đại mạnh mẽ và phổ biến nhất trong lập trình thi đấu**. Nó cải tiến vượt bậc so với Edmonds–Karp nhờ xây dựng **đồ thị phân tầng (Level Graph)** và tìm **luồng chắn (Blocking Flow)** đồng thời trên nhiều đường tăng luồng cùng độ dài.

- **Đồ thị tổng quát**: $O(V^2 E)$
- **Mạng đơn vị (cặp ghép cực đại đồ thị hai phía)**: **$O(E \sqrt{V})$** (nhanh ngang Hopcroft–Karp!)

---

## Ý tưởng thuật toán Dinic

Thuật toán hoạt động theo từng **pha (phase)** cho đến khi không còn đường đi từ $s$ đến $t$:

1. **Xây đồ thị phân tầng bằng BFS**:
   - Tính khoảng cách ngắn nhất `level[v]` (theo số cạnh có $c_f > 0$) từ nguồn $s$ đến mọi đỉnh $v$.
   - Nếu `level[t] == -1`, dừng thuật toán — luồng hiện tại đã cực đại!
   - **Đồ thị phân tầng** $G_L$ chỉ giữ lại các cạnh thặng dư thỏa mãn $\text{level}[u] + 1 = \text{level}[v]$.

2. **Tìm Luồng chắn (Blocking Flow) bằng DFS có con trỏ hiện hành (`ptr[]`)**:
   - Một luồng được gọi là **luồng chắn** trên $G_L$ nếu mọi đường đi từ $s$ đến $t$ trong $G_L$ đều chứa ít nhất một cạnh đã bão hòa.
   - Chạy DFS liên tục từ $s$ đến $t$ trên $G_L$ để đẩy luồng.
   - **Tối ưu tối quan trọng (`current arc optimization` — mảng `ptr[v]`)**: Nếu ta đã thử đi qua cạnh thứ `ptr[v]` của đỉnh $v$ mà không đẩy thêm được luồng nào nữa (hoặc cạnh đã bão hòa), ta tăng `ptr[v]++` và **không bao giờ xét lại cạnh đó trong cùng pha**!

### Chứng minh độ phức tạp $O(V^2 E)$

- Sau mỗi pha tìm luồng chắn, khoảng cách ngắn nhất `level[t]` trên mạng thặng dư **tăng lên nghiêm ngặt ít nhất $1$ đơn vị** $\implies$ tổng số pha tối đa là **$V - 1$**.
- Trong mỗi pha, nhờ con trỏ `ptr[]`:
  - Mỗi lần DFS lùi về (gặp ngõ cụt) đều tăng `ptr[]` lên vĩnh viễn $\implies$ tổng bước lùi trên cả pha là $O(E)$.
  - Mỗi lần DFS tới đích $t$ đều làm bão hòa ít nhất $1$ cạnh dọc đường đi độ dài $\le V$ $\implies$ tối đa $E$ lần tới đích, tổng $O(VE)$.
- Tổng thời gian toàn bộ thuật toán: $V \times O(VE) = \mathbf{O(V^2 E)}$.
- Đặc biệt, trên **mạng đơn vị** (mọi sức chứa $= 1$, mỗi đỉnh ngoài $s, t$ có bậc vào $\le 1$ hoặc bậc ra $\le 1$, như đồ thị cặp ghép hai phía), số pha tối đa chỉ là $O(\sqrt{V})$ và mỗi pha tốn $O(E)$ $\implies$ **$O(E \sqrt{V})$**!

---

## Cài đặt

### Phiên bản C++ (Dinic chuẩn thi đấu — Hỗ trợ sức chứa `long long`)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Dinic {
    struct FlowEdge {
        int v, u;
        long long cap, flow = 0;
        FlowEdge(int v, int u, long long cap) : v(v), u(u), cap(cap) {}
    };

    static constexpr long long INF = 4e18;
    int n, s, t;
    vector<FlowEdge> edges;
    vector<vector<int>> adj;
    vector<int> level, ptr;

    Dinic(int n, int s, int t) : n(n), s(s), t(t), adj(n), level(n), ptr(n) {}

    void add_edge(int v, int u, long long cap) {
        adj[v].push_back((int)edges.size());
        edges.emplace_back(v, u, cap);
        adj[u].push_back((int)edges.size());
        edges.emplace_back(u, v, 0); // Cạnh ngược
    }

    bool bfs() {
        fill(level.begin(), level.end(), -1);
        level[s] = 0;
        queue<int> q;
        q.push(s);
        while (!q.empty()) {
            int v = q.front();
            q.pop();
            for (int id : adj[v]) {
                if (edges[id].cap - edges[id].flow <= 0) continue;
                int u = edges[id].u;
                if (level[u] != -1) continue;
                level[u] = level[v] + 1;
                q.push(u);
            }
        }
        return level[t] != -1;
    }

    long long dfs(int v, long long pushed) {
        if (pushed == 0 || v == t) return pushed;
        for (int& cid = ptr[v]; cid < (int)adj[v].size(); cid++) {
            int id = adj[v][cid];
            int u = edges[id].u;
            if (level[v] + 1 != level[u]) continue;
            long long avail = edges[id].cap - edges[id].flow;
            if (avail <= 0) continue;
            long long tr = dfs(u, min(pushed, avail));
            if (tr == 0) continue;
            edges[id].flow += tr;
            edges[id ^ 1].flow -= tr;
            return tr;
        }
        return 0;
    }

    long long maxflow() {
        long long total = 0;
        while (bfs()) {
            fill(ptr.begin(), ptr.end(), 0);
            while (long long pushed = dfs(s, INF)) {
                total += pushed;
            }
        }
        return total;
    }
};
```

### Phiên bản Python

```python
from collections import deque

class Dinic:
    def __init__(self, n: int):
        self.n = n
        self.adj = [[] for _ in range(n)]

    def add_edge(self, u: int, v: int, cap: int):
        # Mỗi cạnh lưu dạng [đích, sức chứa còn lại, chỉ số cạnh ngược]
        self.adj[u].append([v, cap, len(self.adj[v])])
        self.adj[v].append([u, 0, len(self.adj[u]) - 1])

    def _bfs(self, s: int, t: int, level: list[int]) -> bool:
        for i in range(self.n):
            level[i] = -1
        level[s] = 0
        q = deque([s])
        while q:
            v = q.popleft()
            for u, cap, _ in self.adj[v]:
                if cap > 0 and level[u] == -1:
                    level[u] = level[v] + 1
                    q.append(u)
        return level[t] != -1

    def _dfs(self, v: int, t: int, pushed: int, level: list[int], ptr: list[int]) -> int:
        if pushed == 0 or v == t:
            return pushed
        adj_v = self.adj[v]
        while ptr[v] < len(adj_v):
            edge = adj_v[ptr[v]]
            u, cap, rev = edge
            if cap > 0 and level[u] == level[v] + 1:
                tr = self._dfs(u, t, min(pushed, cap), level, ptr)
                if tr > 0:
                    edge[1] -= tr
                    self.adj[u][rev][1] += tr
                    return tr
            ptr[v] += 1
        return 0

    def maxflow(self, s: int, t: int) -> int:
        INF = 10**18
        total = 0
        level = [-1] * self.n
        while self._bfs(s, t, level):
            ptr = [0] * self.n
            while True:
                pushed = self._dfs(s, t, INF, level, ptr)
                if pushed == 0:
                    break
                total += pushed
        return total
```

---

## Mẹo tối ưu thêm: Capacity Scaling

Nếu sức chứa cạnh rất lớn (đến $10^9$ hoặc $10^{18}$), ta có thể kết hợp **Capacity Scaling**: đặt ngưỡng `lim = 2^30, 2^29, ..., 1` và trong mỗi bước chỉ đi qua các cạnh có `cap - flow >= lim`. Điều này đảm bảo độ phức tạp $O(V E \log U)$ và tránh bị chậm trên các đồ thị đối kháng có sức chứa chênh lệch lớn.

---

## Bài tập luyện tập

- [SPOJ - FASTFLOW (Fast Maximum Flow)](https://www.spoj.com/problems/FASTFLOW/)
- [CSES - Download Speed](https://cses.fi/problemset/task/1694)
- [CSES - School Dance (Cặp ghép cực đại bằng Dinic)](https://cses.fi/problemset/task/1696)
- [Codeforces - G. Soldier and Traveling](https://codeforces.com/problemset/problem/546/E)
- [Codeforces - D. Array and Operations](https://codeforces.com/problemset/problem/498/C)

---

## Tài liệu tham khảo

- [CP-Algorithms — Maximum flow - Dinic's algorithm](https://cp-algorithms.com/graph/dinic.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
