# Thuật Toán D'Esopo–Pape

**Thuật toán D'Esopo–Pape** là một thuật toán tìm đường đi ngắn nhất từ một nguồn $s$ (hỗ trợ cả cạnh trọng số âm, miễn là không có chu trình âm). Ý tưởng của nó rất giống SPFA nhưng sử dụng **hàng đợi hai đầu (`deque`)** với quy tắc ưu tiên xử lý lại các đỉnh từng bị loại khỏi hàng đợi.

Trong thực tế, trên hầu hết đồ thị thưa, đồ thị đường phố và đặc biệt là **đồ thị luồng chi phí cực tiểu (Min-Cost Flow)**, D'Esopo–Pape thường chạy **nhanh hơn cả Dijkstra lẫn SPFA**!

---

## Ý tưởng thuật toán

Thuật toán chia các đỉnh của đồ thị thành **3 tập hợp** (lưu bằng mảng `m[v] \in \{0, 1, 2\}`):
- `m[v] == 2`: Đỉnh **chưa từng** được đưa vào hàng đợi (chưa được khám phá).
- `m[v] == 1`: Đỉnh **đang nằm trong hàng đợi `deque`**.
- `m[v] == 0`: Đỉnh **đã từng** nằm trong hàng đợi và đã được lấy ra xử lý.

### Quy tắc cập nhật hàng đợi hai đầu
1. Ban đầu `d[s] = 0`, `m[s] = 1`, đẩy `s` vào `deque`; mọi đỉnh khác có `d[v] = +∞`, `m[v] = 2`.
2. Ở mỗi bước, lấy đỉnh `u` ở **đầu `deque`** (`pop_front`), đánh dấu `m[u] = 0`.
3. Duyệt mọi cạnh $(u \to v, w)$. Nếu $d[u] + w < d[v]$:
   - Cập nhật $d[v] = d[u] + w$, `p[v] = u`.
   - Nếu `m[v] == 2` (lần đầu phát hiện $v$): đánh dấu `m[v] = 1` và đẩy $v$ vào **cuối `deque`** (`push_back`).
   - Nếu `m[v] == 0` ($v$ đã từng được xử lý trước đây nhưng vừa tìm được đường ngắn hơn): đánh dấu `m[v] = 1` và đẩy $v$ vào **đầu `deque`** (`push_front`)!

### Trực giác đằng sau quy tắc `push_front`
Khi một đỉnh `v` từng được xử lý trước đó bị giảm khoảng cách `d[v]`, rất nhiều đỉnh phía sau `v` đã được tính dựa trên giá trị cũ (quá lớn) của `d[v]`. Bằng cách đẩy `v` ngay lên **đầu hàng đợi**, ta lan truyền ngay giá trị mới tối ưu hơn cho cây con phía sau `v` trước khi lãng phí công sức mở rộng các nhánh cũ!

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

pair<vector<long long>, vector<int>> desopo_pape(
    int n,
    const vector<vector<pair<int, int>>>& adj,
    int s
) {
    vector<long long> d(n, INF);
    vector<int> p(n, -1);
    vector<int> m(n, 2); // 2: chưa thăm, 1: trong deque, 0: đã lấy ra
    deque<int> q;

    d[s] = 0;
    m[s] = 1;
    q.push_back(s);

    while (!q.empty()) {
        int u = q.front();
        q.pop_front();
        m[u] = 0;

        for (auto [v, w] : adj[u]) {
            if (d[u] + w < d[v]) {
                d[v] = d[u] + w;
                p[v] = u;
                if (m[v] == 2) {
                    m[v] = 1;
                    q.push_back(v);
                } else if (m[v] == 0) {
                    m[v] = 1;
                    q.push_front(v);
                }
            }
        }
    }
    return {d, p};
}
```

### Phiên bản Python

```python
from collections import deque

def desopo_pape(n: int, adj: list[list[tuple[int, int]]], s: int):
    INF = 10**18
    dist = [INF] * n
    parent = [-1] * n
    state = [2] * n  # 2: chưa thăm, 1: đang trong deque, 0: đã từng xử lý
    dq = deque([s])
    dist[s] = 0
    state[s] = 1

    while dq:
        u = dq.popleft()
        state[u] = 0
        du = dist[u]
        for v, w in adj[u]:
            if du + w < dist[v]:
                dist[v] = du + w
                parent[v] = u
                if state[v] == 2:
                    state[v] = 1
                    dq.append(v)
                elif state[v] == 0:
                    state[v] = 1
                    dq.appendleft(v)

    return dist, parent
```

---

## Cảnh báo quan trọng về độ phức tạp

- **Trung bình / Thực tế**: Rất nhanh trên đồ thị thực tế, đồ thị lưới, và mạng Min-Cost Flow.
- **Trường hợp xấu nhất**: Có thể bị xây bộ test đối kháng khiến độ phức tạp lên đến **hàm mũ** $\Omega(2^n)$ (theo chứng minh của Kershenbaum & Shier)!
- **Khuyến nghị thi đấu**:
  - Với đồ thị trọng số không âm: luôn ưu tiên **Dijkstra** ($O((n+m)\log n)$ đảm bảo tuyệt đối).
  - Với Min-Cost Flow hoặc đồ thị có cạnh âm cần tốc độ: có thể dùng Dijkstra kết hợp **Johnson Potentials** để luôn giữ độ phức tạp đa thức an toàn, chỉ dùng D'Esopo–Pape khi biết chắc không có test phá thuật toán.

---

## Bài tập luyện tập

- [CSES - Shortest Routes I](https://cses.fi/problemset/task/1671)
- [SPOJ - EZDIJKST](https://www.spoj.com/problems/EZDIJKST/)

---

## Tài liệu tham khảo

- [CP-Algorithms — D'Esopo-Pape algorithm](https://cp-algorithms.com/graph/desopo_pape.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
