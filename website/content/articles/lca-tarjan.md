# LCA — Thuật Toán Tarjan Ngoại Tuyến (Offline)

Nếu **tất cả $q$ truy vấn LCA $(u_i, v_i)$ đều được cho trước** (*offline*), **thuật toán Tarjan** trả lời toàn bộ $q$ truy vấn trong một lượt DFS duy nhất kết hợp với **Disjoint Set Union (DSU)**, đạt độ phức tạp gần tuyến tính **$O((n + q)\,\alpha(n))$** và chỉ tốn bộ nhớ tuyến tính **$O(n + q)$** (không cần bảng $O(n \log n)$!).

---

## Ý tưởng thuật toán

Gắn mỗi truy vấn $(u, v)$ vào danh sách truy vấn của cả đỉnh $u$ và đỉnh $v$. Ta duy trì cấu trúc DSU trong đó mỗi tập hợp lưu thêm thuộc tính `ancestor[rep]` là **đỉnh nông nhất (gần gốc nhất)** thuộc tập hợp đó trên cây.

Thực hiện DFS từ gốc cây:
1. Khi bước vào đỉnh $v$:
   - Đánh dấu `visited[v] = true`, khởi tạo `ancestor[v] = v`.
2. Duyệt lần lượt từng con trực tiếp $u$ của $v$:
   - Gọi đệ quy `dfs(u)`.
   - Sau khi duyệt xong hoàn toàn cây con gốc $u$: **hợp nhất** tập của $u$ vào tập của $v$ trong DSU (`unite(v, u)`), và đặt `ancestor[find(v)] = v`.
3. Sau khi đã duyệt xong mọi con của $v$, duyệt qua mọi truy vấn `(v, other)` gắn tại đỉnh $v$:
   - Nếu `visited[other] == true`: thì kết quả của truy vấn chính là **`ancestor[find(other)]`**!

### Chứng minh tính đúng đắn

Xét một truy vấn $(u, v)$ bất kỳ với $w = \text{LCA}(u, v)$. Giả sử DFS thăm xong nhánh chứa $u$ trước khi đến $v$ (trường hợp ngược lại hoàn toàn đối xứng):
- Khi DFS rời khỏi cây con chứa $u$ và quay trở lại $w$, toàn bộ các đỉnh trong nhánh chứa $u$ đã được hợp nhất lên tập chứa $w$, nhưng $w$ **chưa kết thúc** (đang thăm nhánh sang $v$), nên `ancestor[find(u)]` lúc này đang là đúng đỉnh $w$!
- Mọi tổ tiên phía trên $w$ chưa hề được hợp nhất với $w$ vì DFS vẫn đang ở bên trong cây con gốc $w$.
- Do đó, ngay khi DFS đến $v$ và kiểm tra `visited[u] == true`, lời gọi `ancestor[find(u)]` trả về **chính xác đỉnh $w = \text{LCA}(u, v)$**!

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

struct TarjanOfflineLCA {
    int n;
    vector<int> parent, rnk, ancestor;
    vector<bool> visited;
    vector<vector<pair<int, int>>> queries; // queries[v] = {đỉnh kia, chỉ số truy vấn}
    vector<int> answers;

    TarjanOfflineLCA(int n, int q)
        : n(n), parent(n), rnk(n, 0), ancestor(n), visited(n, false), queries(n), answers(q, -1) {
        iota(parent.begin(), parent.end(), 0);
        iota(ancestor.begin(), ancestor.end(), 0);
    }

    void add_query(int idx, int u, int v) {
        queries[u].push_back({v, idx});
        queries[v].push_back({u, idx});
    }

    int find_set(int v) {
        return (v == parent[v]) ? v : parent[v] = find_set(parent[v]);
    }

    void union_sets(int a, int b) {
        a = find_set(a);
        b = find_set(b);
        if (a != b) {
            if (rnk[a] < rnk[b]) swap(a, b);
            parent[b] = a;
            if (rnk[a] == rnk[b]) rnk[a]++;
        }
    }

    void dfs(int v, int p, const vector<vector<int>>& adj) {
        visited[v] = true;
        ancestor[v] = v;

        for (int u : adj[v]) {
            if (u == p) continue;
            dfs(u, v, adj);
            union_sets(v, u);
            ancestor[find_set(v)] = v;
        }

        for (auto [other, qid] : queries[v]) {
            if (visited[other]) {
                answers[qid] = ancestor[find_set(other)];
            }
        }
    }

    vector<int> solve(const vector<vector<int>>& adj, int root = 0) {
        dfs(root, -1, adj);
        return answers;
    }
};
```

### Phiên bản Python

```python
import sys
sys.setrecursionlimit(300000)

def tarjan_offline_lca(n: int, adj: list[list[int]], query_list: list[tuple[int, int]], root: int = 0) -> list[int]:
    parent = list(range(n))
    rank = [0] * n
    ancestor = list(range(n))
    visited = [False] * n
    queries = [[] for _ in range(n)]
    ans = [-1] * len(query_list)

    for idx, (u, v) in enumerate(query_list):
        queries[u].append((v, idx))
        queries[v].append((u, idx))

    def find(v: int) -> int:
        while parent[v] != v:
            parent[v] = parent[parent[v]]
            v = parent[v]
        return v

    def unite(a: int, b: int):
        a, b = find(a), find(b)
        if a != b:
            if rank[a] < rank[b]:
                a, b = b, a
            parent[b] = a
            if rank[a] == rank[b]:
                rank[a] += 1

    def dfs(v: int, p: int):
        visited[v] = True
        ancestor[v] = v
        for u in adj[v]:
            if u == p:
                continue
            dfs(u, v)
            unite(v, u)
            ancestor[find(v)] = v
        for other, qid in queries[v]:
            if visited[other]:
                ans[qid] = ancestor[find(other)]

    dfs(root, -1)
    return ans
```

---

## Độ phức tạp

- **Thời gian**: $O((n + q)\,\alpha(n))$ — thực tế gần như tuyến tính tuyệt đối $O(n + q)$.
- **Bộ nhớ**: $O(n + q)$ — tiết kiệm bộ nhớ hơn đáng kể so với $O(n \log n)$ của Binary Lifting hay Sparse Table khi $n$ lớn.

---

## Bài tập luyện tập

- [CSES - Company Queries II](https://cses.fi/problemset/task/1688)
- [SPOJ - LCA](https://www.spoj.com/problems/LCA/)
- [Library Checker - Lowest Common Ancestor](https://judge.yosupo.jp/problem/lca)

---

## Tài liệu tham khảo

- [CP-Algorithms — Lowest Common Ancestor - Tarjan's off-line algorithm](https://cp-algorithms.com/graph/lca_tarjan.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
