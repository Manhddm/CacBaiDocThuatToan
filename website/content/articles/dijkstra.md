# Thuật Toán Dijkstra

Cho đồ thị có hướng (hoặc vô hướng) có trọng số **không âm** ($w(u, v) \ge 0$) gồm $n$ đỉnh và $m$ cạnh, cùng một đỉnh nguồn $s$. **Thuật toán Dijkstra** tìm độ dài đường đi ngắn nhất (và truy vết đường đi) từ $s$ đến tất cả các đỉnh còn lại trong đồ thị.

> **Điều kiện bắt buộc**: Mọi trọng số cạnh phải **không âm** ($w \ge 0$). Nếu đồ thị có cạnh trọng số âm, thuật toán Dijkstra có thể cho kết quả sai (hãy dùng Bellman–Ford thay thế).

---

## Ý tưởng thuật toán

Ta duy trì mảng khoảng cách tạm thời `d[v]` (khởi tạo `d[s] = 0` và `d[v] = +∞` với $v \ne s$) cùng tập các đỉnh đã cố định khoảng cách tối ưu (mảng `used[]`).

Lặp tối đa $n$ lần:
1. Chọn đỉnh chưa được cố định $v$ có giá trị `d[v]` **nhỏ nhất**. Nếu `d[v] = +∞`, dừng lại.
2. Đánh dấu `used[v] = true` (kể từ đây `d[v]` chắc chắn đã là khoảng cách ngắn nhất thực sự từ $s$ đến $v$).
3. **Thư giãn (relax)** mọi cạnh đi ra $(v, u)$ có trọng số $w$:
   $$\text{Nếu } d[v] + w < d[u] \implies d[u] = d[v] + w,\quad p[u] = v$$

### Chứng minh tính đúng đắn

Giả sử tại bước chọn đỉnh $v$ có `d[v]` nhỏ nhất trong tập chưa cố định, mọi đỉnh đã cố định trước đó đều đã có khoảng cách đúng. Nếu tồn tại đường đi $P$ từ $s$ đến $v$ ngắn hơn `d[v]`, gọi $(x, y)$ là cạnh đầu tiên trên $P$ rời khỏi tập đỉnh đã cố định ($x$ đã cố định, $y$ chưa cố định).
- Vì $x$ đã cố định và đã thư giãn cạnh $(x, y)$, ta có $d[y] \le d[x] + w(x, y) = \text{len}(P_{s \to y})$.
- Vì mọi trọng số đều **không âm**, $\text{len}(P_{s \to y}) \le \text{len}(P) < d[v]$.
- Suy ra $d[y] < d[v]$ — mâu thuẫn với việc ta đã chọn $v$ có `d[v]` nhỏ nhất!

---

## Hai cách cài đặt theo mật độ đồ thị

### 1. Đồ thị dày ($m \approx n^2$) — $O(n^2 + m)$
Dùng vòng lặp đơn giản duyệt toàn bộ $n$ đỉnh để tìm đỉnh có `d[v]` nhỏ nhất. Không cần cấu trúc hàng đợi ưu tiên, chạy nhanh hơn cả phiên bản heap khi $m$ gần $n^2$!

### 2. Đồ thị thưa ($m \ll n^2$) — $O((n + m)\log n)$
Dùng **hàng đợi ưu tiên (`priority_queue` min-heap)** (hoặc `std::set`) để lấy đỉnh có `d[v]` nhỏ nhất trong $O(\log n)$.
- Với `priority_queue` (lazy deletion): khi cập nhật `d[u]`, cứ đẩy cặp `{d[u], u}` mới vào heap. Khi lấy `{d_v, v}` ra khỏi heap, nếu `d_v != d[v]` (bản sao cũ đã lỗi thời) thì bỏ qua ngay!
- Trong thực tế, `priority_queue` với lazy deletion chạy nhanh hơn `std::set` đáng kể nhờ hằng số thấp và thân thiện với bộ nhớ đệm (cache).

---

## Cài đặt

### Phiên bản C++ (Đồ thị thưa — `priority_queue`, $O((n + m)\log n)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

struct DijkstraResult {
    vector<long long> dist;
    vector<int> parent;
};

DijkstraResult dijkstra(int n, const vector<vector<pair<int, int>>>& adj, int s) {
    vector<long long> d(n, INF);
    vector<int> p(n, -1);

    // Min-heap lưu cặp {khoảng cách, đỉnh}
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    d[s] = 0;
    pq.push({0, s});

    while (!pq.empty()) {
        auto [d_v, v] = pq.top();
        pq.pop();
        if (d_v != d[v]) continue; // Bỏ qua bản ghi cũ đã lỗi thời

        for (auto [to, len] : adj[v]) {
            if (d[v] + len < d[to]) {
                d[to] = d[v] + len;
                p[to] = v;
                pq.push({d[to], to});
            }
        }
    }
    return {d, p};
}

// Phiên bản O(n^2 + m) cho đồ thị dày
vector<long long> dijkstra_dense(int n, const vector<vector<pair<int, int>>>& adj, int s) {
    vector<long long> d(n, INF);
    vector<bool> used(n, false);
    d[s] = 0;

    for (int i = 0; i < n; i++) {
        int v = -1;
        for (int j = 0; j < n; j++) {
            if (!used[j] && (v == -1 || d[j] < d[v])) v = j;
        }
        if (v == -1 || d[v] == INF) break;
        used[v] = true;

        for (auto [to, len] : adj[v]) {
            if (d[v] + len < d[to]) {
                d[to] = d[v] + len;
            }
        }
    }
    return d;
}
```

### Phiên bản Python

```python
import heapq

def dijkstra(n: int, adj: list[list[tuple[int, int]]], s: int):
    INF = 10**18
    dist = [INF] * n
    parent = [-1] * n
    dist[s] = 0
    pq = [(0, s)]

    while pq:
        d_v, v = heapq.heappop(pq)
        if d_v != dist[v]:
            continue
        for to, w in adj[v]:
            nd = d_v + w
            if nd < dist[to]:
                dist[to] = nd
                parent[to] = v
                heapq.heappush(pq, (nd, to))

    return dist, parent
```

---

## So sánh các biến thể cài đặt

| Cấu trúc chọn đỉnh min | Độ phức tạp | Khi nào dùng |
|---|---|---|
| Mảng tuyến tính | $O(n^2 + m)$ | Đồ thị dày ($m \approx n^2$) |
| Binary Heap (`priority_queue`) | $O((n + m)\log n)$ | **Phổ biến nhất** cho hầu hết bài toán |
| `std::set` (xóa phần tử cũ) | $O((n + m)\log n)$ | Tiết kiệm bộ nhớ heap tối đa $O(n)$ |
| Fibonacci Heap | $O(m + n \log n)$ | Chủ yếu lý thuyết (hằng số thực tế lớn) |

---

## Bài tập luyện tập

- [CSES - Shortest Routes I](https://cses.fi/problemset/task/1671)
- [CSES - Flight Discount (Dijkstra trên đồ thị trạng thái)](https://cses.fi/problemset/task/1195)
- [Codeforces - C. Dijkstra?](https://codeforces.com/problemset/problem/20/C)
- [SPOJ - SHPATH (The Shortest Path)](https://www.spoj.com/problems/SHPATH/)
- [Codeforces - D. Complete The Graph](https://codeforces.com/problemset/problem/715/B)

---

## Tài liệu tham khảo

- [CP-Algorithms — Dijkstra Algorithm](https://cp-algorithms.com/graph/dijkstra.html)
- [CP-Algorithms — Dijkstra on sparse graphs](https://cp-algorithms.com/graph/dijkstra_sparse.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
