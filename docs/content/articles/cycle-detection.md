# Kiểm Tra Tính Phi Chu Trình & Tìm Chu Trình (Cycle Detection)

Cho một đồ thị (có hướng hoặc vô hướng) gồm $n$ đỉnh và $m$ cạnh. Ta cần kiểm tra xem đồ thị có **chu trình** hay không (tức kiểm tra tính phi chu trình — *acyclicity*), và nếu có, **khôi phục cụ thể danh sách các đỉnh tạo nên một chu trình**.

Thuật toán DFS giải quyết gọn gàng cả hai trường hợp trong thời gian tuyến tính **$O(n + m)$**.

---

## 1. Đồ thị có hướng (Dùng 3 màu Trắng / Xám / Đen)

Ta tô màu các đỉnh trong quá trình DFS:
- `color[v] == 0` (**Trắng**): đỉnh chưa được thăm.
- `color[v] == 1` (**Xám**): đỉnh đang nằm trên ngăn xếp đệ quy hiện tại (đã vào nhưng chưa thoát).
- `color[v] == 2` (**Đen**): đỉnh đã thăm xong hoàn toàn.

Khi đang ở đỉnh $v$ (màu xám) và xét cạnh $v \to u$:
- Nếu `color[u] == 1` (gặp một đỉnh đang xám — tức **cạnh ngược** nối về tổ tiên trên ngăn xếp hiện tại): **chắc chắn có chu trình** bắt đầu từ `u` đến `v` rồi quay lại `u`!
- Nếu `color[u] == 2`: bỏ qua (đây chỉ là cạnh xuôi hoặc cạnh chéo, **không tạo chu trình**!).
- Nếu `color[u] == 0`: đặt `parent[u] = v` và gọi đệ quy `dfs(u)`.

> **Lưu ý quan trọng**: Với đồ thị có hướng, dùng 2 trạng thái `visited = true/false` là **SAI** (vì cạnh chéo sang nhánh đã thăm xong không tạo chu trình). Bắt buộc phải dùng **3 màu**!

---

## 2. Đồ thị vô hướng (Dùng 2 màu + bỏ qua đỉnh cha)

Với đồ thị vô hướng không có đa cạnh hay khuyên:
- Chỉ cần 2 trạng thái `visited[v]` và truyền đỉnh cha `par` vào DFS.
- Nếu từ $v$ gặp đỉnh kề `u != par` mà `visited[u] == true`: đó là một cạnh ngược tạo thành chu trình!
- Nếu đồ thị có thể có **đa cạnh** (2 cạnh nối cùng $(u, v)$ đã là chu trình độ dài $2$) hoặc **khuyên** $(v, v)$: chỉ cần kiểm tra theo `parent_edge_id` thay vì đỉnh cha `par`.

---

## Cài đặt

### Phiên bản C++ (Đồ thị có hướng & Đồ thị vô hướng)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Tìm một chu trình trên ĐỒ THỊ CÓ HƯỚNG — O(n + m)
vector<int> find_cycle_directed(int n, const vector<vector<int>>& adj) {
    vector<int> color(n, 0), parent(n, -1);
    int cycle_start = -1, cycle_end = -1;

    function<bool(int)> dfs = [&](int v) -> bool {
        color[v] = 1;
        for (int u : adj[v]) {
            if (color[u] == 0) {
                parent[u] = v;
                if (dfs(u)) return true;
            } else if (color[u] == 1) {
                cycle_end = v;
                cycle_start = u;
                return true;
            }
        }
        color[v] = 2;
        return false;
    };

    for (int v = 0; v < n; v++) {
        if (color[v] == 0 && dfs(v)) break;
    }

    if (cycle_start == -1) return {};
    vector<int> cycle;
    cycle.push_back(cycle_start);
    for (int v = cycle_end; v != cycle_start; v = parent[v]) {
        cycle.push_back(v);
    }
    cycle.push_back(cycle_start);
    reverse(cycle.begin(), cycle.end());
    return cycle;
}

// 2. Tìm một chu trình trên ĐỒ THỊ VÔ HƯỚNG (đơn đồ thị) — O(n + m)
vector<int> find_cycle_undirected(int n, const vector<vector<int>>& adj) {
    vector<bool> visited(n, false);
    vector<int> parent(n, -1);
    int cycle_start = -1, cycle_end = -1;

    function<bool(int, int)> dfs = [&](int v, int par) -> bool {
        visited[v] = true;
        for (int u : adj[v]) {
            if (u == par) continue;
            if (visited[u]) {
                cycle_end = v;
                cycle_start = u;
                return true;
            }
            parent[u] = v;
            if (dfs(u, v)) return true;
        }
        return false;
    };

    for (int v = 0; v < n; v++) {
        if (!visited[v] && dfs(v, -1)) break;
    }

    if (cycle_start == -1) return {};
    vector<int> cycle;
    cycle.push_back(cycle_start);
    for (int v = cycle_end; v != cycle_start; v = parent[v]) {
        cycle.push_back(v);
    }
    cycle.push_back(cycle_start);
    reverse(cycle.begin(), cycle.end());
    return cycle;
}
```

### Phiên bản Python

```python
import sys
sys.setrecursionlimit(300000)

def find_cycle_directed(n: int, adj: list[list[int]]) -> list[int]:
    color = [0] * n
    parent = [-1] * n
    start = end = -1

    def dfs(v: int) -> bool:
        nonlocal start, end
        color[v] = 1
        for u in adj[v]:
            if color[u] == 0:
                parent[u] = v
                if dfs(u):
                    return True
            elif color[u] == 1:
                start, end = u, v
                return True
        color[v] = 2
        return False

    for i in range(n):
        if color[i] == 0 and dfs(i):
            break

    if start == -1:
        return []
    cycle = [start]
    cur = end
    while cur != start:
        cycle.append(cur)
        cur = parent[cur]
    cycle.append(start)
    cycle.reverse()
    return cycle
```

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$.
- **Bộ nhớ**: $O(n)$.

---

## Bài tập luyện tập

- [CSES - Round Trip (Đồ thị vô hướng)](https://cses.fi/problemset/task/1669)
- [CSES - Round Trip II (Đồ thị có hướng)](https://cses.fi/problemset/task/1678)
- [Codeforces - D. Almost Acyclic Graph](https://codeforces.com/problemset/problem/915/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Checking a graph for acyclicity and finding a cycle in O(M)](https://cp-algorithms.com/graph/finding-cycle.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
