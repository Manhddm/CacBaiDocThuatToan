# Kiểm Tra Đồ Thị Hai Phía (Bipartite Graph Check)

Một đồ thị vô hướng $G = (V, E)$ được gọi là **đồ thị hai phía** (*bipartite graph*) nếu tập đỉnh $V$ có thể chia thành hai tập rời nhau $L$ và $R$ sao cho **mọi cạnh trong $E$ đều nối một đỉnh thuộc $L$ với một đỉnh thuộc $R$** (không có cạnh nào nối hai đỉnh trong cùng một tập).

Tương đương: $G$ có thể được **tô bằng 2 màu** (ví dụ màu `0` và màu `1`) sao cho không có hai đỉnh kề nhau nào trùng màu.

> **Định lý König**: Một đồ thị vô hướng là đồ thị hai phía **khi và chỉ khi** nó **không chứa bất kỳ chu trình độ dài lẻ nào** (chu trình có $1, 3, 5, \dots$ cạnh).

---

## Thuật toán tô 2 màu bằng BFS / DFS — $O(n + m)$

Vì đồ thị có thể có nhiều thành phần liên thông, ta duyệt lần lượt từng đỉnh $i = 0 \dots n-1$:
1. Nếu `side[i] == -1` (chưa tô màu): gán `side[i] = 0` và chạy BFS (hoặc DFS) từ $i$.
2. Khi đang ở đỉnh $v$ và xét đỉnh kề $u$:
   - Nếu `side[u] == -1`: tô màu ngược lại `side[u] = side[v] ^ 1` rồi đẩy $u$ vào hàng đợi.
   - Nếu `side[u] == side[v]`: phát hiện mâu thuẫn (tồn tại chu trình độ dài lẻ!) $\implies$ đồ thị **không phải** đồ thị hai phía!

---

## Cài đặt

### Phiên bản C++ (BFS — Không lo tràn ngăn xếp đệ quy)

```cpp
#include <bits/stdc++.h>
using namespace std;

// Trả về {is_bipartite, side[]} (side[v] ∈ {0, 1})
pair<bool, vector<int>> check_bipartite(int n, const vector<vector<int>>& adj) {
    vector<int> side(n, -1);
    bool is_bipartite = true;
    queue<int> q;

    for (int st = 0; st < n; st++) {
        if (side[st] != -1) continue;
        side[st] = 0;
        q.push(st);

        while (!q.empty()) {
            int v = q.front();
            q.pop();
            for (int u : adj[v]) {
                if (side[u] == -1) {
                    side[u] = side[v] ^ 1;
                    q.push(u);
                } else if (side[u] == side[v]) {
                    is_bipartite = false;
                }
            }
        }
    }
    return {is_bipartite, side};
}
```

### Phiên bản Python

```python
from collections import deque

def check_bipartite(n: int, adj: list[list[int]]) -> tuple[bool, list[int]]:
    side = [-1] * n
    for st in range(n):
        if side[st] != -1:
            continue
        side[st] = 0
        q = deque([st])
        while q:
            v = q.popleft()
            for u in adj[v]:
                if side[u] == -1:
                    side[u] = side[v] ^ 1
                    q.append(u)
                elif side[u] == side[v]:
                    return False, side
    return True, side
```

---

## Biến thể nâng cao: Kiểm tra đồ thị hai phía trực tuyến bằng DSU

Khi các cạnh được thêm dần (*online*), ta có thể kiểm tra đồ thị vẫn là hai phía trong $O(\alpha(n))$ mỗi cạnh bằng một trong hai cách:
1. **DSU có độ dài chẵn/lẻ**: mỗi đỉnh lưu cặp `(parent, parity)` biểu thị chênh lệch màu $\bmod 2$ tới cha.
2. **Nhân đôi đỉnh (2-DSU)**: mỗi đỉnh $v$ tách thành hai bản sao `v` (màu 0) và `v + n` (màu 1). Khi thêm cạnh $(u, v)$, hợp nhất `unite(u, v + n)` và `unite(u + n, v)`. Đồ thị mất tính hai phía ngay khi `find(u) == find(u + n)`!

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$.
- **Bộ nhớ**: $O(n)$.

---

## Bài tập luyện tập

- [CSES - Building Teams](https://cses.fi/problemset/task/1668)
- [SPOJ - BUGLIFE (A Bug's Life)](https://www.spoj.com/problems/BUGLIFE/)
- [Codeforces - C. NP-Hard Problem](https://codeforces.com/problemset/problem/687/A)
- [Codeforces - F. Graph Without Long Directed Paths](https://codeforces.com/problemset/problem/1144/F)

---

## Tài liệu tham khảo

- [CP-Algorithms — Check whether a graph is bipartite](https://cp-algorithms.com/graph/bipartite-check.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
