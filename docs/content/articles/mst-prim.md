# Cây Khung Nhỏ Nhất — Thuật Toán Prim

Cho đồ thị vô hướng liên thông có trọng số $G = (V, E)$ gồm $n$ đỉnh và $m$ cạnh. Một **cây khung** (*spanning tree*) là tập con gồm $n - 1$ cạnh nối liên thông tất cả $n$ đỉnh mà không tạo chu trình. **Cây khung nhỏ nhất (Minimum Spanning Tree — MST)** là cây khung có tổng trọng số các cạnh nhỏ nhất có thể.

**Thuật toán Prim** xây dựng MST bằng cách nuôi lớn dần một cây từ một đỉnh xuất phát duy nhất, ở mỗi bước thêm cạnh nhẹ nhất nối một đỉnh **đã thuộc cây** với một đỉnh **chưa thuộc cây**.

---

## Ý tưởng thuật toán & Tính đúng đắn

Bắt đầu với cây khung chỉ gồm đỉnh $0$. Ở mỗi bước (lặp $n$ lần):
1. Tìm đỉnh $v$ **chưa được chọn** có cạnh nhỏ nhất nối từ tập các đỉnh đã chọn đến $v$ (ký hiệu `min_e[v]`).
2. Nếu `min_e[v] = +∞`, đồ thị không liên thông (không có cây khung).
3. Thêm đỉnh $v$ (và cạnh tương ứng `min_e[v]`) vào MST.
4. Duyệt các đỉnh kề `to` của $v$: nếu trọng số $w(v, \text{to}) < \text{min\_e}[\text{to}]$, cập nhật `min_e[to]`.

### Định lý lát cắt (Cut Property)
Tính đúng đắn của Prim được bảo đảm trực tiếp bởi **Tính chất lát cắt**: với mọi cách chia tập đỉnh $V$ thành hai tập không rỗng $S$ và $V \setminus S$, cạnh có trọng số nhỏ nhất bắc qua giữa $S$ và $V \setminus S$ **chắc chắn thuộc về ít nhất một MST**.

---

## Hai phiên bản cài đặt tối ưu

1. **Đồ thị dày ($m \approx n^2$) — $O(n^2)$**: Không dùng hàng đợi ưu tiên mà duyệt tuyến tính tìm `v` có `min_e[v]` nhỏ nhất. Rất lý tưởng cho bài toán MST trên $n$ điểm tọa độ trong mặt phẳng (khoảng cách Euclid $n \le 5000$ — không cần lưu $O(n^2)$ cạnh!).
2. **Đồ thị thưa ($m \ll n^2$) — $O(m \log n)$**: Dùng `priority_queue` (hoặc `std::set`) để lấy đỉnh có `min_e[v]` nhỏ nhất trong $O(\log n)$.

---

## Cài đặt

### Phiên bản C++ (Cả bản đồ thị dày $O(n^2)$ và đồ thị thưa $O(m \log n)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

// 1. Đồ thị dày: O(n^2), truyền ma trận kề adj[n][n]
long long prim_dense(int n, const vector<vector<long long>>& adj) {
    vector<bool> selected(n, false);
    vector<long long> min_e(n, INF);
    vector<int> sel_e(n, -1);
    min_e[0] = 0;

    long long total_weight = 0;
    for (int i = 0; i < n; i++) {
        int v = -1;
        for (int j = 0; j < n; j++) {
            if (!selected[j] && (v == -1 || min_e[j] < min_e[v])) {
                v = j;
            }
        }
        if (v == -1 || min_e[v] == INF) return -1; // Không liên thông

        selected[v] = true;
        total_weight += min_e[v];

        for (int to = 0; to < n; to++) {
            if (!selected[to] && adj[v][to] < min_e[to]) {
                min_e[to] = adj[v][to];
                sel_e[to] = v;
            }
        }
    }
    return total_weight;
}

// 2. Đồ thị thưa: O(m log n) dùng priority_queue
long long prim_sparse(int n, const vector<vector<pair<int, int>>>& adj) {
    vector<bool> selected(n, false);
    vector<long long> min_e(n, INF);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;

    min_e[0] = 0;
    pq.push({0, 0});
    long long total_weight = 0;
    int taken = 0;

    while (!pq.empty()) {
        auto [w, v] = pq.top();
        pq.pop();
        if (selected[v]) continue;

        selected[v] = true;
        total_weight += w;
        taken++;

        for (auto [to, cost] : adj[v]) {
            if (!selected[to] && cost < min_e[to]) {
                min_e[to] = cost;
                pq.push({cost, to});
            }
        }
    }
    return (taken == n) ? total_weight : -1;
}
```

### Phiên bản Python

```python
import heapq

def prim_sparse(n: int, adj: list[list[tuple[int, int]]]) -> int:
    INF = 10**18
    selected = [False] * n
    min_e = [INF] * n
    min_e[0] = 0
    pq = [(0, 0)]
    total = 0
    taken = 0

    while pq:
        w, v = heapq.heappop(pq)
        if selected[v]:
            continue
        selected[v] = True
        total += w
        taken += 1
        for to, cost in adj[v]:
            if not selected[to] and cost < min_e[to]:
                min_e[to] = cost
                heapq.heappush(pq, (cost, to))

    return total if taken == n else -1
```

---

## Khi nào chọn Prim thay vì Kruskal?

- **Đồ thị dày ($m \approx n^2$)**: **Prim $O(n^2)$** vượt trội hoàn toàn (Kruskal tốn $O(n^2 \log n)$ và phải lưu toàn bộ $n^2$ cạnh).
- **Đồ thị thưa ($m \ll n^2$)**: **Kruskal + DSU** thường gọn hơn và chạy nhanh hơn một chút nhờ sắp xếp mảng phẳng thân thiện bộ nhớ đệm.

---

## Bài tập luyện tập

- [CSES - Road Reparation](https://cses.fi/problemset/task/1675)
- [SPOJ - MST (Minimum Spanning Tree)](https://www.spoj.com/problems/MST/)
- [Codeforces - D. Shichikuji and Power Grid (Prim $O(n^2)$)](https://codeforces.com/problemset/problem/1245/D)
- [UVA 10034 - Freckles](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=975)

---

## Tài liệu tham khảo

- [CP-Algorithms — Minimum spanning tree - Prim's algorithm](https://cp-algorithms.com/graph/mst_prim.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
