# Luồng Cực Đại — Thuật Toán Push–Relabel (Highest Label)

Khác với Ford–Fulkerson hay Dinic luôn đi tìm đường tăng luồng toàn cục từ $s$ đến $t$, thuật toán **Push–Relabel** (*Preflow-Push*, do Goldberg & Tarjan đề xuất) hoạt động hoàn toàn **cục bộ** tại từng đỉnh!

Hãy tưởng tượng mạng luồng như một hệ thống ống nước đặt trên một sườn dốc:
- Mỗi đỉnh $v$ có một **độ cao (height)** $h[v]$ và một lượng **nước thừa (excess)** $e[v] \ge 0$.
- Nguồn $s$ được nâng lên độ cao $h[s] = n$, bơm đầy nước vào tất cả các cạnh đi ra từ $s$.
- Nước chỉ chảy **từ đỉnh cao hơn xuống đỉnh thấp hơn đúng $1$ bậc** ($h[u] = h[v] + 1$).
- Nếu một đỉnh đang bị tràn nước ($e[u] > 0$) mà không có ống nào chảy xuống thấp hơn, ta **nâng độ cao của đỉnh $u$ lên** (*relabel*) để nước có thể chảy tiếp (hoặc chảy ngược trở về nguồn $s$ nếu bị tắc!).

Với chiến lược **luôn chọn đỉnh thừa có độ cao lớn nhất (Highest Label)**, Push–Relabel đạt độ phức tạp cực mạnh:
$$O\!\left(V^2 \sqrt{E}\right) \quad \text{(thậm chí } O(V^3) \text{ rất nhanh trên đồ thị dày!)}$$

---

## Hai phép toán cục bộ cơ bản

Ta duy trì một **tiền luồng (preflow)** — cho phép tổng luồng đi vào đỉnh $u$ lớn hơn tổng luồng đi ra, độ chênh lệch gọi là **lượng thừa**:
$$\text{excess}[u] = \sum_v f(v, u) \ge 0 \quad \forall u \notin \{s, t\}$$

Bất biến về hàm độ cao (*valid labeling*):
- $h[s] = n$, $h[t] = 0$.
- Với mọi cạnh thặng dư còn sức chứa ($c_f(u, v) > 0$): $h[u] \le h[v] + 1$.

### 1. Phép đẩy luồng `push(u, v)`
Áp dụng khi `excess[u] > 0`, $c_f(u, v) > 0$, và $h[u] = h[v] + 1$:
- Đẩy lượng luồng $d = \min(\text{excess}[u],\ c_f(u, v))$ từ $u$ sang $v$.
- Cập nhật $f(u, v) \mathrel{+}= d$, $f(v, u) \mathrel{-}= d$, $\text{excess}[u] \mathrel{-}= d$, $\text{excess}[v] \mathrel{+}= d$.

### 2. Phép nâng độ cao `relabel(u)`
Áp dụng khi `excess[u] > 0` nhưng **không có** đỉnh kề $v$ nào thỏa mãn $c_f(u, v) > 0$ và $h[u] = h[v] + 1$:
$$h[u] = 1 + \min_{\substack{v:\, c_f(u, v) > 0}} h[v]$$

Khi không còn đỉnh trung gian $u \notin \{s, t\}$ nào có `excess[u] > 0`, tiền luồng trở thành một **luồng hợp lệ cực đại**, và giá trị luồng cực đại chính là **`excess[t]`**!

---

## Chiến lược Highest Label & Hai tối ưu kinh điển

1. **Chọn đỉnh thừa có độ cao lớn nhất (Highest Label)**: Giảm độ phức tạp lý thuyết từ $O(V^2 E)$ xuống **$O(V^2 \sqrt{E})$** (bằng cách dùng mảng các thùng theo độ cao `buckets[h]`).
2. **Gap Heuristic**: Nếu tại một độ cao $k < n$, số lượng đỉnh có độ cao $k$ giảm về $0$ (tạo ra một "khoảng trống"), thì mọi đỉnh đang có độ cao $k < h[v] < n$ chắc chắn **không thể đẩy nước tới đích $t$ được nữa** — ta có thể nâng ngay độ cao của chúng lên $n + 1$ để chúng chảy thẳng về nguồn $s$!
3. **Global Relabeling**: Định kỳ chạy BFS ngược từ đích $t$ để đặt lại chính xác độ cao $h[v]$ bằng khoảng cách ngắn nhất đến $t$ trên mạng thặng dư — tăng tốc thực tế hàng chục lần!

---

## Cài đặt

### Phiên bản C++ (Push–Relabel Highest Label — $O(V^2 \sqrt{E})$ / $O(V^3)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct PushRelabel {
    struct Edge {
        int to, rev;
        long long cap;
    };

    int n;
    vector<vector<Edge>> adj;
    vector<long long> excess;
    vector<int> height, count_h, ptr;
    vector<vector<int>> buckets;
    int max_h;

    PushRelabel(int n)
        : n(n), adj(n), excess(n, 0), height(n, 0), count_h(2 * n + 1, 0),
          ptr(n, 0), buckets(2 * n + 1), max_h(0) {}

    void add_edge(int u, int v, long long cap) {
        if (u == v || cap == 0) return;
        adj[u].push_back({v, (int)adj[v].size(), cap});
        adj[v].push_back({u, (int)adj[u].size() - 1, 0});
    }

    void enqueue(int v) {
        if (excess[v] > 0 && height[v] < n) {
            buckets[height[v]].push_back(v);
            max_h = max(max_h, height[v]);
        }
    }

    void push(int u, Edge& e) {
        long long d = min(excess[u], e.cap);
        if (d <= 0) return;
        e.cap -= d;
        adj[e.to][e.rev].cap += d;
        bool was_zero = (excess[e.to] == 0);
        excess[u] -= d;
        excess[e.to] += d;
        if (was_zero) enqueue(e.to);
    }

    void gap(int k) {
        for (int v = 0; v < n; v++) {
            if (height[v] < k || height[v] >= n) continue;
            count_h[height[v]]--;
            height[v] = n + 1;
            count_h[height[v]]++;
        }
    }

    void relabel(int u) {
        count_h[height[u]]--;
        int old_h = height[u];
        int min_h = 2 * n;
        for (const Edge& e : adj[u]) {
            if (e.cap > 0) min_h = min(min_h, height[e.to] + 1);
        }
        height[u] = min_h;
        count_h[height[u]]++;
        ptr[u] = 0;
        if (old_h < n && count_h[old_h] == 0) {
            gap(old_h);
        }
    }

    void discharge(int u) {
        while (excess[u] > 0) {
            if (ptr[u] < (int)adj[u].size()) {
                Edge& e = adj[u][ptr[u]];
                if (e.cap > 0 && height[u] == height[e.to] + 1) {
                    push(u, e);
                } else {
                    ptr[u]++;
                }
            } else {
                relabel(u);
                if (height[u] >= n) break;
            }
        }
    }

    long long maxflow(int s, int t) {
        height[s] = n;
        count_h[0] = n - 1;
        count_h[n] = 1;
        excess[s] = 4e18;

        for (Edge& e : adj[s]) {
            if (e.cap > 0) push(s, e);
        }
        // Không đẩy lại vào s hay t
        while (max_h >= 0) {
            if (buckets[max_h].empty()) {
                max_h--;
                continue;
            }
            int u = buckets[max_h].back();
            buckets[max_h].pop_back();
            if (u == s || u == t || height[u] != max_h) continue;
            discharge(u);
        }
        return excess[t];
    }
};
```

### Phiên bản Python (Push–Relabel cơ bản $O(V^3)$ dễ hiểu)

```python
def push_relabel_maxflow(n: int, cap_matrix: list[list[int]], s: int, t: int) -> int:
    INF = 10**18
    cap = [row[:] for row in cap_matrix]
    flow = [[0] * n for _ in range(n)]
    height = [0] * n
    excess = [0] * n
    seen = [0] * n

    height[s] = n
    excess[s] = INF

    def push(u: int, v: int):
        d = min(excess[u], cap[u][v] - flow[u][v])
        flow[u][v] += d
        flow[v][u] -= d
        excess[u] -= d
        excess[v] += d

    def relabel(u: int):
        d = INF
        for v in range(n):
            if cap[u][v] - flow[u][v] > 0:
                d = min(d, height[v])
        if d < INF:
            height[u] = d + 1

    for v in range(n):
        if v != s and cap[s][v] > 0:
            push(s, v)

    while True:
        # Tìm đỉnh thừa có độ cao lớn nhất (không phải s, t)
        active = [u for u in range(n) if u != s and u != t and excess[u] > 0]
        if not active:
            break
        max_h = max(height[u] for u in active)
        for u in active:
            if height[u] != max_h:
                continue
            while excess[u] > 0:
                if seen[u] < n:
                    v = seen[u]
                    if cap[u][v] - flow[u][v] > 0 and height[u] == height[v] + 1:
                        push(u, v)
                    else:
                        seen[u] += 1
                else:
                    relabel(u)
                    seen[u] = 0
                    break

    return sum(flow[s])
```

---

## Khi nào chọn Push–Relabel thay vì Dinic?

- **Đồ thị dày, sức chứa lớn, hoặc mạng tổng quát khổng lồ ($V \approx 5000, E \approx 10^5$)**: Push–Relabel (Highest Label + Gap + Global Relabeling) thường là thuật toán Max-Flow **nhanh nhất hiện có**.
- **Đa số bài thi đấu & mạng đơn vị**: Dinic ngắn gọn hơn và chạy rất nhanh.

---

## Bài tập luyện tập

- [SPOJ - FASTFLOW (Fast Maximum Flow)](https://www.spoj.com/problems/FASTFLOW/)
- [CSES - Download Speed](https://cses.fi/problemset/task/1694)
- [Library Checker - Max Flow](https://judge.yosupo.jp/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Maximum flow - Push-relabel algorithm](https://cp-algorithms.com/graph/push-relabel.html)
- [CP-Algorithms — Maximum flow - Push-relabel method improved](https://cp-algorithms.com/graph/push-relabel-faster.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
