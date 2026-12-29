# Phân Rã Đường Nặng-Nhẹ (Heavy-Light Decomposition — HLD)

Cho một cây có gốc gồm $n$ đỉnh, mỗi đỉnh (hoặc mỗi cạnh) mang một giá trị có thể **cập nhật động**, cùng các truy vấn hỏi tổng / min / max / gcd trên **đường đi đơn giữa hai đỉnh bất kỳ $(u, v)$** (hoặc cập nhật cả đường đi / cây con).

**Phân rã đường nặng-nhẹ (Heavy-Light Decomposition — HLD)** chia cây thành một tập các **đường đi rời nhau (heavy paths)** sao cho **mọi đường đi đơn bất kỳ từ $u$ đến $v$ trên cây chỉ cắt qua tối đa $O(\log n)$ đường nặng**! Nhờ đó, ta trải phẳng các đường nặng thành **một mảng liên tiếp duy nhất** và dùng **Segment Tree / Fenwick Tree** để xử lý mọi cập nhật và truy vấn đường đi trong **$O(\log^2 n)$** (cập nhật điểm chỉ $O(\log n)$)!

---

## Ý tưởng cốt lõi: Cạnh nặng & Cạnh nhẹ

Với mỗi đỉnh $v$ không phải lá trên cây, gọi $\text{sz}[u]$ là kích thước cây con gốc $u$:
- Chọn **đúng một đỉnh con** $c^*$ của $v$ có kích thước cây con $\text{sz}[c^*]$ **lớn nhất** (hòa thì chọn tùy ý).
- Cạnh nối $(v, c^*)$ được gọi là **cạnh nặng (heavy edge)**; mọi cạnh nối từ $v$ tới các con còn lại gọi là **cạnh nhẹ (light edge)**.

Các cạnh nặng liên tiếp nối với nhau tạo thành các **chuỗi nặng (heavy chains / paths)** rời nhau phủ kín toàn bộ $n$ đỉnh của cây.

### Bổ đề vàng (Chứng minh tối đa $O(\log n)$ chuỗi)

> Trên mọi đường đi từ một đỉnh $v$ bất kỳ đi lên gốc cây, ta đi qua **nhiều nhất $\lfloor \log_2 n \rfloor$ cạnh nhẹ**!

**Chứng minh**: Mỗi khi bước ngược lên qua một **cạnh nhẹ** $(p, u)$ (từ con $u$ lên cha $p$), vì $u$ không phải là con nặng của $p$, tồn tại một anh em nặng $c^*$ có $\text{sz}[c^*] \ge \text{sz}[u]$. Suy ra:
$$\text{sz}[p] \ge 1 + \text{sz}[u] + \text{sz}[c^*] > 2 \cdot \text{sz}[u]$$

Mỗi lần qua 1 cạnh nhẹ, kích thước cây con tăng lên **ít nhất gấp đôi**! Vì kích thước tối đa là $n$, ta chỉ có thể đi qua tối đa $\lfloor \log_2 n \rfloor$ cạnh nhẹ — tức là tối đa $O(\log n)$ chuỗi nặng!

---

## Hai lượt DFS trải phẳng cây thành mảng

1. **Lượt DFS 1 (`dfs_sz`)**: Tính `parent[v]`, `depth[v]`, kích thước cây con `sz[v]`, và xác định con nặng `heavy[v]` (đưa `heavy[v]` lên đầu danh sách kề `adj[v][0]`).
2. **Lượt DFS 2 (`dfs_hld`)**: Gán vị trí `pos[v]` (chỉ số trên Segment Tree, từ $0$ đến $n-1$) và đỉnh đầu chuỗi nặng `head[v]`:
   - **Luôn đi vào con nặng `heavy[v]` trước** với cùng `head[heavy[v]] = head[v]`: đảm bảo mọi đỉnh thuộc cùng một chuỗi nặng có chỉ số `pos[]` **nằm liên tiếp nhau trên mảng**!
   - Sau đó mới đi vào các con nhẹ `u` với `head[u] = u` (mở chuỗi nặng mới).
   - **Ưu điểm cộng thêm**: Vì đây cũng là thứ tự duyệt DFS chuẩn, toàn bộ cây con gốc $v$ cũng chiếm đúng một đoạn liên tiếp `[pos[v], pos[v] + sz[v] - 1]`! Ta có thể vừa truy vấn **đường đi**, vừa truy vấn **cây con** trên cùng một Segment Tree!

### Truy vấn đường đi từ $u$ đến $v$
```cpp
while (head[u] != head[v]) {
    if (depth[head[u]] < depth[head[v]]) swap(u, v);
    // Truy vấn trên Segment Tree đoạn [pos[head[u]], pos[u]]
    u = parent[head[u]];
}
if (depth[u] > depth[v]) swap(u, v);
// Truy vấn đoạn cuối cùng [pos[u], pos[v]] (trên cùng một chuỗi nặng!)
```
(Nếu bài toán gắn **trọng số lên cạnh** thay vì đỉnh: đẩy trọng số cạnh $(p, v)$ xuống đỉnh con $v$; khi truy vấn đoạn cuối cùng dùng `[pos[u] + 1, pos[v]]` để loại trừ đỉnh $\text{LCA}(u, v)$!).

---

## Cài đặt hoàn chỉnh (HLD + Segment Tree lặp truy vấn Max trên đường đi)

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<long long> t;
    SegTree(int n = 0) : n(n), t(2 * n, 0) {}

    void update(int p, long long val) {
        for (t[p += n] = val; p > 1; p >>= 1) {
            t[p >> 1] = max(t[p], t[p ^ 1]);
        }
    }

    // Truy vấn max trên đoạn đóng [l, r]
    long long query(int l, int r) const {
        long long res = LLONG_MIN;
        for (l += n, r += n + 1; l < r; l >>= 1, r >>= 1) {
            if (l & 1) res = max(res, t[l++]);
            if (r & 1) res = max(res, t[--r]);
        }
        return res;
    }
};

struct HLD {
    int n, cur_pos = 0;
    vector<vector<int>> adj;
    vector<int> parent, depth, heavy, head, pos, sz;
    SegTree seg;

    HLD(int n, const vector<vector<int>>& g, const vector<long long>& init_val, int root = 0)
        : n(n), adj(g), parent(n, -1), depth(n, 0), heavy(n, -1),
          head(n, 0), pos(n, 0), sz(n, 0), seg(n) {
        dfs_sz(root);
        dfs_hld(root, root);
        for (int v = 0; v < n; v++) {
            seg.update(pos[v], init_val[v]);
        }
    }

    int dfs_sz(int v) {
        sz[v] = 1;
        int max_c_sz = 0;
        for (int u : adj[v]) {
            if (u == parent[v]) continue;
            parent[u] = v;
            depth[u] = depth[v] + 1;
            int c_sz = dfs_sz(u);
            sz[v] += c_sz;
            if (c_sz > max_c_sz) {
                max_c_sz = c_sz;
                heavy[v] = u;
            }
        }
        return sz[v];
    }

    void dfs_hld(int v, int h) {
        head[v] = h;
        pos[v] = cur_pos++;
        if (heavy[v] != -1) {
            dfs_hld(heavy[v], h);
        }
        for (int u : adj[v]) {
            if (u != parent[v] && u != heavy[v]) {
                dfs_hld(u, u);
            }
        }
    }

    void update_node(int v, long long val) {
        seg.update(pos[v], val);
    }

    long long query_path_max(int a, int b) const {
        long long res = LLONG_MIN;
        while (head[a] != head[b]) {
            if (depth[head[a]] < depth[head[b]]) swap(a, b);
            res = max(res, seg.query(pos[head[a]], pos[a]));
            a = parent[head[a]];
        }
        if (depth[a] > depth[b]) swap(a, b);
        res = max(res, seg.query(pos[a], pos[b]));
        return res;
    }

    // Truy vấn cây con gốc v chỉ trong 1 lần gọi Segment Tree — O(log n)
    long long query_subtree_max(int v) const {
        return seg.query(pos[v], pos[v] + sz[v] - 1);
    }
};
```

### Phiên bản Python (HLD không đệ quy + Segment Tree lặp)

```python
class HLD:
    def __init__(self, n: int, adj: list[list[int]], init_val: list[int], root: int = 0):
        self.n = n
        self.parent = [-1] * n
        self.depth = [0] * n
        self.sz = [1] * n
        self.heavy = [-1] * n
        self.head = [0] * n
        self.pos = [0] * n

        # 1. Tính parent, depth, sz, heavy không đệ quy
        order = [root]
        for v in order:
            for u in adj[v]:
                if u == self.parent[v]:
                    continue
                self.parent[u] = v
                self.depth[u] = self.depth[v] + 1
                order.append(u)

        for v in reversed(order):
            max_sub = 0
            for u in adj[v]:
                if u == self.parent[v]:
                    continue
                self.sz[v] += self.sz[u]
                if self.sz[u] > max_sub:
                    max_sub = self.sz[u]
                    self.heavy[v] = u

        # 2. Gán head và pos không đệ quy
        cur_pos = 0
        stack = [(root, root)]
        while stack:
            v, h = stack.pop()
            while v != -1:
                self.head[v] = h
                self.pos[v] = cur_pos
                cur_pos += 1
                hv = self.heavy[v]
                for u in adj[v]:
                    if u != self.parent[v] and u != hv:
                        stack.append((u, u))
                v = hv

        # 3. Dựng Segment Tree lặp (max)
        self.seg = [-(10**18)] * (2 * n)
        for v in range(n):
            self.seg[n + self.pos[v]] = init_val[v]
        for i in range(n - 1, 0, -1):
            self.seg[i] = max(self.seg[i << 1], self.seg[i << 1 | 1])

    def update_node(self, v: int, val: int):
        p = self.pos[v] + self.n
        self.seg[p] = val
        p >>= 1
        while p:
            self.seg[p] = max(self.seg[p << 1], self.seg[p << 1 | 1])
            p >>= 1

    def _seg_query(self, l: int, r: int) -> int:
        res = -(10**18)
        l += self.n
        r += self.n + 1
        while l < r:
            if l & 1:
                res = max(res, self.seg[l])
                l += 1
            if r & 1:
                r -= 1
                res = max(res, self.seg[r])
            l >>= 1
            r >>= 1
        return res

    def query_path_max(self, a: int, b: int) -> int:
        res = -(10**18)
        while self.head[a] != self.head[b]:
            if self.depth[self.head[a]] < self.depth[self.head[b]]:
                a, b = b, a
            res = max(res, self._seg_query(self.pos[self.head[a]], self.pos[a]))
            a = self.parent[self.head[a]]
        if self.depth[a] > self.depth[b]:
            a, b = b, a
        return max(res, self._seg_query(self.pos[a], self.pos[b]))
```

---

## Độ phức tạp

| Thao tác | Độ phức tạp |
|---|---|
| Xây dựng HLD + Segment Tree | $O(n)$ |
| Cập nhật 1 đỉnh / 1 cạnh | $O(\log n)$ |
| Truy vấn / Cập nhật trên đường đi $(u, v)$ | $O(\log^2 n)$ |
| Truy vấn / Cập nhật trên toàn cây con | $O(\log n)$ |
| Tìm LCA bằng HLD (bỏ Segment Tree) | $O(\log n)$ |

---

## Bài tập luyện tập

- [CSES - Path Queries II](https://cses.fi/problemset/task/2134)
- [SPOJ - QTREE (Query on a tree)](https://www.spoj.com/problems/QTREE/)
- [SPOJ - QTREE3](https://www.spoj.com/problems/QTREE3/)
- [Codeforces - E. Water Tree](https://codeforces.com/problemset/problem/343/D)
- [Codeforces - D. Tree Painting / Path Queries](https://codeforces.com/problemset/problem/1009/F)

---

## Tài liệu tham khảo

- [CP-Algorithms — Heavy-light decomposition](https://cp-algorithms.com/graph/hld.html)
- [CP-Algorithms — Tree painting](https://cp-algorithms.com/graph/tree_painting.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
