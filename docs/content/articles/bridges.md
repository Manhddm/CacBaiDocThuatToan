# Tìm Cầu Trong Đồ Thị (Finding Bridges)

Cho đồ thị vô hướng $G = (V, E)$ gồm $n$ đỉnh và $m$ cạnh. Một cạnh $e \in E$ được gọi là **cầu** (*bridge*) nếu việc xóa bỏ cạnh $e$ làm **tăng số thành phần liên thông** của đồ thị.

Thuật toán ngây thơ (thử xóa từng cạnh rồi chạy DFS kiểm tra liên thông) tốn $O(m(n + m))$. Thuật toán **Tarjan** dựa trên cây DFS tìm toàn bộ các cầu chỉ trong thời gian tuyến tính **$O(n + m)$**.

---

## Ý tưởng thuật toán Tarjan

Xây dựng cây DFS của đồ thị vô hướng $G$. Nhắc lại tính chất quan trọng của đồ thị vô hướng: mọi cạnh ngoài cây DFS đều là **cạnh ngược (back edge)** nối một đỉnh với tổ tiên của nó.

Do đó:
- Một **cạnh ngược** không bao giờ là cầu (hai đầu mút của nó vẫn nối với nhau thông qua đường đi trên cây DFS).
- Một **cạnh cây** $(v, \text{to})$ (với $v$ là cha của $\text{to}$ trên cây DFS) là cầu **khi và chỉ khi** từ cây con gốc $\text{to}$ **không có bất kỳ cạnh ngược nào** vươn lên đến $v$ hoặc tổ tiên của $v$.

Để kiểm tra điều kiện này trong $O(1)$, ta duy trì hai mảng trong quá trình DFS:
- `tin[v]`: thời điểm bắt đầu thăm đỉnh $v$.
- `low[v]`: thời điểm `tin` nhỏ nhất có thể đi tới từ đỉnh $v$ bằng cách đi xuống $0$ hoặc nhiều cạnh cây, sau đó đi theo **tối đa một cạnh ngược**:

$$\text{low}[v] = \min \begin{cases} \text{tin}[v] \\ \text{tin}[p] & \text{với mọi cạnh ngược } (v, p) \\ \text{low}[\text{to}] & \text{với mọi con trực tiếp } \text{to} \text{ của } v \text{ trên cây DFS} \end{cases}$$

### Tiêu chuẩn nhận biết cầu

Cạnh cây $(v, \text{to})$ là **cầu** khi và chỉ khi:
$$\text{low}[\text{to}] > \text{tin}[v]$$

Thật vậy: $\text{low}[\text{to}] \le \text{tin}[v]$ có nghĩa là từ cây con gốc $\text{to}$ tồn tại đường đi ngược lên được $v$ hoặc một tổ tiên của $v$, tạo thành chu trình chứa cạnh $(v, \text{to})$ nên xóa cạnh đó đồ thị vẫn liên thông. Ngược lại, nếu $\text{low}[\text{to}] > \text{tin}[v]$, cạnh $(v, \text{to})$ là lối thoát duy nhất của cây con gốc $\text{to}$.

---

## Xử lý đa cạnh (Multiple Edges)

Nếu đồ thị có **nhiều cạnh song song** nối cùng hai đỉnh $(u, v)$, thì không cạnh nào trong số đó là cầu!
- Trong cài đặt đơn giản bỏ qua cạnh quay về đỉnh cha `if (to == p) continue;`, ta sẽ bỏ qua nhầm **cả cạnh song song thứ hai** nối với `p`!
- **Cách xử lý chuẩn xác**: truyền **chỉ số cạnh** `parent_edge_id` (thay vì đỉnh cha `p`) hoặc đếm cờ `parent_skipped = false` để chỉ bỏ qua đúng **một** cạnh đi ngược lại cha.

---

## Cài đặt

### Phiên bản C++ (Xử lý chuẩn cả đa cạnh)

```cpp
#include <bits/stdc++.h>
using namespace std;

int n, timer_cnt;
vector<vector<pair<int, int>>> adj; // {đỉnh kề, chỉ số cạnh}
vector<bool> visited;
vector<int> tin, low;
vector<pair<int, int>> bridges;

void dfs(int v, int parent_edge = -1) {
    visited[v] = true;
    tin[v] = low[v] = timer_cnt++;

    for (auto [to, edge_id] : adj[v]) {
        if (edge_id == parent_edge) continue;
        if (visited[to]) {
            // Cạnh ngược (hoặc cạnh song song về cha)
            low[v] = min(low[v], tin[to]);
        } else {
            dfs(to, edge_id);
            low[v] = min(low[v], low[to]);
            if (low[to] > tin[v]) {
                bridges.push_back({v, to});
            }
        }
    }
}

void find_bridges() {
    timer_cnt = 0;
    visited.assign(n, false);
    tin.assign(n, -1);
    low.assign(n, -1);
    bridges.clear();

    for (int i = 0; i < n; i++) {
        if (!visited[i]) dfs(i);
    }
}
```

### Phiên bản Python

```python
import sys
sys.setrecursionlimit(300000)

def find_bridges(n: int, edges: list[tuple[int, int]]) -> list[tuple[int, int]]:
    adj = [[] for _ in range(n)]
    for idx, (u, v) in enumerate(edges):
        adj[u].append((v, idx))
        adj[v].append((u, idx))

    visited = [False] * n
    tin = [-1] * n
    low = [-1] * n
    bridges = []
    timer = 0

    def dfs(v: int, parent_edge: int = -1):
        nonlocal timer
        visited[v] = True
        tin[v] = low[v] = timer
        timer += 1

        for to, eid in adj[v]:
            if eid == parent_edge:
                continue
            if visited[to]:
                low[v] = min(low[v], tin[to])
            else:
                dfs(to, eid)
                low[v] = min(low[v], low[to])
                if low[to] > tin[v]:
                    bridges.append((v, to))

    for i in range(n):
        if not visited[i]:
            dfs(i)

    return bridges
```

---

## Cây thành phần song liên thông cạnh (Bridge Tree)

Nếu xóa toàn bộ các cầu khỏi đồ thị $G$, đồ thị vỡ thành các **thành phần song liên thông cạnh** (*2-edge-connected components*). Khi nén mỗi thành phần đó thành một đỉnh lớn và nối lại bằng các cạnh cầu, ta thu được một rừng cây gọi là **Bridge Tree** — công cụ cực mạnh để giải các bài toán truy vấn cầu trên đường đi.

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$.
- **Bộ nhớ**: $O(n + m)$.

---

## Bài tập luyện tập

- [UVA 796 - Critical Links](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=737)
- [SPOJ - EC_P (Critical Edges)](https://www.spoj.com/problems/EC_P/)
- [Codeforces - E. Bertown Roads](https://codeforces.com/problemset/problem/118/E)
- [Codeforces - C. Tourist Reform](https://codeforces.com/problemset/problem/732/F)
- [CSES - Necessary Roads](https://cses.fi/problemset/task/2076)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding bridges in a graph in O(N+M)](https://cp-algorithms.com/graph/bridge-searching.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
