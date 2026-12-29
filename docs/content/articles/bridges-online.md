# Tìm Cầu Trực Tuyến (Finding Bridges Online)

Cho đồ thị vô hướng ban đầu gồm $n$ đỉnh và chưa có cạnh nào. Ta nhận lần lượt từng cạnh $(u, v)$ được thêm vào đồ thị (*online*). Sau mỗi lần thêm cạnh, ta cần trả lời **hiện tại đồ thị đang có bao nhiêu cạnh cầu** (và hai đỉnh bất kỳ có thuộc cùng một thành phần song liên thông cạnh hay không).

Bài toán này có thể giải trong thời gian trung bình **$O(\log n)$** cho mỗi lần thêm cạnh bằng cách kết hợp **hai Disjoint Set Union (DSU)** cùng cấu trúc **Bridge Tree** (rừng cây các thành phần song liên thông cạnh).

---

## Ý tưởng thuật toán

Ta duy trì một rừng cây các **thành phần song liên thông cạnh** (*2-edge-connected components — 2ECC*):
- Mỗi nút trong rừng là một 2ECC.
- Mỗi cạnh trong rừng chính là một **cầu** hiện tại của đồ thị!

Để quản lý rừng cây này hiệu quả, ta dùng **2 DSU** kết hợp mảng cha `par[]`:
1. `dsu_2ecc`: quản lý tập các đỉnh thuộc cùng một 2ECC (đại diện của một đỉnh $v$ là `find_2ecc(v)`).
2. `dsu_cc`: quản lý các thành phần liên thông lớn (mỗi cây trong rừng Bridge Tree là một tập hợp trong `dsu_cc`), kèm kích thước `dsu_cc_size[]`.
3. `par[v]`: đỉnh cha của thành phần 2ECC chứa $v$ trên Bridge Tree (hoặc `-1` nếu là gốc cây).

### Hai trường hợp khi thêm cạnh $(a, b)$

Đặt $a \leftarrow \text{find\_2ecc}(a)$ và $b \leftarrow \text{find\_2ecc}(b)$. Nếu $a = b$ thì hai đỉnh đã ở cùng một 2ECC, không có gì thay đổi.

#### Trường hợp 1: $a$ và $b$ ở hai thành phần liên thông khác nhau (`find_cc(a) != find_cc(b)`)
- Cạnh mới nối hai cây riêng biệt trong Bridge Tree nên nó chắc chắn trở thành **một cầu mới** (`bridges++`).
- Để nối hai cây và duy trì mảng `par[]`, ta áp dụng kỹ thuật **gộp nhỏ vào lớn (Small-to-Large)**: chọn cây có kích thước nhỏ hơn (giả sử cây chứa $a$), **đổi gốc** (*re-root*) cây đó về đỉnh $a$ bằng cách đảo ngược các con trỏ `par[]` từ $a$ lên gốc cũ, rồi gắn `par[a] = b` và gộp `dsu_cc`.
- Vì mỗi lần đổi gốc kích thước thành phần của mỗi đỉnh trong cây nhỏ tăng ít nhất gấp đôi, mỗi đỉnh chỉ bị đổi gốc tối đa $O(\log n)$ lần trong toàn bộ thuật toán!

#### Trường hợp 2: $a$ và $b$ ở cùng một thành phần liên thông (`find_cc(a) == find_cc(b)`)
- Cạnh mới $(a, b)$ tạo thành một **chu trình** trên Bridge Tree đi qua tất cả các cạnh cầu trên đường đi từ $a$ đến $b$ (qua tổ tiên chung gần nhất $\text{LCA}(a, b)$).
- **Mọi cạnh cầu trên đường đi từ $a$ đến $b$ đều không còn là cầu nữa**, và tất cả các 2ECC dọc theo đường đi đó hợp nhất thành **một 2ECC duy nhất**!
- Để tìm $\text{LCA}(a, b)$ nhanh trong thời gian tỷ lệ với **độ dài đường đi bị nén** (chỉ $O(k)$ khi nén $k$ cạnh, không cần duyệt lên tận gốc):
  - Ta cho hai con trỏ xuất phát từ $a$ và $b$ **nhảy luân phiên từng bước một** lên cha trên Bridge Tree, đánh dấu các đỉnh đã qua bằng `last_visit[v] = lca_iteration`.
  - Đỉnh đầu tiên gặp lại dấu `lca_iteration` chính là `lca`!
  - Sau đó nén toàn bộ các đỉnh trên đường từ $a \to \text{lca}$ và $b \to \text{lca}$ vào `dsu_2ecc` với gốc chung là `lca`, giảm `bridges` tương ứng với mỗi cạnh bị nén.

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

struct OnlineBridges {
    int n, bridges, lca_iter;
    vector<int> par, dsu_2ecc, dsu_cc, dsu_cc_size, last_visit;

    OnlineBridges(int n = 0) { init(n); }

    void init(int n_) {
        n = n_;
        bridges = 0;
        lca_iter = 0;
        par.assign(n, -1);
        dsu_2ecc.resize(n);
        dsu_cc.resize(n);
        dsu_cc_size.assign(n, 1);
        last_visit.assign(n, 0);
        iota(dsu_2ecc.begin(), dsu_2ecc.end(), 0);
        iota(dsu_cc.begin(), dsu_cc.end(), 0);
    }

    int find_2ecc(int v) {
        if (v == -1) return -1;
        return dsu_2ecc[v] == v ? v : dsu_2ecc[v] = find_2ecc(dsu_2ecc[v]);
    }

    int find_cc(int v) {
        v = find_2ecc(v);
        return dsu_cc[v] == v ? v : dsu_cc[v] = find_cc(dsu_cc[v]);
    }

    void make_root(int v) {
        v = find_2ecc(v);
        int root = v, child = -1;
        while (v != -1) {
            int p = find_2ecc(par[v]);
            par[v] = child;
            dsu_cc[v] = root;
            child = v;
            v = p;
        }
        dsu_cc_size[root] = dsu_cc_size[child];
    }

    void merge_path(int a, int b) {
        ++lca_iter;
        vector<int> path_a, path_b;
        int lca = -1;

        while (lca == -1) {
            if (a != -1) {
                a = find_2ecc(a);
                path_a.push_back(a);
                if (last_visit[a] == lca_iter) {
                    lca = a;
                    break;
                }
                last_visit[a] = lca_iter;
                a = par[a];
            }
            if (b != -1) {
                b = find_2ecc(b);
                path_b.push_back(b);
                if (last_visit[b] == lca_iter) {
                    lca = b;
                    break;
                }
                last_visit[b] = lca_iter;
                b = par[b];
            }
        }

        for (int v : path_a) {
            dsu_2ecc[v] = lca;
            if (v == lca) break;
            --bridges;
        }
        for (int v : path_b) {
            dsu_2ecc[v] = lca;
            if (v == lca) break;
            --bridges;
        }
    }

    void add_edge(int a, int b) {
        a = find_2ecc(a);
        b = find_2ecc(b);
        if (a == b) return;

        int ca = find_cc(a);
        int cb = find_cc(b);

        if (ca != cb) {
            ++bridges;
            if (dsu_cc_size[ca] > dsu_cc_size[cb]) {
                swap(a, b);
                swap(ca, cb);
            }
            make_root(a);
            par[a] = dsu_cc[a] = b;
            dsu_cc_size[cb] += dsu_cc_size[a];
        } else {
            merge_path(a, b);
        }
    }
};
```

### Phiên bản Python

```python
class OnlineBridges:
    def __init__(self, n: int):
        self.n = n
        self.bridges = 0
        self.lca_iter = 0
        self.par = [-1] * n
        self.dsu_2ecc = list(range(n))
        self.dsu_cc = list(range(n))
        self.dsu_cc_size = [1] * n
        self.last_visit = [0] * n

    def find_2ecc(self, v: int) -> int:
        if v == -1:
            return -1
        root = v
        while self.dsu_2ecc[root] != root:
            root = self.dsu_2ecc[root]
        while self.dsu_2ecc[v] != root:
            nxt = self.dsu_2ecc[v]
            self.dsu_2ecc[v] = root
            v = nxt
        return root

    def find_cc(self, v: int) -> int:
        v = self.find_2ecc(v)
        root = v
        while self.dsu_cc[root] != root:
            root = self.dsu_cc[root]
        while self.dsu_cc[v] != root:
            nxt = self.dsu_cc[v]
            self.dsu_cc[v] = root
            v = nxt
        return root

    def _make_root(self, v: int) -> None:
        v = self.find_2ecc(v)
        root = v
        child = -1
        while v != -1:
            p = self.find_2ecc(self.par[v])
            self.par[v] = child
            self.dsu_cc[v] = root
            child = v
            v = p
        self.dsu_cc_size[root] = self.dsu_cc_size[child]

    def _merge_path(self, a: int, b: int) -> None:
        self.lca_iter += 1
        it = self.lca_iter
        path_a, path_b = [], []
        lca = -1

        while lca == -1:
            if a != -1:
                a = self.find_2ecc(a)
                path_a.append(a)
                if self.last_visit[a] == it:
                    lca = a
                    break
                self.last_visit[a] = it
                a = self.par[a]
            if b != -1:
                b = self.find_2ecc(b)
                path_b.append(b)
                if self.last_visit[b] == it:
                    lca = b
                    break
                self.last_visit[b] = it
                b = self.par[b]

        for v in path_a:
            self.dsu_2ecc[v] = lca
            if v == lca:
                break
            self.bridges -= 1
        for v in path_b:
            self.dsu_2ecc[v] = lca
            if v == lca:
                break
            self.bridges -= 1

    def add_edge(self, a: int, b: int) -> None:
        a = self.find_2ecc(a)
        b = self.find_2ecc(b)
        if a == b:
            return
        ca, cb = self.find_cc(a), self.find_cc(b)
        if ca != cb:
            self.bridges += 1
            if self.dsu_cc_size[ca] > self.dsu_cc_size[cb]:
                a, b = b, a
                ca, cb = cb, ca
            self._make_root(a)
            self.par[a] = self.dsu_cc[a] = b
            self.dsu_cc_size[cb] += self.dsu_cc_size[a]
        else:
            self._merge_path(a, b)
```

---

## Phân tích độ phức tạp

- **Đổi gốc (`make_root`)**: mỗi lần chỉ đổi gốc cây nhỏ hơn, nên mỗi đỉnh bị đổi gốc tối đa $\log_2 n$ lần $\implies$ tổng $O(n \log n)$.
- **Nén chu trình (`merge_path`)**: mỗi bước nhảy trên hai đường đi luân phiên đều tỷ lệ với số cầu bị xóa vĩnh viễn. Tổng số cầu bị xóa trong toàn bộ quá trình không vượt quá $n - 1$ $\implies$ tổng $O(n \log n)$.
- **Tổng cho $m$ lần thêm cạnh**: $O(n \log n + m \log n)$ thời gian và $O(n)$ bộ nhớ.

---

## Bài tập luyện tập

- [SPOJ - GRAFFDEF (King Graffs Defense)](https://www.spoj.com/problems/GRAFFDEF/)
- [Codeforces Gym - Bridges Online (100551)](https://codeforces.com/gym/100551/problem/B)
- [Library Checker - Two-Edge-Connected Components](https://judge.yosupo.jp/problem/two_edge_connected_components)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding Bridges Online](https://cp-algorithms.com/graph/bridge-searching-online.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
