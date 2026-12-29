# Thành Phần Liên Thông Mạnh (SCC) & Đồ Thị Cô Đặc

Cho đồ thị **có hướng** $G = (V, E)$. Một tập con các đỉnh $C \subseteq V$ được gọi là **thành phần liên thông mạnh** (*Strongly Connected Component — SCC*) nếu:
1. Với mọi cặp đỉnh $u, v \in C$, tồn tại đường đi có hướng từ $u$ tới $v$ **và** đường đi có hướng từ $v$ tới $u$.
2. $C$ là tập tối đại (không thể thêm đỉnh nào khác mà vẫn giữ tính chất trên).

### Đồ thị cô đặc (Condensation Graph)
Nếu co mỗi SCC thành một đỉnh duy nhất và giữ lại các cạnh có hướng nối giữa hai SCC khác nhau, ta thu được **đồ thị cô đặc** $G^{\text{SCC}}$.

**Định lý quan trọng**: Đồ thị cô đặc $G^{\text{SCC}}$ **luôn là một đồ thị có hướng không chu trình (DAG)**! (Bởi nếu tồn tại chu trình giữa các SCC, tất cả các SCC trên chu trình đó đã gộp thành một SCC duy nhất).

---

## Thuật toán Kosaraju — $O(n + m)$

Thuật toán **Kosaraju** sử dụng đúng **2 lượt DFS** (một lượt trên đồ thị gốc $G$ và một lượt trên đồ thị chuyển vị $G^T$ — đảo chiều mọi cạnh):

### Các bước thực hiện
1. **Lượt DFS thứ nhất trên $G$**: Duyệt toàn bộ đồ thị và ghi nhận các đỉnh theo **thứ tự thời điểm thoát (`tout`) tăng dần** vào danh sách `order`.
2. **Đảo chiều mọi cạnh** để thu được đồ thị chuyển vị $G^T$.
3. **Lượt DFS thứ hai trên $G^T$**: Duyệt các đỉnh theo **thứ tự ngược của `order`** (từ đỉnh có `tout` lớn nhất về nhỏ nhất). Mỗi lần gặp đỉnh $v$ chưa thăm, chạy DFS từ $v$ trên $G^T$ — toàn bộ các đỉnh thăm được chính là **một SCC hoàn chỉnh**!

### Tại sao thuật toán Kosaraju đúng?

Xét hai SCC khác nhau $C_1$ và $C_2$ có cạnh nối $C_1 \to C_2$ trong đồ thị cô đặc $G^{\text{SCC}}$. Gọi $\text{tout}(C) = \max_{v \in C} \text{tout}[v]$. Ta luôn có bổ đề:
$$\text{tout}(C_1) > \text{tout}(C_2)$$

Thật vậy:
- Nếu DFS chạm $C_1$ trước $C_2$: DFS sẽ đi sang và duyệt xong toàn bộ $C_2$ trước khi thoát khỏi đỉnh đầu tiên của $C_1$.
- Nếu DFS chạm $C_2$ trước $C_1$: vì không có đường quay về $C_1$ (do $G^{\text{SCC}}$ là DAG), DFS sẽ duyệt xong toàn bộ $C_2$ trước khi bắt đầu thăm $C_1$.

Hệ quả: Đỉnh có `tout` lớn nhất chắc chắn nằm trong một **SCC nguồn** (bậc vào bằng $0$ trên $G^{\text{SCC}}$). Khi đảo chiều mọi cạnh thành $G^T$, SCC nguồn đó trở thành **SCC đích** (bậc ra bằng $0$ trên $(G^T)^{\text{SCC}}$) — nên DFS từ đỉnh đó trên $G^T$ không thể "tràn" sang bất kỳ SCC nào khác mà chỉ gói gọn đúng trong SCC của nó!

Hơn nữa, thứ tự các SCC được tìm thấy bởi Kosaraju **chính là một thứ tự tô-pô** của đồ thị cô đặc $G^{\text{SCC}}$!

---

## Cài đặt

### Phiên bản C++ (Kosaraju + Xây dựng Đồ thị cô đặc DAG)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SccResult {
    int num_scc;
    vector<int> comp_id;            // comp_id[v] = chỉ số SCC của đỉnh v (0..num_scc-1)
    vector<vector<int>> components; // Danh sách đỉnh của từng SCC
    vector<vector<int>> dag;        // Đồ thị cô đặc (DAG) theo thứ tự tô-pô
};

SccResult kosaraju_scc(int n, const vector<vector<int>>& adj) {
    vector<vector<int>> adj_rev(n);
    for (int u = 0; u < n; u++) {
        for (int v : adj[u]) {
            adj_rev[v].push_back(u);
        }
    }

    vector<bool> used(n, false);
    vector<int> order;
    order.reserve(n);

    function<void(int)> dfs1 = [&](int v) {
        used[v] = true;
        for (int u : adj[v]) {
            if (!used[u]) dfs1(u);
        }
        order.push_back(v);
    };

    for (int i = 0; i < n; i++) {
        if (!used[i]) dfs1(i);
    }

    vector<int> comp_id(n, -1);
    vector<vector<int>> components;

    function<void(int, int)> dfs2 = [&](int v, int cid) {
        comp_id[v] = cid;
        components[cid].push_back(v);
        for (int u : adj_rev[v]) {
            if (comp_id[u] == -1) dfs2(u, cid);
        }
    };

    reverse(order.begin(), order.end());
    for (int v : order) {
        if (comp_id[v] == -1) {
            int cid = (int)components.size();
            components.emplace_back();
            dfs2(v, cid);
        }
    }

    int k = (int)components.size();
    vector<vector<int>> dag(k);
    for (int u = 0; u < n; u++) {
        for (int v : adj[u]) {
            if (comp_id[u] != comp_id[v]) {
                dag[comp_id[u]].push_back(comp_id[v]);
            }
        }
    }
    // Loại bỏ đa cạnh trong đồ thị cô đặc
    for (int i = 0; i < k; i++) {
        sort(dag[i].begin(), dag[i].end());
        dag[i].erase(unique(dag[i].begin(), dag[i].end()), dag[i].end());
    }

    return {k, comp_id, components, dag};
}
```

### Phiên bản Python (Thuật toán Tarjan 1 lượt DFS — nhanh hơn trong Python)

```python
import sys
sys.setrecursionlimit(300000)

def tarjan_scc(n: int, adj: list[list[int]]):
    """Tìm tất cả SCC bằng thuật toán Tarjan trong 1 lượt DFS."""
    tin = [-1] * n
    low = [0] * n
    on_stack = [False] * n
    st = []
    comp_id = [-1] * n
    components = []
    timer = 0

    def dfs(v: int):
        nonlocal timer
        tin[v] = low[v] = timer
        timer += 1
        st.append(v)
        on_stack[v] = True

        for u in adj[v]:
            if tin[u] == -1:
                dfs(u)
                low[v] = min(low[v], low[u])
            elif on_stack[u]:
                low[v] = min(low[v], tin[u])

        if low[v] == tin[v]:
            cid = len(components)
            comp = []
            while True:
                w = st.pop()
                on_stack[w] = False
                comp_id[w] = cid
                comp.append(w)
                if w == v:
                    break
            components.append(comp)

    for i in range(n):
        if tin[i] == -1:
            dfs(i)

    # Lưu ý: Tarjan sinh SCC theo thứ tự tô-pô ngược
    return comp_id, components
```

---

## So sánh Kosaraju và Tarjan

| Tiêu chí | Kosaraju | Tarjan |
|---|---|---|
| Độ phức tạp thời gian | $O(n + m)$ | $O(n + m)$ |
| Số lượt DFS | 2 lượt (cần dựng đồ thị ngược $G^T$) | 1 lượt duy nhất |
| Thứ tự SCC sinh ra | Đúng thứ tự tô-pô xuôi | Thứ tự tô-pô ngược |
| Độ dễ cài đặt | Rất dễ hiểu, khó nhầm | Ngắn gọn, hằng số nhỏ hơn |

---

## Ứng dụng phổ biến

- **Quy hoạch động trên đồ thị có hướng bất kỳ**: Co các SCC thành DAG rồi chạy DP trên DAG (ví dụ: tìm đường đi thu thập tổng tiền xu lớn nhất khi được đi lặp lại đỉnh).
- **Bài toán 2-SAT**: Giải hệ điều kiện logic trong $O(n + m)$ nhờ đồ thị kéo theo và SCC.
- **Tăng cường tính liên thông mạnh**: Số cạnh tối thiểu cần thêm để một đồ thị có hướng thành liên thông mạnh là $\max(\text{số SCC bậc vào } 0,\ \text{số SCC bậc ra } 0)$ (khi số SCC $> 1$).

---

## Bài tập luyện tập

- [CSES - Flight Routes Check](https://cses.fi/problemset/task/1682)
- [CSES - Planets and Kingdoms](https://cses.fi/problemset/task/1683)
- [CSES - Coin Collector (SCC + DAG DP)](https://cses.fi/problemset/task/1686)
- [Codeforces - C. Checkposts](https://codeforces.com/problemset/problem/427/C)
- [SPOJ - CAPCITY (Capital City)](https://www.spoj.com/problems/CAPCITY/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Strongly Connected Components and Condensation Graph](https://cp-algorithms.com/graph/strongly-connected-components.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
