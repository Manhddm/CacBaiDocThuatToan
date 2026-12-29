# Tìm Thành Phần Liên Thông (Connected Components)

Cho một đồ thị vô hướng $G = (V, E)$ gồm $n$ đỉnh và $m$ cạnh. Một **thành phần liên thông** là một tập con tối đại các đỉnh sao cho giữa hai đỉnh bất kỳ trong tập con đó đều tồn tại ít nhất một đường đi nối chúng.

Bài toán đặt ra là phân hoạch tập đỉnh $V$ thành tất cả các thành phần liên thông rời nhau (hoặc đếm số lượng thành phần liên thông và gán nhãn thành phần cho mỗi đỉnh).

---

## Thuật toán (DFS / BFS)

Ý tưởng cực kỳ trực quan:
1. Khởi tạo mảng `used[0..n-1] = false` (chưa đỉnh nào được thăm).
2. Duyệt từng đỉnh $i$ từ $0$ đến $n - 1$:
   - Nếu `used[i] == false`: đỉnh $i$ mở đầu một thành phần liên thông mới.
   - Gọi `dfs(i)` (hoặc `bfs(i)`) để thăm toàn bộ các đỉnh đi tới được từ $i$ và thu thập chúng vào danh sách `comp`.
   - Lưu `comp` (hoặc gán `comp_id[v] = current_id` cho mọi đỉnh $v \in \text{comp}$).

Vì mỗi đỉnh được thăm đúng $1$ lần trong suốt quá trình chạy, tổng thời gian thực thi vẫn chỉ là tuyến tính **$O(n + m)$**.

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<bool> used;
vector<int> comp;

void dfs(int v) {
    used[v] = true;
    comp.push_back(v);
    for (int u : adj[v]) {
        if (!used[u]) {
            dfs(u);
        }
    }
}

vector<vector<int>> find_connected_components(int n) {
    used.assign(n, false);
    vector<vector<int>> all_comps;

    for (int i = 0; i < n; i++) {
        if (!used[i]) {
            comp.clear();
            dfs(i);
            all_comps.push_back(comp);
        }
    }
    return all_comps;
}
```

### Phiên bản Python

```python
from collections import deque

def find_connected_components(n: int, adj: list[list[int]]) -> list[list[int]]:
    used = [False] * n
    components = []

    for start in range(n):
        if used[start]:
            continue
        comp = []
        q = deque([start])
        used[start] = True
        while q:
            v = q.popleft()
            comp.append(v)
            for u in adj[v]:
                if not used[u]:
                    used[u] = True
                    q.append(u)
        components.append(comp)

    return components
```

---

## Biến thể: Thành phần liên thông trên đồ thị bù (Complement Graph)

Một bài toán rất hay gặp trong thi đấu: cho đồ thị vô hướng $G$ gồm $n \le 2 \cdot 10^5$ đỉnh và $m$ cạnh bị **cấm**; hai đỉnh $u, v$ có cạnh nối trong đồ thị bù $\overline{G}$ khi và chỉ khi $(u, v) \notin E(G)$. Cần tìm tất cả thành phần liên thông của $\overline{G}$ mà không dựng $O(n^2)$ cạnh!

**Ý tưởng $O((n + m)\log n)$**:
- Duy trì một `set<int> unvisited` chứa tất cả các đỉnh chưa thăm.
- Khi lấy đỉnh $v$ từ hàng đợi BFS, duyệt qua các đỉnh `u` trong `unvisited`:
  - Nếu $(v, u) \notin E(G)$: xóa `u` khỏi `unvisited` và đẩy `u` vào hàng đợi.
  - Nếu $(v, u) \in E(G)$: bỏ qua.
- Tổng số lần bỏ qua không vượt quá $2m$, và mỗi đỉnh bị xóa khỏi `unvisited` đúng $1$ lần nên tổng độ phức tạp là $O((n + m)\log n)$!

---

## Độ phức tạp

| Cách tiếp cận | Thời gian | Bộ nhớ | Ghi chú |
|---|---|---|---|
| DFS / BFS | $O(n + m)$ | $O(n + m)$ | Tốt nhất cho đồ thị tĩnh |
| Disjoint Set Union (DSU) | $O(m\,\alpha(n))$ | $O(n)$ | Tốt khi thêm cạnh trực tuyến |

---

## Bài tập luyện tập

- [SPOJ - CCOMPS (Count Components)](https://www.spoj.com/problems/CCOMPS/)
- [CSES - Building Roads](https://cses.fi/problemset/task/1666)
- [Codeforces - E. Connected Components? (Đồ thị bù)](https://codeforces.com/contest/920/problem/E)
- [Codeforces - C. News Distribution](https://codeforces.com/problemset/problem/1167/C)

---

## Tài liệu tham khảo

- [CP-Algorithms — Search for connected components in a graph](https://cp-algorithms.com/graph/search-for-connected-components.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
