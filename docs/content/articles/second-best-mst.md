# Cây Khung Nhỏ Thứ Hai (Second-Best MST)

Cho đồ thị vô hướng liên thông có trọng số gồm $n$ đỉnh và $m$ cạnh. Ta cần tìm **cây khung nhỏ thứ hai** (*Second-Best Minimum Spanning Tree*):
- Phiên bản phổ biến nhất (**nhỏ thứ hai nghiêm ngặt**): tìm cây khung có tổng trọng số **lớn hơn hẳn** tổng trọng số MST ($W > W_{\text{MST}}$) nhưng nhỏ nhất có thể.
- Phiên bản không nghiêm ngặt: tìm cây khung khác tập cạnh với MST có trọng số nhỏ nhất ($\ge W_{\text{MST}}$).

---

## Định lý nền tảng

> **Định lý**: Luôn tồn tại một cây khung nhỏ thứ hai $T'$ mà **chỉ khác cây khung nhỏ nhất $T$ ở đúng một cặp cạnh** (tức là thêm đúng $1$ cạnh ngoài MST $e \notin T$ vào $T$, tạo thành đúng một chu trình duy nhất, rồi xóa bỏ $1$ cạnh thuộc $T$ nằm trên chu trình đó).

### Ý tưởng thuật toán $O(m \log n)$ (Kruskal + Binary Lifting LCA)

1. Tìm một cây khung nhỏ nhất $T$ bằng **Kruskal** trong $O(m \log m)$ với tổng trọng số $W_{\text{MST}}$.
2. Dựng cấu trúc **Binary Lifting (Nhảy nhị phân)** trên cây $T$ để với mọi cặp đỉnh $(u, v)$ bất kỳ, ta truy vấn được trong **$O(\log n)$**:
   - `max1`: trọng số cạnh **lớn nhất** trên đường đi từ $u$ đến $v$ trong $T$.
   - `max2`: trọng số cạnh **lớn thứ hai nghiêm ngặt** ($< \text{max1}$) trên đường đi từ $u$ đến $v$ trong $T$ (cần thiết cho phiên bản nhỏ thứ hai nghiêm ngặt!).
3. Duyệt qua từng cạnh **không thuộc MST** $e = (u, v, w)$:
   - Nếu cần cây khung nhỏ thứ hai **không nghiêm ngặt**: bỏ cạnh `max1`, được ứng viên $W_{\text{MST}} - \text{max1} + w$.
   - Nếu cần cây khung nhỏ thứ hai **nghiêm ngặt**:
     - Nếu `max1 < w`: bỏ cạnh `max1`, được $W_{\text{MST}} - \text{max1} + w > W_{\text{MST}}$.
     - Nếu `max1 == w` và tồn tại `max2 != -1`: bỏ cạnh `max2`, được $W_{\text{MST}} - \text{max2} + w > W_{\text{MST}}$!
4. Lấy giá trị nhỏ nhất qua mọi cạnh ngoài MST.

---

## Cài đặt

### Phiên bản C++ (Tìm cây khung nhỏ thứ hai nghiêm ngặt trong $O(m \log n)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

struct Edge {
    int u, v;
    long long w;
    bool in_mst = false;
    bool operator<(const Edge& o) const { return w < o.w; }
};

struct DSU {
    vector<int> p, r;
    DSU(int n) : p(n), r(n, 0) { iota(p.begin(), p.end(), 0); }
    int find(int x) { return x == p[x] ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (r[a] < r[b]) swap(a, b);
        p[b] = a;
        if (r[a] == r[b]) r[a]++;
        return true;
    }
};

// Gộp 2 cặp {max1, max2} lớn nhất và lớn thứ hai nghiêm ngặt
pair<long long, long long> combine_top2(pair<long long, long long> a, pair<long long, long long> b) {
    long long vals[4] = {a.first, a.second, b.first, b.second};
    long long m1 = -1, m2 = -1;
    for (long long x : vals) {
        if (x > m1) { m2 = m1; m1 = x; }
        else if (x < m1 && x > m2) { m2 = x; }
    }
    return {m1, m2};
}

long long strictly_second_best_mst(int n, vector<Edge> edges) {
    sort(edges.begin(), edges.end());
    DSU dsu(n);
    vector<vector<pair<int, long long>>> tree(n);
    long long mst_weight = 0;
    int taken = 0;

    for (Edge& e : edges) {
        if (dsu.unite(e.u, e.v)) {
            e.in_mst = true;
            mst_weight += e.w;
            taken++;
            tree[e.u].push_back({e.v, e.w});
            tree[e.v].push_back({e.u, e.w});
        }
    }
    if (taken != n - 1) return -1;

    int LOG = 1;
    while ((1 << LOG) <= n) LOG++;
    vector<vector<int>> up(LOG, vector<int>(n, 0));
    vector<vector<pair<long long, long long>>> mx(LOG, vector<pair<long long, long long>>(n, {-1, -1}));
    vector<int> depth(n, 0);

    function<void(int, int, long long)> dfs = [&](int v, int p, long long w_edge) {
        up[0][v] = (p == -1 ? v : p);
        mx[0][v] = {w_edge, -1};
        for (int k = 1; k < LOG; k++) {
            up[k][v] = up[k - 1][up[k - 1][v]];
            mx[k][v] = combine_top2(mx[k - 1][v], mx[k - 1][up[k - 1][v]]);
        }
        for (auto [to, w] : tree[v]) {
            if (to == p) continue;
            depth[to] = depth[v] + 1;
            dfs(to, v, w);
        }
    };
    dfs(0, -1, -1);

    auto query_path = [&](int u, int v) {
        pair<long long, long long> res = {-1, -1};
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int k = 0; k < LOG; k++) {
            if ((diff >> k) & 1) {
                res = combine_top2(res, mx[k][u]);
                u = up[k][u];
            }
        }
        if (u == v) return res;
        for (int k = LOG - 1; k >= 0; k--) {
            if (up[k][u] != up[k][v]) {
                res = combine_top2(res, mx[k][u]);
                res = combine_top2(res, mx[k][v]);
                u = up[k][u];
                v = up[k][v];
            }
        }
        res = combine_top2(res, mx[0][u]);
        res = combine_top2(res, mx[0][v]);
        return res;
    };

    long long ans = INF;
    for (const Edge& e : edges) {
        if (e.in_mst) continue;
        auto [m1, m2] = query_path(e.u, e.v);
        if (m1 != -1 && m1 < e.w) {
            ans = min(ans, mst_weight - m1 + e.w);
        } else if (m2 != -1 && m2 < e.w) {
            ans = min(ans, mst_weight - m2 + e.w);
        }
    }
    return (ans == INF) ? -1 : ans;
}
```

### Phiên bản Python

```python
def combine_top2(a, b):
    m1 = m2 = -1
    for x in (a[0], a[1], b[0], b[1]):
        if x > m1:
            m2, m1 = m1, x
        elif m2 < x < m1:
            m2 = x
    return (m1, m2)

def strictly_second_best_mst(n: int, edges: list[tuple[int, int, int]]) -> int:
    edges_sorted = sorted(edges, key=lambda e: e[2])
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    tree = [[] for _ in range(n)]
    in_mst = [False] * len(edges_sorted)
    mst_w = 0
    cnt = 0
    for idx, (u, v, w) in enumerate(edges_sorted):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            in_mst[idx] = True
            mst_w += w
            cnt += 1
            tree[u].append((v, w))
            tree[v].append((u, w))
    if cnt != n - 1:
        return -1

    LOG = max(1, n.bit_length())
    up = [[0] * n for _ in range(LOG)]
    mx = [[(-1, -1)] * n for _ in range(LOG)]
    depth = [0] * n

    # BFS để tránh giới hạn đệ quy Python
    order = [0]
    par = [-1] * n
    for v in order:
        for to, w in tree[v]:
            if to == par[v]:
                continue
            par[to] = v
            depth[to] = depth[v] + 1
            up[0][to] = v
            mx[0][to] = (w, -1)
            order.append(to)

    for k in range(1, LOG):
        for v in range(n):
            mid = up[k - 1][v]
            up[k][v] = up[k - 1][mid]
            mx[k][v] = combine_top2(mx[k - 1][v], mx[k - 1][mid])

    def query(u, v):
        res = (-1, -1)
        if depth[u] < depth[v]:
            u, v = v, u
        diff = depth[u] - depth[v]
        for k in range(LOG):
            if (diff >> k) & 1:
                res = combine_top2(res, mx[k][u])
                u = up[k][u]
        if u == v:
            return res
        for k in range(LOG - 1, -1, -1):
            if up[k][u] != up[k][v]:
                res = combine_top2(res, mx[k][u])
                res = combine_top2(res, mx[k][v])
                u = up[k][u]
                v = up[k][v]
        res = combine_top2(res, mx[0][u])
        res = combine_top2(res, mx[0][v])
        return res

    INF = 10**18
    ans = INF
    for idx, (u, v, w) in enumerate(edges_sorted):
        if in_mst[idx]:
            continue
        m1, m2 = query(u, v)
        if m1 != -1 and m1 < w:
            ans = min(ans, mst_w - m1 + w)
        elif m2 != -1 and m2 < w:
            ans = min(ans, mst_w - m2 + w)
    return -1 if ans == INF else ans
```

---

## Độ phức tạp

- **Thời gian**: $O(m \log m + n \log n + m \log n) = O((n + m)\log n)$.
- **Bộ nhớ**: $O(n \log n + m)$.

---

## Bài tập luyện tập

- [UVA 10600 - ACM Contest and Blackout](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1541)
- [SPOJ - SECONDWAY (Second Way Left)](https://www.spoj.com/problems/SECONDWAY/)
- [Codeforces - E. Minimum spanning tree for each edge](https://codeforces.com/problemset/problem/609/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Second best Minimum Spanning Tree](https://cp-algorithms.com/graph/second_best_mst.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
