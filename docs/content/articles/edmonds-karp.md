# Luồng Cực Đại — Ford–Fulkerson & Edmonds–Karp

Cho mạng luồng là một đồ thị có hướng $G = (V, E)$ gồm $n$ đỉnh, $m$ cạnh, trong đó mỗi cạnh $(u, v)$ có **khả năng thông qua (capacity)** $c(u, v) \ge 0$, cùng một đỉnh **nguồn (source) $s$** và một đỉnh **đích (sink) $t$**.

Một **luồng (flow)** hợp lệ $f$ gán cho mỗi cạnh giá trị $f(u, v)$ thỏa mãn:
1. **Ràng buộc sức chứa**: $f(u, v) \le c(u, v)$ và đối xứng $f(v, u) = -f(u, v)$.
2. **Bảo toàn luồng**: tại mọi đỉnh trung gian $u \notin \{s, t\}$, tổng luồng đi vào bằng tổng luồng đi ra ($\sum_v f(u, v) = 0$).

Bài toán **Luồng cực đại (Maximum Flow)** yêu cầu tối đa hóa tổng lượng luồng rời khỏi nguồn $s$: $|f| = \sum_v f(s, v)$.

---

## Định lý Max-Flow Min-Cut & Mạng thặng dư

- **Mạng thặng dư (Residual Network)** $G_f$: với mỗi cạnh $(u, v)$, sức chứa còn lại (thặng dư) là $c_f(u, v) = c(u, v) - f(u, v)$. Lưu ý cạnh ngược $(v, u)$ có sức chứa thặng dư $c_f(v, u) = c(v, u) + f(u, v)$ — cho phép **rút lại (hủy)** luồng đã đẩy trước đó nếu tìm được đường phân phối tốt hơn!
- **Đường tăng luồng (Augmenting Path)**: là đường đi đơn từ $s$ đến $t$ trên mạng thặng dư chỉ đi qua các cạnh có $c_f(u, v) > 0$.
- **Định lý Ford–Fulkerson (Max-Flow Min-Cut)**: Giá trị luồng cực đại từ $s$ đến $t$ **đúng bằng** tổng sức chứa của **lát cắt $s$-$t$ cực tiểu (Minimum Cut)** ngăn cách $s$ và $t$. Luồng là cực đại khi và chỉ khi không còn đường tăng luồng nào trên mạng thặng dư!

---

## Thuật toán Edmonds–Karp — $O(V E^2)$

Phương pháp **Ford–Fulkerson** lặp lại việc tìm đường tăng luồng bất kỳ rồi đẩy thêm luồng dọc đường đó (có thể mất $O(E \cdot |f^*|)$ nếu chọn đường xấu).

**Thuật toán Edmonds–Karp** là hiện thực hóa Ford–Fulkerson bằng cách **luôn dùng BFS tìm đường tăng luồng có ít cạnh nhất** từ $s$ đến $t$:
1. Chạy BFS trên mạng thặng dư $G_f$ để tìm đường đi ngắn nhất từ $s$ đến $t$ cùng nút cổ chai `new_flow` (giá trị nhỏ nhất của $c_f$ dọc đường đi).
2. Nếu không đến được $t$, dừng lại — ta đã có luồng cực đại!
3. Cộng `new_flow` vào tổng luồng, trừ `new_flow` khỏi sức chứa thặng dư các cạnh xuôi và cộng `new_flow` vào các cạnh ngược dọc đường đi.

### Tại sao độ phức tạp là $O(V E^2)$?
Ta chứng minh được khoảng cách ngắn nhất (theo số cạnh) từ $s$ đến mọi đỉnh trên $G_f$ **không bao giờ giảm** sau mỗi lần tăng luồng. Mỗi cạnh chỉ có thể trở thành cạnh bão hòa (nút cổ chai) tối đa $V / 2$ lần $\implies$ tổng số lần tăng luồng tối đa là $O(VE)$, mỗi lần BFS tốn $O(E)$ $\implies$ tổng **$O(V E^2)$**.

---

## Tìm lát cắt cực tiểu (Minimum Cut) sau khi chạy Max-Flow

Sau khi thuật toán kết thúc, chạy DFS/BFS từ nguồn $s$ trên mạng thặng dư cuối cùng (chỉ đi qua cạnh có $c_f > 0$). Gọi $S$ là tập các đỉnh đi tới được từ $s$ và $T = V \setminus S$. Khi đó, tập tất cả các cạnh gốc từ $u \in S$ sang $v \in T$ chính là **một lát cắt cực tiểu**!

---

## Cài đặt

### Phiên bản C++ (Edmonds–Karp)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

struct EdmondsKarp {
    int n;
    vector<vector<long long>> cap;
    vector<vector<int>> adj;

    EdmondsKarp(int n) : n(n), cap(n, vector<long long>(n, 0)), adj(n) {}

    void add_edge(int u, int v, long long c) {
        if (cap[u][v] == 0 && cap[v][u] == 0) {
            adj[u].push_back(v);
            adj[v].push_back(u);
        }
        cap[u][v] += c; // Hỗ trợ đa cạnh bằng cách cộng dồn sức chứa
    }

    long long bfs(int s, int t, vector<int>& parent) {
        fill(parent.begin(), parent.end(), -1);
        parent[s] = -2;
        queue<pair<int, long long>> q;
        q.push({s, INF});

        while (!q.empty()) {
            auto [cur, flow] = q.front();
            q.pop();
            for (int nxt : adj[cur]) {
                if (parent[nxt] == -1 && cap[cur][nxt] > 0) {
                    parent[nxt] = cur;
                    long long new_flow = min(flow, cap[cur][nxt]);
                    if (nxt == t) return new_flow;
                    q.push({nxt, new_flow});
                }
            }
        }
        return 0;
    }

    long long maxflow(int s, int t) {
        long long total = 0, new_flow;
        vector<int> parent(n);
        while ((new_flow = bfs(s, t, parent)) > 0) {
            total += new_flow;
            int cur = t;
            while (cur != s) {
                int prev = parent[cur];
                cap[prev][cur] -= new_flow;
                cap[cur][prev] += new_flow;
                cur = prev;
            }
        }
        return total;
    }
};
```

### Phiên bản Python

```python
from collections import deque

class EdmondsKarp:
    def __init__(self, n: int):
        self.n = n
        self.cap = [[0] * n for _ in range(n)]
        self.adj = [[] for _ in range(n)]

    def add_edge(self, u: int, v: int, c: int):
        if self.cap[u][v] == 0 and self.cap[v][u] == 0:
            self.adj[u].append(v)
            self.adj[v].append(u)
        self.cap[u][v] += c

    def _bfs(self, s: int, t: int, parent: list[int]) -> int:
        for i in range(self.n):
            parent[i] = -1
        parent[s] = -2
        q = deque([(s, 10**18)])
        while q:
            cur, flow = q.popleft()
            for nxt in self.adj[cur]:
                if parent[nxt] == -1 and self.cap[cur][nxt] > 0:
                    parent[nxt] = cur
                    new_flow = min(flow, self.cap[cur][nxt])
                    if nxt == t:
                        return new_flow
                    q.append((nxt, new_flow))
        return 0

    def maxflow(self, s: int, t: int) -> int:
        total = 0
        parent = [-1] * self.n
        while True:
            pushed = self._bfs(s, t, parent)
            if pushed == 0:
                break
            total += pushed
            cur = t
            while cur != s:
                prev = parent[cur]
                self.cap[prev][cur] -= pushed
                self.cap[cur][prev] += pushed
                cur = prev
        return total
```

---

## Độ phức tạp

- **Thời gian**: $O(V E^2)$ (độc lập với độ lớn sức chứa cạnh!).
- **Bộ nhớ**: $O(V^2)$ với ma trận sức chứa, hoặc $O(V + E)$ khi dùng danh sách cạnh thặng dư.
- Với đồ thị lớn ($V \ge 500$), hãy dùng **Thuật toán Dinic** ($O(V^2 E)$).

---

## Bài tập luyện tập

- [CSES - Download Speed](https://cses.fi/problemset/task/1694)
- [CSES - Police Chase (Minimum Cut)](https://cses.fi/problemset/task/1695)
- [CSES - Distinct Routes (Edge-disjoint paths)](https://cses.fi/problemset/task/1711)
- [UVA 820 - Internet Bandwidth](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=761)

---

## Tài liệu tham khảo

- [CP-Algorithms — Maximum flow - Ford-Fulkerson and Edmonds-Karp](https://cp-algorithms.com/graph/edmonds_karp.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
