# Sắp Xếp Tô-pô (Topological Sorting)

Cho đồ thị có hướng $G = (V, E)$ gồm $n$ đỉnh và $m$ cạnh. Một **thứ tự tô-pô** (*topological order*) là một hoán vị của các đỉnh sao cho với mọi cạnh có hướng $u \to v \in E$, đỉnh $u$ luôn **đứng trước** đỉnh $v$ trong hoán vị.

> **Điều kiện tồn tại**: Đồ thị có hướng tồn tại thứ tự tô-pô **khi và chỉ khi** nó là một **đồ thị có hướng không chu trình (DAG — Directed Acyclic Graph)**.

---

## Hai thuật toán chuẩn mực — $O(n + m)$

### Phương pháp 1: Dựa trên DFS (Đảo ngược thời điểm thoát `tout`)
Chạy DFS trên toàn bộ đồ thị. Mỗi khi thoát khỏi đỉnh $v$ (tức đã thăm xong toàn bộ các đỉnh có thể đi tới từ $v$), đẩy $v$ vào cuối danh sách `order`. Cuối cùng **đảo ngược** `order`!

- **Tại sao đúng?** Với mọi cạnh $u \to v$ trong DAG:
  - Nếu $v$ chưa thăm khi xét từ $u$: DFS thăm xong $v$ rồi mới thoát khỏi $u \implies \text{tout}[v] < \text{tout}[u]$.
  - Nếu $v$ đã thăm xong trước đó: $\text{tout}[v] < \text{tout}[u]$.
  - (Không thể có chuyện $v$ đang trên stack vì DAG không có chu trình).
  - Sau khi đảo ngược `order`, đỉnh có `tout` lớn hơn đứng trước $\implies u$ luôn đứng trước $v$!

### Phương pháp 2: Thuật toán Kahn (BFS theo bậc vào `in_degree`)
Thuật toán Kahn đặc biệt hữu ích khi bạn đồng thời muốn:
- **Kiểm tra luôn đồ thị có chu trình hay không** (nếu số đỉnh xuất ra $< n \implies$ có chu trình!).
- Tìm **thứ tự tô-pô nhỏ nhất (hoặc lớn nhất) theo thứ tự từ điển** (chỉ cần thay `queue` bằng `priority_queue` min-heap!).

Các bước thuật toán Kahn:
1. Tính bậc vào `in_deg[v]` cho mọi đỉnh $v$.
2. Đưa tất cả các đỉnh có `in_deg[v] == 0` vào hàng đợi `q`.
3. Khi `q` không rỗng: lấy đỉnh $u$, thêm vào kết quả `order`; với mọi cạnh $u \to v$, giảm `in_deg[v]`, nếu `in_deg[v] == 0` thì đẩy $v$ vào `q`.

---

## Cài đặt

### Phiên bản C++ (Cả DFS và Thuật toán Kahn)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Sắp xếp tô-pô bằng thuật toán Kahn (có kiểm tra chu trình)
vector<int> topological_sort_kahn(int n, const vector<vector<int>>& adj) {
    vector<int> in_deg(n, 0);
    for (int u = 0; u < n; u++) {
        for (int v : adj[u]) in_deg[v]++;
    }

    queue<int> q;
    for (int i = 0; i < n; i++) {
        if (in_deg[i] == 0) q.push(i);
    }

    vector<int> order;
    order.reserve(n);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (--in_deg[v] == 0) q.push(v);
        }
    }

    // Nếu order.size() < n thì đồ thị có chu trình (không có thứ tự tô-pô)
    if ((int)order.size() < n) return {};
    return order;
}

// 2. Sắp xếp tô-pô bằng DFS (giả sử đồ thị đã là DAG)
vector<int> topological_sort_dfs(int n, const vector<vector<int>>& adj) {
    vector<bool> visited(n, false);
    vector<int> order;
    order.reserve(n);

    function<void(int)> dfs = [&](int v) {
        visited[v] = true;
        for (int u : adj[v]) {
            if (!visited[u]) dfs(u);
        }
        order.push_back(v);
    };

    for (int i = 0; i < n; i++) {
        if (!visited[i]) dfs(i);
    }
    reverse(order.begin(), order.end());
    return order;
}
```

### Phiên bản Python

```python
from collections import deque
import heapq

def topological_sort_kahn(n: int, adj: list[list[int]]) -> list[int]:
    in_deg = [0] * n
    for u in range(n):
        for v in adj[u]:
            in_deg[v] += 1

    q = deque(i for i in range(n) if in_deg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            in_deg[v] -= 1
            if in_deg[v] == 0:
                q.append(v)

    return order if len(order) == n else []

def lex_smallest_toposort(n: int, adj: list[list[int]]) -> list[int]:
    """Thứ tự tô-pô nhỏ nhất theo từ điển trong O((n + m) log n)."""
    in_deg = [0] * n
    for u in range(n):
        for v in adj[u]:
            in_deg[v] += 1

    pq = [i for i in range(n) if in_deg[i] == 0]
    heapq.heapify(pq)
    order = []
    while pq:
        u = heapq.heappop(pq)
        order.append(u)
        for v in adj[u]:
            in_deg[v] -= 1
            if in_deg[v] == 0:
                heapq.heappush(pq, v)
    return order if len(order) == n else []
```

---

## Độ phức tạp

- **DFS / Kahn chuẩn**: thời gian $O(n + m)$, bộ nhớ $O(n)$.
- **Thứ tự tô-pô nhỏ nhất theo từ điển**: thời gian $O((n + m)\log n)$.

---

## Bài tập luyện tập

- [CSES - Course Schedule](https://cses.fi/problemset/task/1679)
- [CSES - Longest Flight Route (DAG DP)](https://cses.fi/problemset/task/1680)
- [CSES - Game Routes](https://cses.fi/problemset/task/1681)
- [SPOJ - TOPOSORT (Thứ tự từ điển nhỏ nhất)](https://www.spoj.com/problems/TOPOSORT/)
- [Codeforces - C. Fox And Names](https://codeforces.com/problemset/problem/510/C)

---

## Tài liệu tham khảo

- [CP-Algorithms — Topological Sorting](https://cp-algorithms.com/graph/topological-sort.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
