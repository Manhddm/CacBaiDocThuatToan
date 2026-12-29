# Tìm Đỉnh Khớp Trong Đồ Thị (Articulation Points / Cutpoints)

Cho đồ thị vô hướng $G = (V, E)$ gồm $n$ đỉnh và $m$ cạnh. Một đỉnh $v \in V$ được gọi là **đỉnh khớp** (*articulation point* hoặc *cut vertex*) nếu việc xóa bỏ đỉnh $v$ cùng tất cả các cạnh liên thuộc với nó làm **tăng số thành phần liên thông** của đồ thị.

Tương tự bài toán tìm cầu, thuật toán **Tarjan** trên cây DFS tìm toàn bộ các đỉnh khớp của đồ thị trong thời gian tuyến tính **$O(n + m)$**.

---

## Ý tưởng thuật toán

Ta xây dựng cây DFS với hai mảng `tin[v]` (thời điểm thăm đỉnh $v$) và `low[v]` (thời điểm `tin` nhỏ nhất có thể vươn tới từ cây con gốc $v$ qua tối đa một cạnh ngược).

Khi xét một đỉnh $v$ trên cây DFS, ta chia làm **hai trường hợp**:

### Trường hợp 1: $v$ KHÔNG phải là gốc của cây DFS (`p != -1`)
Đỉnh $v$ là đỉnh khớp **khi và chỉ khi** $v$ có ít nhất một con trực tiếp $\text{to}$ trên cây DFS sao cho cây con gốc $\text{to}$ **không có cạnh ngược nào vượt lên tổ tiên thực sự của $v$**:
$$\text{low}[\text{to}] \ge \text{tin}[v]$$

> **Phân biệt tinh tế giữa Cầu và Đỉnh Khớp**:
> - Với **cầu**: cần dấu lớn hơn nghiêm ngặt $\text{low}[\text{to}] > \text{tin}[v]$.
> - Với **đỉnh khớp**: cần dấu $\text{low}[\text{to}] \ge \text{tin}[v]$! Vì dù cây con $\text{to}$ có cạnh ngược nối đúng về $v$ (tức $\text{low}[\text{to}] = \text{tin}[v]$), khi ta **xóa đỉnh $v$**, cạnh ngược đó cũng biến mất theo $v$ và cây con $\text{to}$ vẫn bị tách rời khỏi phần còn lại!

### Trường hợp 2: $v$ LÀ gốc của cây DFS (`p == -1`)
Điều kiện $\text{low}[\text{to}] \ge \text{tin}[v]$ luôn đúng với mọi con của gốc (vì gốc có `tin` nhỏ nhất!). Thay vào đó, gốc $v$ là đỉnh khớp **khi và chỉ khi** nó có **từ $2$ con trực tiếp trở lên trên cây DFS** (`children > 1`).

Thật vậy: vì đồ thị vô hướng không có cạnh chéo trên cây DFS, các nhánh con khác nhau của gốc hoàn toàn không có cạnh nối trực tiếp với nhau — xóa gốc lập tức tách chúng thành các thành phần liên thông riêng biệt.

---

## Lưu ý tránh báo trùng đỉnh khớp

Một đỉnh $v$ có thể có nhiều con trực tiếp $\text{to}$ cùng thỏa mãn $\text{low}[\text{to}] \ge \text{tin}[v]$. Do đó hãy đánh dấu vào mảng `is_cutpoint[v] = true` thay vì đẩy trực tiếp vào `vector` để mỗi đỉnh khớp chỉ xuất hiện đúng $1$ lần.

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

int n, timer_cnt;
vector<vector<int>> adj;
vector<bool> visited, is_cutpoint;
vector<int> tin, low;

void dfs(int v, int p = -1) {
    visited[v] = true;
    tin[v] = low[v] = timer_cnt++;
    int children = 0;

    for (int to : adj[v]) {
        if (to == p) continue;
        if (visited[to]) {
            low[v] = min(low[v], tin[to]);
        } else {
            dfs(to, v);
            low[v] = min(low[v], low[to]);
            if (low[to] >= tin[v] && p != -1) {
                is_cutpoint[v] = true;
            }
            ++children;
        }
    }

    if (p == -1 && children > 1) {
        is_cutpoint[v] = true;
    }
}

vector<int> find_cutpoints() {
    timer_cnt = 0;
    visited.assign(n, false);
    is_cutpoint.assign(n, false);
    tin.assign(n, -1);
    low.assign(n, -1);

    for (int i = 0; i < n; i++) {
        if (!visited[i]) dfs(i);
    }

    vector<int> res;
    for (int i = 0; i < n; i++) {
        if (is_cutpoint[i]) res.push_back(i);
    }
    return res;
}
```

### Phiên bản Python

```python
import sys
sys.setrecursionlimit(300000)

def find_cutpoints(n: int, adj: list[list[int]]) -> list[int]:
    visited = [False] * n
    is_cut = [False] * n
    tin = [-1] * n
    low = [-1] * n
    timer = 0

    def dfs(v: int, p: int = -1):
        nonlocal timer
        visited[v] = True
        tin[v] = low[v] = timer
        timer += 1
        children = 0

        for to in adj[v]:
            if to == p:
                continue
            if visited[to]:
                low[v] = min(low[v], tin[to])
            else:
                dfs(to, v)
                low[v] = min(low[v], low[to])
                if low[to] >= tin[v] and p != -1:
                    is_cut[v] = True
                children += 1

        if p == -1 and children > 1:
            is_cut[v] = True

    for i in range(n):
        if not visited[i]:
            dfs(i)

    return [i for i, flag in enumerate(is_cut) if flag]
```

---

## Mở rộng: Cây Khối-Khớp (Block-Cut Tree)

Tương tự như Bridge Tree cho cạnh cầu, nếu gom các **thành phần song liên thông đỉnh** (*biconnected components / blocks*) thành các nút khối và nối chúng với các đỉnh khớp tương ứng, ta thu được **Block-Cut Tree** — một cây giúp trả lời câu hỏi: *"Đỉnh $c$ có bắt buộc nằm trên mọi đường đi đơn từ $u$ đến $v$ không?"* trong $O(\log n)$ bằng LCA!

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$.
- **Bộ nhớ**: $O(n + m)$.

---

## Bài tập luyện tập

- [SPOJ - SUBMERGE (Submerging Islands)](https://www.spoj.com/problems/SUBMERGE/)
- [UVA 315 - Network](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=251)
- [UVA 10199 - Tourist Guide](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1140)
- [CSES - Necessary Cities](https://cses.fi/problemset/task/2077)
- [Codeforces - C. Bertown Subway / Block-Cut Tree](https://codeforces.com/problemset/problem/487/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding articulation points in a graph in O(N+M)](https://cp-algorithms.com/graph/cutpoints.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
