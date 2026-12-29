# Tìm Kiếm Theo Chiều Rộng (Breadth-First Search — BFS)

**Tìm kiếm theo chiều rộng (BFS)** là một trong hai thuật toán duyệt đồ thị nền tảng nhất. Xuất phát từ một đỉnh nguồn $s$, BFS khám phá đồ thị theo từng **lớp khoảng cách** tăng dần: đầu tiên thăm mọi đỉnh cách $s$ đúng $1$ cạnh, sau đó đến mọi đỉnh cách $s$ đúng $2$ cạnh, rồi $3$ cạnh, v.v.

Nhờ tính chất duyệt theo lớp này, BFS tìm được **đường đi ngắn nhất** (ít cạnh nhất) từ đỉnh nguồn $s$ đến mọi đỉnh khác trên **đồ thị không trọng số** (cả có hướng và vô hướng) trong thời gian tuyến tính $O(n + m)$.

---

## Ý tưởng thuật toán

Ta sử dụng một hàng đợi (queue) `q` lưu các đỉnh chờ được mở rộng và mảng đánh dấu `used[]` (hoặc `d[]` lưu khoảng cách):
1. Đưa đỉnh nguồn $s$ vào hàng đợi, đánh dấu `used[s] = true`, `d[s] = 0`, `p[s] = -1`.
2. Khi hàng đợi còn phần tử:
   - Lấy đỉnh đầu hàng đợi $v$.
   - Duyệt mọi đỉnh kề $u$ của $v$:
     - Nếu $u$ chưa được thăm: đánh dấu `used[u] = true`, gán `d[u] = d[v] + 1`, lưu đỉnh cha `p[u] = v` để truy vết đường đi, rồi đẩy $u$ vào cuối hàng đợi.

### Tính đúng đắn (Tại sao BFS cho đường đi ngắn nhất?)

Ta dễ dàng chứng minh bằng quy nạp theo khoảng cách $k$:
- Tại mọi thời điểm trong quá trình chạy, hàng đợi chỉ chứa các đỉnh ở tối đa hai mức khoảng cách liên tiếp $k$ và $k + 1$ (các đỉnh mức $k$ đứng trước các đỉnh mức $k + 1$).
- Mọi đỉnh có khoảng cách thực sự $\delta(s, u) = k$ đều có ít nhất một đỉnh kề $v$ với $\delta(s, v) = k - 1$, nên $u$ chắc chắn được phát hiện ngay khi duyệt xong lớp $k - 1$, và không thể được phát hiện sớm hơn vì không tồn tại đường đi ngắn hơn $k$.

---

## Cài đặt

### Phiên bản C++ (Tìm khoảng cách & truy vết đường đi ngắn nhất)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct BfsResult {
    vector<int> dist;
    vector<int> parent;
};

BfsResult bfs(int n, const vector<vector<int>>& adj, int s) {
    vector<int> d(n, -1), p(n, -1);
    queue<int> q;

    d[s] = 0;
    q.push(s);

    while (!q.empty()) {
        int v = q.front();
        q.pop();
        for (int u : adj[v]) {
            if (d[u] == -1) {
                d[u] = d[v] + 1;
                p[u] = v;
                q.push(u);
            }
        }
    }
    return {d, p};
}

// Truy vết đường đi ngắn nhất từ s đến t
vector<int> restore_path(int t, const vector<int>& d, const vector<int>& p) {
    if (d[t] == -1) return {};
    vector<int> path;
    for (int v = t; v != -1; v = p[v]) {
        path.push_back(v);
    }
    reverse(path.begin(), path.end());
    return path;
}
```

### Phiên bản Python

```python
from collections import deque

def bfs(n: int, adj: list[list[int]], s: int):
    dist = [-1] * n
    parent = [-1] * n
    dist[s] = 0
    q = deque([s])

    while q:
        v = q.popleft()
        for u in adj[v]:
            if dist[u] == -1:
                dist[u] = dist[v] + 1
                parent[u] = v
                q.append(u)

    return dist, parent

def restore_path(t: int, dist: list[int], parent: list[int]) -> list[int]:
    if dist[t] == -1:
        return []
    path = []
    cur = t
    while cur != -1:
        path.append(cur)
        cur = parent[cur]
    path.reverse()
    return path
```

---

## Các mở rộng & ứng dụng phổ biến

1. **BFS đa nguồn (Multi-source BFS)**: Khi cần tìm khoảng cách ngắn nhất từ **tập các đỉnh nguồn** $S = \{s_1, s_2, \dots, s_k\}$ đến mọi đỉnh khác, chỉ cần đẩy **tất cả** đỉnh trong $S$ vào hàng đợi ngay từ đầu với `dist[s_i] = 0`.
2. **Tìm chu trình ngắn nhất trong đồ thị có hướng không trọng số**: Chạy BFS từ từng đỉnh $s$; ngay khi gặp cạnh đi tới chính $s$, ta có độ dài chu trình ngắn nhất qua $s$.
3. **Tìm mọi cạnh/đỉnh nằm trên ít nhất một đường đi ngắn nhất từ $a$ đến $b$**:
   - Chạy BFS từ $a$ được $d_a[\cdot]$ và BFS từ $b$ (trên đồ thị ngược nếu có hướng) được $d_b[\cdot]$.
   - Đỉnh $v$ nằm trên đường đi ngắn nhất $\iff d_a[v] + d_b[v] = d_a[b]$.
   - Cạnh $(u, v)$ nằm trên đường đi ngắn nhất $\iff d_a[u] + 1 + d_b[v] = d_a[b]$.
4. **Đồ thị trạng thái & mê cung trên lưới**: Mỗi ô `(r, c)` là một đỉnh có tối đa 4 (hoặc 8) đỉnh kề.

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$ với $n$ là số đỉnh và $m$ là số cạnh (mỗi đỉnh vào/ra hàng đợi đúng 1 lần, mỗi cạnh được xét tối đa 2 lần).
- **Bộ nhớ**: $O(n)$ cho hàng đợi và các mảng `dist`, `parent`.

---

## Bài tập luyện tập

- [SPOJ - AKBAR (Akbar, The great)](https://www.spoj.com/problems/AKBAR/)
- [SPOJ - NAKANJ (Minimum Knight moves)](https://www.spoj.com/problems/NAKANJ/)
- [SPOJ - WATER (Water among Cubes)](https://www.spoj.com/problems/WATER/)
- [CSES - Message Route](https://cses.fi/problemset/task/1667)
- [CSES - Monsters (Multi-source BFS)](https://cses.fi/problemset/task/1194)
- [Codeforces - C. King's Path](https://codeforces.com/contest/242/problem/C)

---

## Tài liệu tham khảo

- [CP-Algorithms — Breadth-first search](https://cp-algorithms.com/graph/breadth-first-search.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
