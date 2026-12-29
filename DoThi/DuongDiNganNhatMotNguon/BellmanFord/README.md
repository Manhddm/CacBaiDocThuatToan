# Thuật Toán Bellman–Ford & SPFA

Cho đồ thị có hướng có trọng số gồm $n$ đỉnh và $m$ cạnh, trong đó **trọng số cạnh có thể âm**. Xuất phát từ đỉnh nguồn $s$, **thuật toán Bellman–Ford** tìm đường đi ngắn nhất từ $s$ đến mọi đỉnh khác, đồng thời **phát hiện được chu trình âm** đi tới được từ $s$.

---

## Ý tưởng thuật toán Bellman–Ford

Nếu đồ thị không có chu trình âm đi tới được từ $s$, mọi đường đi ngắn nhất từ $s$ đến một đỉnh bất kỳ đều là đường đi đơn, tức có **nhiều nhất $n - 1$ cạnh**.

Ta khởi tạo `d[s] = 0` và `d[v] = +∞` với $v \ne s$. Sau đó thực hiện tối đa **$n - 1$ pha (lượt)**:
- Trong mỗi pha, duyệt qua **toàn bộ $m$ cạnh** $e = (a \to b, w)$ và thử thư giãn:
  $$\text{Nếu } d[a] < +\infty \text{ và } d[a] + w < d[b] \implies d[b] = d[a] + w,\quad p[b] = a$$

### Tính đúng đắn (Quy nạp theo số cạnh)
Sau pha thứ $k$, `d[v]` luôn nhỏ hơn hoặc bằng độ dài của mọi đường đi từ $s$ đến $v$ sử dụng **không quá $k$ cạnh**. Do đó sau $n - 1$ pha, mọi đường đi ngắn nhất (nếu tồn tại) đều đã hội tụ về giá trị chính xác!

### Hai cải tiến đơn giản
1. **Dừng sớm**: Nếu một pha không có bất kỳ cạnh nào được thư giãn thành công (`any == false`), thuật toán có thể dừng ngay lập tức.
2. **Phát hiện chu trình âm ở pha thứ $n$**: Nếu ở pha thứ $n$ vẫn còn cạnh có thể thư giãn, chắc chắn tồn tại một **chu trình có tổng trọng số âm** đi tới được từ $s$! Mọi đỉnh có thể đi tới từ một đỉnh thuộc chu trình âm sẽ có khoảng cách $-\infty$.

---

## Cài đặt Bellman–Ford

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int a, b;
    long long cost;
};

const long long INF = 4e18;

// Trả về {dist, parent, has_negative_cycle_from_s}
tuple<vector<long long>, vector<int>, bool> bellman_ford(int n, const vector<Edge>& edges, int s) {
    vector<long long> d(n, INF);
    vector<int> p(n, -1);
    d[s] = 0;

    bool has_neg_cycle = false;
    for (int i = 0; i < n; i++) {
        bool any = false;
        for (const Edge& e : edges) {
            if (d[e.a] < INF && d[e.a] + e.cost < d[e.b]) {
                d[e.b] = max(-INF, d[e.a] + e.cost);
                p[e.b] = e.a;
                any = true;
                if (i == n - 1) has_neg_cycle = true;
            }
        }
        if (!any) break;
    }
    return {d, p, has_neg_cycle};
}
```

### Phiên bản Python

```python
def bellman_ford(n: int, edges: list[tuple[int, int, int]], s: int):
    INF = 10**18
    dist = [INF] * n
    parent = [-1] * n
    dist[s] = 0
    has_neg_cycle = False

    for step in range(n):
        updated = False
        for u, v, w in edges:
            if dist[u] < INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
                updated = True
                if step == n - 1:
                    has_neg_cycle = True
        if not updated:
            break

    return dist, parent, has_neg_cycle
```

---

## Cải tiến bằng hàng đợi: Thuật toán SPFA (Shortest Path Faster Algorithm)

Trong Bellman–Ford, phần lớn các lần duyệt cạnh ở mỗi pha đều vô ích vì đỉnh đầu `a` chưa hề được cải thiện khoảng cách ở pha trước.

**SPFA** khắc phục điều này bằng cách duy trì một **hàng đợi `q`** chỉ chứa các đỉnh vừa được giảm `d[v]` (và mảng `inqueue[]` để không đẩy trùng đỉnh đang nằm trong hàng đợi):
- Khi lấy đỉnh $v$ ra khỏi hàng đợi, thư giãn tất cả cạnh $(v \to u, w)$. Nếu `d[u]` giảm và $u$ chưa nằm trong hàng đợi, đẩy $u$ vào hàng đợi và tăng bộ đếm `cnt[u]`.
- Nếu `cnt[u] > n`: chắc chắn có **chu trình âm**!

### Cài đặt SPFA (C++)

```cpp
bool spfa(int n, const vector<vector<pair<int, int>>>& adj, int s, vector<long long>& d) {
    d.assign(n, INF);
    vector<int> cnt(n, 0);
    vector<bool> inqueue(n, false);
    queue<int> q;

    d[s] = 0;
    q.push(s);
    inqueue[s] = true;

    while (!q.empty()) {
        int v = q.front();
        q.pop();
        inqueue[v] = false;

        for (auto [to, len] : adj[v]) {
            if (d[v] + len < d[to]) {
                d[to] = d[v] + len;
                if (!inqueue[to]) {
                    q.push(to);
                    inqueue[to] = true;
                    if (++cnt[to] > n) return false; // Phát hiện chu trình âm
                }
            }
        }
    }
    return true;
}
```

> **Lưu ý về độ phức tạp của SPFA**: Trên đồ thị ngẫu nhiên, SPFA chạy rất nhanh (trung bình gần $O(m)$), nhưng trong **trường hợp xấu nhất** (đặc biệt trên test chống SPFA trong các kỳ thi Codeforces) độ phức tạp vẫn là $O(nm)$! Vì vậy nếu mọi cạnh không âm, luôn dùng **Dijkstra**.

---

## Độ phức tạp

| Thuật toán | Thời gian xấu nhất | Bộ nhớ | Hỗ trợ cạnh âm |
|---|---|---|---|
| Bellman–Ford | $O(nm)$ | $O(n + m)$ | Có (+ tìm chu trình âm) |
| SPFA | $O(nm)$ (nhanh thực tế) | $O(n + m)$ | Có (+ tìm chu trình âm) |

---

## Bài tập luyện tập

- [CSES - High Score](https://cses.fi/problemset/task/1673)
- [UVA 558 - Wormholes](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=499)
- [SPOJ - UCV2013B (Alice in Amsterdam)](https://www.spoj.com/problems/UCV2013B/)
- [Codeforces - E. String Problem / Systems of Difference Constraints](https://codeforces.com/problemset/problem/241/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Bellman-Ford Algorithm](https://cp-algorithms.com/graph/bellman_ford.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
