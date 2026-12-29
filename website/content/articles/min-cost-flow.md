# Luồng Chi Phí Cực Tiểu (Min-Cost Flow) & Luồng Có Cận Dưới

Trong bài toán **Luồng chi phí cực tiểu (Minimum-Cost Flow — MCMF)**, mỗi cạnh $(u \to v)$ không chỉ có sức chứa $c(u, v)$ mà còn có thêm **đơn giá (cost)** $w(u, v)$ cho mỗi đơn vị luồng đi qua cạnh đó.

Bài toán đặt ra: Hãy đẩy đúng $K$ đơn vị luồng từ nguồn $s$ đến đích $t$ (hoặc đẩy lượng luồng lớn nhất có thể — **Min-Cost Max-Flow**) sao cho **tổng chi phí $\sum_{(u, v)} f(u, v) \cdot w(u, v)$ là nhỏ nhất**.

---

## Thuật toán Đường Tăng Ngắn Nhất Liên Tiếp (Successive Shortest Path)

Ý tưởng nền tảng:
- Trong mạng thặng dư, mỗi cạnh xuôi $(u \to v)$ có sức chứa $c$, chi phí $+w$, thì **cạnh ngược** $(v \to u)$ có sức chứa ban đầu $0$ và **chi phí âm $-w$** (vì hủy 1 đơn vị luồng trên $(u \to v)$ giúp hoàn lại chi phí $w$!).
- Tại mỗi bước:
  1. Tìm **đường đi ngắn nhất theo chi phí $w$** từ $s$ đến $t$ trên mạng thặng dư (chỉ xét các cạnh có sức chứa thặng dư $> 0$).
  2. Nếu không đến được $t$ (hoặc đã đẩy đủ $K$ đơn vị luồng), dừng lại.
  3. Đẩy lượng luồng tối đa có thể dọc theo đường đi ngắn nhất đó và cộng vào tổng chi phí.

### Làm sao tìm đường đi ngắn nhất nhanh khi có cạnh ngược chi phí âm?

1. **SPFA / Bellman–Ford**: Đơn giản nhất, mỗi bước tốn $O(VE)$ (thực tế nhanh hơn nhiều).
2. **Dijkstra kết hợp Thế năng Johnson (Johnson Potentials — Khuyên dùng!)**:
   - Gán cho mỗi đỉnh $v$ một giá trị **thế năng** $\pi[v]$ sao cho mọi cạnh thặng dư $(u \to v)$ đều có trọng số quy đổi **không âm**:
     $$w'(u, v) = w(u, v) + \pi[u] - \pi[v] \ge 0$$
   - Khởi tạo $\pi[v] = 0$ (nếu đồ thị gốc không có cạnh âm) hoặc chạy Bellman–Ford **đúng 1 lần đầu tiên** để lấy $\pi[v] = d_{\text{init}}[v]$.
   - Ở mỗi bước tăng luồng: chạy **Dijkstra** trên trọng số không âm $w'$ trong $O(E \log V)$ để tìm khoảng cách quy đổi `dist[v]`, rồi cập nhật thế năng mới $\pi[v] \mathrel{+}= \text{dist}[v]$! Bất biến $w' \ge 0$ luôn được bảo toàn cho cả các cạnh ngược mới xuất hiện!

---

## Cài đặt Min-Cost Max-Flow (Dijkstra + Johnson Potentials)

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

struct MinCostFlow {
    struct Edge {
        int to, rev;
        long long cap, cost;
    };

    static constexpr long long INF = 4e18;
    int n;
    vector<vector<Edge>> adj;

    MinCostFlow(int n) : n(n), adj(n) {}

    void add_edge(int u, int v, long long cap, long long cost) {
        adj[u].push_back({v, (int)adj[v].size(), cap, cost});
        adj[v].push_back({u, (int)adj[u].size() - 1, 0, -cost});
    }

    // Trả về {luồng đẩy được, tổng chi phí cực tiểu} (max_flow = INF nếu muốn Min-Cost Max-Flow)
    pair<long long, long long> min_cost_flow(int s, int t, long long max_flow = INF) {
        long long total_flow = 0, total_cost = 0;
        vector<long long> pot(n, 0);

        // Nếu đồ thị ban đầu có cạnh chi phí âm, chạy Bellman-Ford 1 lần để khởi tạo pot[]
        bool has_neg = false;
        for (int u = 0; u < n; u++)
            for (const Edge& e : adj[u])
                if (e.cap > 0 && e.cost < 0) has_neg = true;

        if (has_neg) {
            fill(pot.begin(), pot.end(), INF);
            pot[s] = 0;
            for (int iter = 0; iter < n - 1; iter++) {
                bool any = false;
                for (int u = 0; u < n; u++) {
                    if (pot[u] == INF) continue;
                    for (const Edge& e : adj[u]) {
                        if (e.cap > 0 && pot[u] + e.cost < pot[e.to]) {
                            pot[e.to] = pot[u] + e.cost;
                            any = true;
                        }
                    }
                }
                if (!any) break;
            }
        }

        vector<long long> dist(n);
        vector<int> pv(n), pe(n);

        while (total_flow < max_flow) {
            fill(dist.begin(), dist.end(), INF);
            priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
            dist[s] = 0;
            pq.push({0, s});

            while (!pq.empty()) {
                auto [d, u] = pq.top();
                pq.pop();
                if (d != dist[u]) continue;
                for (int i = 0; i < (int)adj[u].size(); i++) {
                    const Edge& e = adj[u][i];
                    if (e.cap <= 0) continue;
                    long long nd = d + e.cost + pot[u] - pot[e.to];
                    if (nd < dist[e.to]) {
                        dist[e.to] = nd;
                        pv[e.to] = u;
                        pe[e.to] = i;
                        pq.push({nd, e.to});
                    }
                }
            }

            if (dist[t] == INF) break;
            for (int i = 0; i < n; i++) {
                if (dist[i] < INF) pot[i] += dist[i];
            }

            long long push = max_flow - total_flow;
            for (int v = t; v != s; v = pv[v]) {
                push = min(push, adj[pv[v]][pe[v]].cap);
            }

            total_flow += push;
            total_cost += push * pot[t]; // pot[t] - pot[s] chính là chi phí thật của đường đi ngắn nhất
            for (int v = t; v != s; v = pv[v]) {
                Edge& e = adj[pv[v]][pe[v]];
                e.cap -= push;
                adj[v][e.rev].cap += push;
            }
        }

        return {total_flow, total_cost};
    }
};
```

### Phiên bản Python

```python
import heapq

class MinCostFlow:
    def __init__(self, n: int):
        self.n = n
        self.adj = [[] for _ in range(n)]

    def add_edge(self, u: int, v: int, cap: int, cost: int):
        self.adj[u].append([v, cap, cost, len(self.adj[v])])
        self.adj[v].append([u, 0, -cost, len(self.adj[u]) - 1])

    def solve(self, s: int, t: int, max_flow: int = 10**18) -> tuple[int, int]:
        INF = 10**18
        pot = [0] * self.n
        total_flow = 0
        total_cost = 0

        while total_flow < max_flow:
            dist = [INF] * self.n
            pv = [-1] * self.n
            pe = [-1] * self.n
            dist[s] = 0
            pq = [(0, s)]

            while pq:
                d, u = heapq.heappop(pq)
                if d != dist[u]:
                    continue
                for idx, (v, cap, cost, _) in enumerate(self.adj[u]):
                    if cap > 0:
                        nd = d + cost + pot[u] - pot[v]
                        if nd < dist[v]:
                            dist[v] = nd
                            pv[v] = u
                            pe[v] = idx
                            heapq.heappush(pq, (nd, v))

            if dist[t] == INF:
                break
            for i in range(self.n):
                if dist[i] < INF:
                    pot[i] += dist[i]

            push = max_flow - total_flow
            v = t
            while v != s:
                push = min(push, self.adj[pv[v]][pe[v]][1])
                v = pv[v]

            total_flow += push
            total_cost += push * pot[t]
            v = t
            while v != s:
                e = self.adj[pv[v]][pe[v]]
                e[1] -= push
                self.adj[v][e[3]][1] += push
                v = pv[v]

        return total_flow, total_cost
```

---

## Mở rộng: Luồng có cận dưới (Flows with Demands / Lower Bounds)

Giả sử mỗi cạnh $e = (u \to v)$ yêu cầu lượng luồng phải nằm trong đoạn $[l_e, c_e]$ (tức bắt buộc phải có ít nhất $l_e$ đơn vị luồng đi qua cạnh $e$).

### Cách biến đổi về bài toán luồng chuẩn
1. Tạo **siêu nguồn $S'$** và **siêu đích $T'$**, cùng mảng cân bằng `balance[v] = 0`.
2. Với mỗi cạnh $(u \to v)$ có cận dưới $l_e$ và cận trên $c_e$:
   - Giả sử đã đẩy trước $l_e$ đơn vị luồng qua cạnh này: đặt `balance[u] -= l_e`, `balance[v] += l_e`.
   - Thêm cạnh $(u \to v)$ với sức chứa còn lại $c_e - l_e$.
3. Thêm cạnh $(t \to s)$ với sức chứa $+\infty$ (biến luồng $s$-$t$ thành luồng tuần hoàn).
4. Với mọi đỉnh $v$:
   - Nếu `balance[v] > 0`: nối cạnh $(S' \to v)$ sức chứa `balance[v]`.
   - Nếu `balance[v] < 0`: nối cạnh $(v \to T')$ sức chứa `-balance[v]`.
5. Chạy Max-Flow từ $S'$ đến $T'$. **Tồn tại luồng hợp lệ thỏa mãn mọi cận dưới khi và chỉ khi mọi cạnh ra từ $S'$ đều bão hòa** ($\text{maxflow}(S', T') = \sum_{\text{balance}[v] > 0} \text{balance}[v]$)!

---

## Độ phức tạp

- **Dijkstra + Johnson Potentials**: $O(F \cdot E \log V)$ với $F$ là tổng luồng cần đẩy (hoặc $O(\min(F, \dots) \cdot E \log V)$).
- **Bộ nhớ**: $O(V + E)$.

---

## Bài tập luyện tập

- [CSES - Parcel Delivery](https://cses.fi/problemset/task/2121)
- [CSES - Task Assignment](https://cses.fi/problemset/task/2129)
- [Codeforces - D. Almost Permutation](https://codeforces.com/problemset/problem/863/F)
- [Codeforces - E. Bear and Destroying Subtrees / Flows with Demands](https://codeforces.com/problemset/problem/704/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Minimum-cost flow - Successive shortest path algorithm](https://cp-algorithms.com/graph/min_cost_flow.html)
- [CP-Algorithms — Flows with demands](https://cp-algorithms.com/graph/flow_with_demands.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
