# Tìm Kiếm Theo Chiều Sâu (Depth-First Search — DFS)

**Tìm kiếm theo chiều sâu (DFS)** là thuật toán duyệt đồ thị đi sâu hết mức có thể dọc theo từng nhánh trước khi quay lui (*backtrack*). Mặc dù cài đặt chỉ vài dòng, cây duyệt DFS (**DFS Tree**) và bộ dấu thời gian vào/ra (`tin` / `tout`) là xương sống của hàng loạt thuật toán đồ thị mạnh mẽ như: tìm cầu, đỉnh khớp, thành phần liên thông mạnh, sắp xếp tô-pô, kiểm tra chu trình, và Euler Tour trên cây.

---

## Ý tưởng thuật toán & Phân loại cạnh trong cây DFS

Khi duyệt từ đỉnh $v$, ta gán màu cho mỗi đỉnh để theo dõi trạng thái:
- **Màu 0 (Trắng)**: đỉnh chưa được thăm.
- **Màu 1 (Xám)**: đỉnh đang nằm trên ngăn xếp đệ quy hiện tại (đã vào nhưng chưa thoát).
- **Màu 2 (Đen)**: đỉnh đã duyệt xong hoàn toàn mọi nhánh con.

Đồng thời, ta duy trì một bộ đếm thời gian toàn cục `timer`:
- `tin[v]`: thời điểm bắt đầu vào đỉnh $v$.
- `tout[v]`: thời điểm thoát khỏi đỉnh $v$.

### Định lý dấu ngoặc (Parenthesis Theorem)
Đỉnh $u$ là **tổ tiên** của đỉnh $v$ trong cây DFS khi và chỉ khi đoạn thời gian của $v$ nằm gọn trong đoạn thời gian của $u$:
$$\text{tin}[u] \le \text{tin}[v] \quad \text{và} \quad \text{tout}[v] \le \text{tout}[u]$$

Tính chất này cho phép kiểm tra quan hệ tổ tiên – con cháu trên cây trong **$O(1)$**!

### Phân loại các cạnh $(u \to v)$ khi chạy DFS từ $u$
1. **Cạnh cây (Tree edge)**: $v$ chưa thăm (màu 0) — là cạnh tạo nên cây DFS.
2. **Cạnh ngược (Back edge)**: $v$ đang thăm (màu 1) — đi ngược về một tổ tiên của $u$, chứng tỏ tồn tại **chu trình**.
3. **Cạnh xuôi (Forward edge)**: $v$ đã thăm xong (màu 2) và $\text{tin}[u] < \text{tin}[v]$ (chỉ có ở đồ thị có hướng).
4. **Cạnh chéo (Cross edge)**: $v$ đã thăm xong (màu 2) và $\text{tin}[v] < \text{tin}[u]$ (chỉ có ở đồ thị có hướng).

> **Tính chất vàng của đồ thị vô hướng**: Cây DFS của đồ thị vô hướng **chỉ có đúng hai loại cạnh**: cạnh cây và cạnh ngược (không bao giờ có cạnh chéo!).

---

## Cài đặt

### Phiên bản C++ (Kèm dấu thời gian `tin`/`tout` và 3 màu)

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<int> color, tin, tout;
int dfs_timer = 0;

void dfs(int v) {
    tin[v] = dfs_timer++;
    color[v] = 1; // Đang thăm (trên stack đệ quy)

    for (int u : adj[v]) {
        if (color[u] == 0) {
            dfs(u);
        }
    }

    color[v] = 2; // Đã thăm xong
    tout[v] = dfs_timer++;
}

// Kiểm tra u có phải tổ tiên của v trong cây DFS không — O(1)
bool is_ancestor(int u, int v) {
    return tin[u] <= tin[v] && tout[v] <= tout[u];
}
```

### Phiên bản Python (Cả đệ quy và không đệ quy tránh tràn stack)

```python
import sys
sys.setrecursionlimit(300000)

def dfs_recursive(n: int, adj: list[list[int]]):
    color = [0] * n
    tin = [0] * n
    tout = [0] * n
    timer = 0

    def dfs(v: int):
        nonlocal timer
        color[v] = 1
        tin[v] = timer
        timer += 1
        for u in adj[v]:
            if color[u] == 0:
                dfs(u)
        color[v] = 2
        tout[v] = timer
        timer += 1

    for i in range(n):
        if color[i] == 0:
            dfs(i)
    return tin, tout

def dfs_iterative(n: int, adj: list[list[int]], start: int) -> list[int]:
    """DFS không đệ quy an toàn cho đồ thị sâu (n <= 10^6)."""
    visited = [False] * n
    order = []
    stack = [start]
    while stack:
        v = stack.pop()
        if visited[v]:
            continue
        visited[v] = True
        order.append(v)
        for u in reversed(adj[v]):
            if not visited[u]:
                stack.append(u)
    return order
```

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$ vì mỗi đỉnh được thăm đúng $1$ lần và mỗi cạnh được duyệt tối đa $2$ lần (đồ thị vô hướng) hoặc $1$ lần (đồ thị có hướng).
- **Bộ nhớ**: $O(n)$ cho các mảng trạng thái và ngăn xếp lời gọi đệ quy.

---

## Ứng dụng chính của DFS

- Tìm **thành phần liên thông**, **cầu**, **đỉnh khớp**, **thành phần liên thông mạnh (SCC)**.
- **Sắp xếp tô-pô (Topological Sort)** và **phát hiện chu trình**.
- Trải phẳng cây thành mảng (**Euler Tour**) để truy vấn cây con bằng Fenwick Tree / Segment Tree.
- Kiểm tra đồ thị hai phía (2-coloring) và giải các bài toán **quy hoạch động trên cây (Tree DP)**.

---

## Bài tập luyện tập

- [CSES - Building Roads](https://cses.fi/problemset/task/1666)
- [CSES - Round Trip](https://cses.fi/problemset/task/1669)
- [SPOJ - ABCPATH (ABC Path)](https://www.spoj.com/problems/ABCPATH/)
- [Codeforces - C. Kefa and Park](https://codeforces.com/problemset/problem/580/C)
- [Codeforces - E. Tree Queries](https://codeforces.com/problemset/problem/1328/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Depth First Search](https://cp-algorithms.com/graph/depth-first-search.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
