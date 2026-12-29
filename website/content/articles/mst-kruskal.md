# Cây Khung Nhỏ Nhất — Thuật Toán Kruskal (với DSU)

**Thuật toán Kruskal** là thuật toán tham lam kinh điển và phổ biến nhất trong lập trình thi đấu để tìm **Cây Khung Nhỏ Nhất (MST)** trên đồ thị thưa.

Thay vì nuôi lớn một cây duy nhất như Prim, Kruskal bắt đầu với một **rừng gồm $n$ cây đơn lẻ** (mỗi đỉnh là một cây), sau đó lần lượt xét các cạnh theo **thứ tự trọng số tăng dần** và hợp nhất hai cây khác nhau lại với nhau bằng cấu trúc **Disjoint Set Union (DSU)**.

---

## Ý tưởng thuật toán

1. Sắp xếp toàn bộ $m$ cạnh theo trọng số $w$ **không giảm**.
2. Khởi tạo DSU với $n$ tập hợp rời nhau (mỗi đỉnh thuộc tập hợp riêng của nó).
3. Duyệt từng cạnh $e = (u, v, w)$ theo thứ tự đã sắp xếp:
   - Nếu `find(u) != find(v)` ($u$ và $v$ đang ở hai thành phần liên thông khác nhau, tức thêm cạnh $e$ **không tạo chu trình**):
     - Thêm cạnh $e$ vào MST, cộng $w$ vào tổng trọng số.
     - Hợp nhất hai tập hợp `unite(u, v)`.
   - Có thể dừng sớm ngay khi đã chọn đủ $n - 1$ cạnh.

### Chứng minh tính đúng đắn

Tại thời điểm xét cạnh $e = (u, v)$ nhẹ nhất nối hai thành phần liên thông khác nhau, xét lát cắt chia tập đỉnh thành thành phần $S$ chứa $u$ và phần còn lại $V \setminus S$ (chứa $v$). Mọi cạnh nhẹ hơn $e$ hoặc nằm hoàn toàn trong $S$, hoặc nằm hoàn toàn trong $V \setminus S$ (nếu nối hai bên thì đã hợp nhất $S$ từ trước). Do đó $e$ chính là **cạnh nhẹ nhất bắc qua lát cắt $(S, V \setminus S)$** $\implies$ theo Định lý lát cắt (*Cut Property*), luôn tồn tại một MST chứa $e$.

---

## Cài đặt

### Phiên bản C++ (Kruskal + DSU nén đường đi & gộp theo hạng)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, rnk;
    DSU(int n) : parent(n), rnk(n, 0) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find_set(int v) {
        return (v == parent[v]) ? v : parent[v] = find_set(parent[v]);
    }
    bool union_sets(int a, int b) {
        a = find_set(a);
        b = find_set(b);
        if (a == b) return false;
        if (rnk[a] < rnk[b]) swap(a, b);
        parent[b] = a;
        if (rnk[a] == rnk[b]) rnk[a]++;
        return true;
    }
};

struct Edge {
    int u, v;
    long long weight;
    bool operator<(const Edge& other) const {
        return weight < other.weight;
    }
};

pair<long long, vector<Edge>> kruskal_mst(int n, vector<Edge> edges) {
    sort(edges.begin(), edges.end());
    DSU dsu(n);

    long long total_cost = 0;
    vector<Edge> mst;
    mst.reserve(max(0, n - 1));

    for (const Edge& e : edges) {
        if (dsu.union_sets(e.u, e.v)) {
            total_cost += e.weight;
            mst.push_back(e);
            if ((int)mst.size() == n - 1) break;
        }
    }
    if ((int)mst.size() != n - 1) return {-1, {}}; // Đồ thị không liên thông
    return {total_cost, mst};
}
```

### Phiên bản Python

```python
class DSU:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, v: int) -> int:
        root = v
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[v] != root:
            nxt = self.parent[v]
            self.parent[v] = root
            v = nxt
        return root

    def union(self, a: int, b: int) -> bool:
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.rank[a] < self.rank[b]:
            a, b = b, a
        self.parent[b] = a
        if self.rank[a] == self.rank[b]:
            self.rank[a] += 1
        return True

def kruskal_mst(n: int, edges: list[tuple[int, int, int]]):
    edges_sorted = sorted(edges, key=lambda e: e[2])
    dsu = DSU(n)
    total = 0
    mst = []
    for u, v, w in edges_sorted:
        if dsu.union(u, v):
            total += w
            mst.append((u, v, w))
            if len(mst) == n - 1:
                break
    return (total, mst) if len(mst) == n - 1 else (-1, [])
```

---

## Tính chất quan trọng của MST (Thường dùng trong thi đấu)

1. **Tính duy nhất**: Nếu trọng số của mọi cạnh đều **đôi một phân biệt**, đồ thị có **duy nhất một** MST.
2. **Đa tập trọng số bất biến**: Mọi MST của cùng một đồ thị đều có **chính xác cùng một đa tập trọng số cạnh** (cùng số lượng cạnh trọng số $w$ cho mọi $w$).
3. **Đường đi Minimax**: Đường đi trên MST giữa hai đỉnh $(u, v)$ bất kỳ luôn tối thiểu hóa trọng số cạnh lớn nhất trên mọi đường đi từ $u$ đến $v$ trong đồ thị gốc!
4. **Cây tái dựng Kruskal (Kruskal Reconstruction Tree)**: Khi gộp hai thành phần bằng cạnh trọng số $w$, tạo một đỉnh mới mang giá trị $w$ làm cha của hai gốc cũ — giúp trả lời truy vấn "tập các đỉnh đi tới được từ $u$ chỉ dùng cạnh $\le X$" trong $O(\log n)$!

---

## Độ phức tạp

- **Thời gian**: $O(m \log m + m\,\alpha(n)) = O(m \log n)$ (chủ yếu do bước sắp xếp $m$ cạnh).
- **Bộ nhớ**: $O(n + m)$.

---

## Bài tập luyện tập

- [CSES - Road Reparation](https://cses.fi/problemset/task/1675)
- [SPOJ - KOICOST](https://www.spoj.com/problems/KOICOST/)
- [Codeforces - E. Minimum spanning tree for each edge](https://codeforces.com/problemset/problem/609/E)
- [Codeforces - D. Edges in MST](https://codeforces.com/problemset/problem/160/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Minimum spanning tree - Kruskal with Disjoint Set Union](https://cp-algorithms.com/graph/mst_kruskal_with_dsu.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
