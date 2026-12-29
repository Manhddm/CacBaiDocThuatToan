# Xóa phần tử khỏi cấu trúc dữ liệu trong $O(T(n)\log n)$

Giả sử bạn có một cấu trúc dữ liệu hỗ trợ **thêm phần tử** trong thời gian $O(T(n))$ và trả lời truy vấn hiện tại, nhưng **không hỗ trợ xóa phần tử trực tiếp** (hoặc thao tác xóa cực kỳ phức tạp). Ví dụ điển hình nhất là **Disjoint Set Union (DSU)** hoặc **Convex Hull Trick**.

Nếu tất cả các truy vấn đều được cho trước (*offline*), kỹ thuật **Segment Tree trên trục thời gian** (còn gọi là *Dynamic Connectivity Offline* hay *Divide & Conquer on Time*) cho phép hỗ trợ cả **thêm** và **xóa** phần tử với chi phí chỉ tăng thêm đúng một nhân tử $\log q$ — tức $O(T(n)\log q)$ cho mỗi thao tác, với điều kiện duy nhất là cấu trúc dữ liệu hỗ trợ **hoàn tác (rollback)** thao tác thêm gần nhất!

---

## Ý tưởng thuật toán

Xét $q$ truy vấn theo thứ tự thời gian $t = 0, 1, \dots, q-1$. Mỗi phần tử $x$ được thêm vào tại thời điểm $l$ và bị xóa tại thời điểm $r$ (nếu không bị xóa trước khi kết thúc, đặt $r = q - 1$). Khi đó, phần tử $x$ **tồn tại** đúng trên đoạn thời gian $[l, r]$.

Ta xây dựng một **Cây Phân Đoạn (Segment Tree) trên trục thời gian $[0, q-1]$**:
1. Với mỗi phần tử $x$ có khoảng sống $[l, r]$, ta đẩy $x$ vào tối đa $O(\log q)$ đỉnh trên Segment Tree sao cho hợp các đoạn của những đỉnh này phủ đúng $[l, r]$.
2. Thực hiện duyệt **DFS** trên Segment Tree từ gốc xuống các lá:
   - Khi đi vào đỉnh $v$: **thêm** tất cả các phần tử được gắn tại đỉnh $v$ vào cấu trúc dữ liệu.
   - Nếu $v$ là đỉnh lá ứng với thời điểm $t$: lúc này cấu trúc dữ liệu đang chứa **chính xác tập các phần tử còn sống tại thời điểm $t$**! Nếu thời điểm $t$ là một truy vấn hỏi đáp, ta lấy ngay kết quả.
   - Đệ quy xuống con trái và con phải của $v$.
   - Khi rời khỏi đỉnh $v$: **hoàn tác (rollback)** tất cả các phần tử đã thêm ở bước vào đỉnh $v$ theo thứ tự ngược lại (LIFO).

---

## Điều kiện để hỗ trợ Rollback

Để có thể hoàn tác thao tác thêm gần nhất trong cùng độ phức tạp $O(T(n))$:
- Ta **không dùng các tối ưu có độ phức tạp khấu hao** (*amortized*) làm thay đổi cấu trúc sâu như **nén đường đi (path compression)** trong DSU.
- Thay vào đó, với DSU ta chỉ dùng **gộp theo hạng / kích thước (union by rank / size)**. Mỗi thao tác `unite` chỉ sửa đúng 2 biến (`parent` và `rank`/`size`) và lưu lại giá trị cũ vào một ngăn xếp `history`.
- Khi rollback, ta chỉ việc lấy bản ghi trên đỉnh ngăn xếp và khôi phục lại giá trị cũ trong $O(1)$!
- Độ phức tạp của mỗi lần `unite` và `find` trong DSU Rollback là $O(\log n)$ (trường hợp xấu nhất, không khấu hao).

---

## Độ phức tạp

Giả sử có $q$ truy vấn và mỗi thao tác thêm/hoàn tác trong cấu trúc dữ liệu tốn $O(T(n))$:
- Mỗi phần tử có khoảng sống $[l, r]$ được gắn vào tối đa $O(\log q)$ đỉnh của Segment Tree.
- Trong quá trình DFS, mỗi bản sao gắn tại một đỉnh được thêm đúng 1 lần và rollback đúng 1 lần.
- Tổng thời gian:
  $$O(q \cdot T(n) \log q)$$
- Bộ nhớ: $O(q \log q + \text{bộ nhớ của cấu trúc dữ liệu})$.

---

## Bài toán kinh điển: Dynamic Connectivity (Đếm thành phần liên thông động)

Cho đồ thị vô hướng $n$ đỉnh ban đầu không có cạnh, và $q$ truy vấn thuộc 3 loại:
- `+ u v`: thêm cạnh $(u, v)$.
- `- u v`: xóa cạnh $(u, v)$.
- `?`: hỏi hiện tại đồ thị có bao nhiêu thành phần liên thông.

### Cài đặt C++ (DSU Rollback + Segment Tree trên thời gian)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DsuSave {
    int v, rnkv, u, rnku;
};

struct DsuWithRollback {
    vector<int> p, rnk;
    int comps;
    stack<DsuSave> op;

    DsuWithRollback(int n = 0) { init(n); }

    void init(int n) {
        p.resize(n);
        rnk.assign(n, 0);
        iota(p.begin(), p.end(), 0);
        comps = n;
        while (!op.empty()) op.pop();
    }

    // KHÔNG dùng path compression để hỗ trợ rollback O(1)
    int find_set(int v) const {
        return (v == p[v]) ? v : find_set(p[v]);
    }

    bool unite(int v, int u) {
        v = find_set(v);
        u = find_set(u);
        if (v == u) return false;
        comps--;
        if (rnk[v] > rnk[u]) swap(v, u);
        op.push({v, rnk[v], u, rnk[u]});
        p[v] = u;
        if (rnk[u] == rnk[v]) rnk[u]++;
        return true;
    }

    void rollback() {
        if (op.empty()) return;
        DsuSave x = op.top();
        op.pop();
        comps++;
        p[x.v] = x.v;
        rnk[x.v] = x.rnkv;
        p[x.u] = x.u;
        rnk[x.u] = x.rnku;
    }
};

struct Edge {
    int u, v;
};

struct QueryTree {
    vector<vector<Edge>> t;
    DsuWithRollback dsu;
    int T;

    QueryTree(int T, int n) : T(T), dsu(n) {
        t.resize(4 * max(1, T));
    }

    void add_to_tree(int v, int l, int r, int ul, int ur, Edge e) {
        if (ul > ur) return;
        if (l == ul && r == ur) {
            t[v].push_back(e);
            return;
        }
        int mid = (l + r) / 2;
        add_to_tree(v * 2, l, mid, ul, min(ur, mid), e);
        add_to_tree(v * 2 + 1, mid + 1, r, max(ul, mid + 1), ur, e);
    }

    void add_edge(Edge e, int l, int r) {
        add_to_tree(1, 0, T - 1, l, r, e);
    }

    void dfs(int v, int l, int r, vector<int>& ans) {
        int pushed = 0;
        for (const Edge& e : t[v]) {
            if (dsu.unite(e.u, e.v)) pushed++;
        }
        if (l == r) {
            ans[l] = dsu.comps;
        } else {
            int mid = (l + r) / 2;
            dfs(v * 2, l, mid, ans);
            dfs(v * 2 + 1, mid + 1, r, ans);
        }
        while (pushed--) dsu.rollback();
    }

    vector<int> solve() {
        vector<int> ans(T);
        if (T > 0) dfs(1, 0, T - 1, ans);
        return ans;
    }
};
```

### Phiên bản Python

```python
class DsuWithRollback:
    def __init__(self, n: int):
        self.p = list(range(n))
        self.rnk = [0] * n
        self.comps = n
        self.history = []

    def find(self, v: int) -> int:
        while v != self.p[v]:
            v = self.p[v]
        return v

    def unite(self, u: int, v: int) -> bool:
        u, v = self.find(u), self.find(v)
        if u == v:
            return False
        if self.rnk[u] > self.rnk[v]:
            u, v = v, u
        self.history.append((u, self.rnk[u], v, self.rnk[v]))
        self.p[u] = v
        if self.rnk[u] == self.rnk[v]:
            self.rnk[v] += 1
        self.comps -= 1
        return True

    def rollback(self):
        u, rnku, v, rnkv = self.history.pop()
        self.p[u] = u
        self.rnk[u] = rnku
        self.p[v] = v
        self.rnk[v] = rnkv
        self.comps += 1


class QueryTree:
    def __init__(self, q: int, n: int):
        self.q = q
        self.dsu = DsuWithRollback(n)
        self.tree = [[] for _ in range(4 * max(1, q))]

    def add_edge(self, u: int, v: int, l: int, r: int):
        def _add(node, tl, tr, ql, qr):
            if ql > qr:
                return
            if tl == ql and tr == qr:
                self.tree[node].append((u, v))
                return
            tm = (tl + tr) // 2
            _add(node * 2, tl, tm, ql, min(qr, tm))
            _add(node * 2 + 1, tm + 1, tr, max(ql, tm + 1), qr)
        _add(1, 0, self.q - 1, l, r)

    def solve(self):
        ans = [0] * self.q
        if self.q == 0:
            return ans

        def _dfs(node, tl, tr):
            pushed = 0
            for u, v in self.tree[node]:
                if self.dsu.unite(u, v):
                    pushed += 1
            if tl == tr:
                ans[tl] = self.dsu.comps
            else:
                tm = (tl + tr) // 2
                _dfs(node * 2, tl, tm)
                _dfs(node * 2 + 1, tm + 1, tr)
            for _ in range(pushed):
                self.dsu.rollback()

        _dfs(1, 0, self.q - 1)
        return ans
```

---

## Các lưu ý thực chiến

- **Chỉ gán chỉ số thời gian cho truy vấn hỏi (`?`)**: nếu giữa hai lần hỏi có nhiều thao tác `+`/`-`, ta không cần tạo lá riêng cho các thao tác cập nhật — chỉ cần đánh số thời gian $0, 1, \dots, K-1$ cho đúng $K$ truy vấn hỏi, giúp cây nhỏ gọn và nhanh hơn đáng kể.
- **Nhiều cạnh giống nhau (đa cạnh)**: dùng `map<pair<int,int>, vector<int>>` (lưu stack thời điểm thêm) thay vì một số nguyên đơn để xử lý chính xác trường hợp cùng một cạnh được thêm nhiều lần trước khi xóa.
- Kỹ thuật này áp dụng được cho mọi cấu trúc chỉ-thêm có rollback: **DSU kiểm tra đồ thị hai phía (Bipartite DSU)**, **XOR Linear Basis**, **Knapsack DP**, **Convex Hull Trick**.

---

## Bài tập luyện tập

- [Codeforces Gym - Connect and Disconnect](https://codeforces.com/gym/100551/problem/A)
- [Codeforces - F. Extending Set of Points](https://codeforces.com/contest/1140/problem/F)
- [Codeforces - E. Painting Edges](https://codeforces.com/contest/576/problem/E)
- [Codeforces - F. Make It Connected](https://codeforces.com/contest/813/problem/F)
- [CSES - Dynamic Connectivity](https://cses.fi/problemset/task/2133)

---

## Tài liệu tham khảo

- [CP-Algorithms — Deleting from a data structure in O(T(n) log n)](https://cp-algorithms.com/data_structures/deleting_ds.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
