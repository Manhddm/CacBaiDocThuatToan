# 0-1 BFS

Cho một đồ thị có trọng số (có hướng hoặc vô hướng) trong đó **trọng số của mọi cạnh chỉ nhận một trong hai giá trị $0$ hoặc $1$**. Ta cần tìm đường đi ngắn nhất từ đỉnh nguồn $s$ đến tất cả các đỉnh còn lại.

Nếu dùng thuật toán Dijkstra với hàng đợi ưu tiên, độ phức tạp là $O((n + m)\log n)$. Với **0-1 BFS**, ta thay hàng đợi ưu tiên bằng một **hàng đợi hai đầu (`deque`)** và giảm độ phức tạp xuống tuyến tính **$O(n + m)$**!

---

## Ý tưởng thuật toán

Xét bất biến của BFS thông thường: tại mọi thời điểm, hàng đợi chỉ chứa tối đa hai mức khoảng cách $k$ và $k + 1$ được sắp tăng dần từ đầu đến cuối.

Khi cạnh có trọng số $w \in \{0, 1\}$, nếu đang xử lý đỉnh $v$ ở đầu `deque` với khoảng cách $d[v]$:
- Nếu cạnh $(v \to u)$ có trọng số **$w = 0$**: khoảng cách mới $d[u] = d[v]$ (bằng đúng mức nhỏ nhất hiện tại!) $\implies$ đẩy $u$ vào **đầu `deque`** (`push_front`).
- Nếu cạnh $(v \to u)$ có trọng số **$w = 1$**: khoảng cách mới $d[u] = d[v] + 1$ $\implies$ đẩy $u$ vào **cuối `deque`** (`push_back`).

### Tính đúng đắn
Bất biến vẫn được bảo toàn tuyệt đối: `deque` **luôn được sắp xếp không giảm theo khoảng cách** và tại mỗi thời điểm chỉ chứa các đỉnh có khoảng cách $k$ hoặc $k + 1$! Do đó đỉnh lấy ra ở đầu `deque` (`pop_front`) luôn là đỉnh có khoảng cách nhỏ nhất giống hệt thuật toán Dijkstra, nhưng không tốn chi phí $O(\log n)$ của heap!

---

## Mở rộng: Dial's Algorithm (Trọng số $w \in \{0, 1, \dots, K\}$)

Khi trọng số cạnh là số nguyên nhỏ từ $0$ đến $K$:
- Thay `deque` bằng một mảng vòng gồm $K + 1$ thùng (*buckets*) `bucket[0..K]`, lưu đỉnh có khoảng cách $d$ vào thùng `bucket[d % (K + 1)]`.
- Độ phức tạp thời gian: **$O(nK + m)$**, rất hiệu quả khi $K$ nhỏ (ví dụ $K \le 10$).

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

const int INF = 1e9;

vector<int> bfs_01(int n, const vector<vector<pair<int, int>>>& adj, int s) {
    vector<int> d(n, INF);
    deque<int> q;

    d[s] = 0;
    q.push_front(s);

    while (!q.empty()) {
        int v = q.front();
        q.pop_front();

        for (auto [u, w] : adj[v]) {
            if (d[v] + w < d[u]) {
                d[u] = d[v] + w;
                if (w == 0) {
                    q.push_front(u);
                } else {
                    q.push_back(u);
                }
            }
        }
    }
    return d;
}
```

### Phiên bản Python

```python
from collections import deque

def bfs_01(n: int, adj: list[list[tuple[int, int]]], s: int) -> list[int]:
    INF = 10**18
    dist = [INF] * n
    dist[s] = 0
    dq = deque([s])

    while dq:
        v = dq.popleft()
        dv = dist[v]
        for u, w in adj[v]:
            nd = dv + w
            if nd < dist[u]:
                dist[u] = nd
                if w == 0:
                    dq.appendleft(u)
                else:
                    dq.append(u)
    return dist
```

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$ — mỗi cạnh $(v \to u)$ chỉ có thể thư giãn thành công tối đa một lần khi $d[v]$ đạt giá trị tối ưu (hoặc đẩy $u$ vào `deque` tối đa 2 lần: 1 lần qua cạnh $1$, 1 lần qua cạnh $0$).
- **Bộ nhớ**: $O(n + m)$.

---

## Bài tập luyện tập

- [SPOJ - KATHTHI](https://www.spoj.com/problems/KATHTHI/)
- [CodeChef - REVERSE (Chef and Reversing)](https://www.codechef.com/problems/REVERSE)
- [Codeforces - B. Labyrinth](https://codeforces.com/contest/1063/problem/B)
- [Codeforces - C. Three States](https://codeforces.com/contest/590/problem/C)
- [AtCoder - ABC176 D: Wizard in Maze](https://atcoder.jp/contests/abc176/tasks/abc176_d)

---

## Tài liệu tham khảo

- [CP-Algorithms — 0-1 BFS](https://cp-algorithms.com/graph/01_bfs.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
