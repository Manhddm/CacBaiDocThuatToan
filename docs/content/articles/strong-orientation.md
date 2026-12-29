# Định Hướng Mạnh (Strong Orientation)

Cho một đồ thị vô hướng $G = (V, E)$. Một phép **định hướng** (*orientation*) là việc gán cho mỗi cạnh vô hướng $\{u, v\} \in E$ đúng một chiều: hoặc $u \to v$ hoặc $v \to u$, biến $G$ thành một đồ thị có hướng.

Ta gọi đó là một **định hướng mạnh** (*strong orientation*) nếu đồ thị có hướng thu được là **liên thông mạnh** (từ mọi đỉnh đều đi được tới mọi đỉnh khác).

Tổng quát hơn cho đồ thị bất kỳ (có thể có cầu hoặc không liên thông): hãy tìm cách định hướng các cạnh sao cho **số lượng thành phần liên thông mạnh (SCC) đạt giá trị nhỏ nhất có thể**.

---

## Định lý Robbins (1939)

> **Định lý Robbins**: Một đồ thị vô hướng $G$ tồn tại định hướng mạnh **khi và chỉ khi** $G$ liên thông và **không có cạnh cầu nào** (tức $G$ là đồ thị 2-liên thông cạnh).

Với đồ thị tổng quát có $c$ thành phần liên thông và $b$ cạnh cầu:
- Bất kỳ định hướng nào của một cạnh cầu cũng tách hai phía của cầu thành các SCC khác nhau.
- Do đó số lượng SCC tối thiểu không thể nhỏ hơn $c + b$, và **luôn đạt được đúng $c + b$ SCC** bằng thuật toán định hướng theo cây DFS!

---

## Thuật toán định hướng bằng cây DFS — $O(n + m)$

Ý tưởng cực kỳ đơn giản và thanh lịch:
1. Chạy thuật toán tìm cầu Tarjan bằng DFS trên đồ thị vô hướng $G$.
2. Với mỗi cạnh chưa được định hướng khi đi từ $v$ sang đỉnh kề $\text{to}$:
   - Nếu $(v, \text{to})$ là **cạnh cây DFS** ($\text{to}$ chưa thăm): định hướng **đi xuống** ($v \to \text{to}$).
   - Nếu $(v, \text{to})$ là **cạnh ngược** ($\text{to}$ đã thăm): định hướng **đi lên** ($v \to \text{to}$, tức từ con cháu về tổ tiên).

### Chứng minh tính đúng đắn

Xét một thành phần song liên thông cạnh (không chứa cầu) $C$ bất kỳ và gốc DFS $r$ của nó:
1. Từ gốc $r$, ta đi tới được **mọi đỉnh $u \in C$** bằng cách đi dọc theo các **cạnh cây** (tất cả đều hướng xuống dưới).
2. Ta chứng minh bằng quy nạp ngược từ lá lên gốc rằng **từ mọi đỉnh $u \in C$ đều quay về được $r$**:
   - Với $u = r$: hiển nhiên.
   - Với $u \ne r$ có cha $p$: vì cạnh cây $(p, u)$ **không phải là cầu**, nên $\text{low}[u] \le \text{tin}[p] < \text{tin}[u]$. Nghĩa là từ $u$ ta có thể đi xuống một số cạnh cây đến đỉnh $w$ trong cây con gốc $u$, rồi đi theo một **cạnh ngược** (hướng lên trên!) từ $w$ đến một tổ tiên $a$ của $p$ (có $\text{tin}[a] \le \text{tin}[p] < \text{tin}[u]$).
   - Theo giả thiết quy nạp, vì $\text{tin}[a] < \text{tin}[u]$, từ $a$ đã có đường đi về $r$. Suy ra từ $u$ đi được tới $r$!

Do đó mọi đỉnh trong $C$ đều đi tới $r$ và từ $r$ đi tới mọi đỉnh trong $C$ $\implies$ toàn bộ $C$ trở thành **đúng một SCC duy nhất**!

---

## Cài đặt

### Phiên bản C++ (Định hướng mọi cạnh tối ưu + Đếm số cầu)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int u, v;
};

int main() {
    int n, m;
    // Giả sử đọc n đỉnh, m cạnh 0-indexed
    vector<Edge> edges;
    vector<vector<pair<int, int>>> adj(n); // {đỉnh kề, chỉ số cạnh}
    // ... nạp cạnh vào edges và adj ...

    vector<int> tin(n, -1), low(n, -1);
    vector<bool> edge_used(m, false);
    vector<pair<int, int>> oriented(m); // Hướng gán cho từng cạnh
    int timer_cnt = 0, bridge_cnt = 0, comp_cnt = 0;

    function<void(int, int)> dfs = [&](int v, int pe) {
        tin[v] = low[v] = timer_cnt++;
        for (auto [to, id] : adj[v]) {
            if (id == pe) continue;
            if (!edge_used[id]) {
                edge_used[id] = true;
                // Cạnh cây -> hướng xuống (v -> to); Cạnh ngược -> hướng lên (v -> to)
                oriented[id] = {v, to};
            }
            if (tin[to] != -1) {
                low[v] = min(low[v], tin[to]);
            } else {
                dfs(to, id);
                low[v] = min(low[v], low[to]);
                if (low[to] > tin[v]) {
                    bridge_cnt++;
                }
            }
        }
    };

    for (int i = 0; i < n; i++) {
        if (tin[i] == -1) {
            comp_cnt++;
            dfs(i, -1);
        }
    }

    int min_sccs = comp_cnt + bridge_cnt;
    // min_sccs == 1 <=> tồn tại định hướng mạnh toàn đồ thị
    return 0;
}
```

### Phiên bản Python

```python
import sys
sys.setrecursionlimit(300000)

def strong_orientation(n: int, edges: list[tuple[int, int]]):
    """
    Trả về (min_sccs, oriented_edges).
    Đồ thị có định hướng mạnh khi và chỉ khi min_sccs == 1.
    """
    m = len(edges)
    adj = [[] for _ in range(n)]
    for idx, (u, v) in enumerate(edges):
        adj[u].append((v, idx))
        adj[v].append((u, idx))

    tin = [-1] * n
    low = [-1] * n
    used_edge = [False] * m
    oriented = [None] * m
    timer = 0
    bridges = 0
    comps = 0

    def dfs(v: int, pe: int):
        nonlocal timer, bridges
        tin[v] = low[v] = timer
        timer += 1
        for to, eid in adj[v]:
            if eid == pe:
                continue
            if not used_edge[eid]:
                used_edge[eid] = True
                oriented[eid] = (v, to)
            if tin[to] != -1:
                low[v] = min(low[v], tin[to])
            else:
                dfs(to, eid)
                low[v] = min(low[v], low[to])
                if low[to] > tin[v]:
                    bridges += 1

    for i in range(n):
        if tin[i] == -1:
            comps += 1
            dfs(i, -1)

    return comps + bridges, oriented
```

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$.
- **Bộ nhớ**: $O(n + m)$.

---

## Bài tập luyện tập

- [Codeforces - E. Bertown Roads](https://codeforces.com/problemset/problem/118/E)
- [Codeforces - C. Tourist Reform](https://codeforces.com/problemset/problem/732/F)
- [Codeforces - E. One-Way Reform](https://codeforces.com/problemset/problem/723/E)
- [SZKopul - One-way Streets / POI](https://szkopul.edu.pl/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Strong Orientation](https://cp-algorithms.com/graph/strong-orientation.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
