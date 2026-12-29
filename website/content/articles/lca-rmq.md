# LCA — Euler Tour, RMQ & Thuật Toán Farach-Colton–Bender $O(1)$

Trong khi Binary Lifting trả lời mỗi truy vấn LCA trong $O(\log n)$, ta hoàn toàn có thể đưa thời gian truy vấn LCA xuống **$O(1)$ tuyệt đối** bằng cách **quy bài toán LCA về bài toán tìm phần tử nhỏ nhất trên đoạn (RMQ)** thông qua **Euler Tour**!

Hơn nữa, nhờ tính chất đặc biệt *"hai phần tử kề nhau trong mảng độ sâu chỉ chênh lệch đúng $\pm 1$"*, thuật toán **Farach-Colton và Bender** còn giảm luôn cả thời gian tiền xử lý xuống tuyến tính **$O(n)$** và truy vấn **$O(1)$**!

---

## 1. Quy LCA về RMQ qua Euler Tour

Thực hiện duyệt DFS từ gốc cây và ghi lại dãy **Euler Tour** `euler[]`:
- Mỗi khi **bước vào** đỉnh $v$: thêm $v$ vào `euler`.
- Mỗi khi **quay trở lại** $v$ từ một đỉnh con $u$: lại thêm $v$ vào `euler`.

Tổng độ dài mảng `euler` đúng bằng $2n - 1$. Gọi `first[v]` là vị trí xuất hiện đầu tiên của đỉnh $v$ trong `euler`, và `height[v]` là độ sâu của $v$.

### Bổ đề cốt lõi
Giả sử $\text{first}[u] \le \text{first}[v]$. Khi đó, **$\text{LCA}(u, v)$ chính là đỉnh có độ sâu `height` nhỏ nhất** nằm trong đoạn con `euler[first[u] .. first[v]]`!

**Chứng minh ngắn**:
- Mọi đỉnh xuất hiện trong đoạn từ lúc thăm $u$ đến lúc thăm $v$ đều phải nằm trong cây con gốc $\text{LCA}(u, v)$, nên không đỉnh nào có độ sâu nhỏ hơn $\text{height}[\text{LCA}(u, v)]$.
- Để đi từ cây con chứa $u$ sang cây con chứa $v$, DFS **bắt buộc phải quay ngược lên qua $\text{LCA}(u, v)$** ít nhất một lần, nên $\text{LCA}(u, v)$ chắc chắn có mặt trong đoạn và đạt độ sâu nhỏ nhất duy nhất!

### Kết hợp với Sparse Table: Tiền xử lý $O(n \log n)$, Truy vấn $O(1)$
Chỉ cần dựng **Sparse Table** trên mảng `euler` (độ dài $2n - 1$) theo khóa `height[v]`:
- **Tiền xử lý**: $O(n \log n)$.
- **Truy vấn LCA**: **$O(1)$** (cực kỳ nhanh trong thực chiến — thường nhanh hơn Binary Lifting gấp 3–5 lần khi có $10^6$ truy vấn!).

---

## 2. Thuật toán Farach-Colton và Bender: Tiền xử lý $O(n)$, Truy vấn $O(1)$

Mảng độ sâu của Euler Tour thỏa mãn tính chất **$\pm 1$ RMQ**:
$$|\text{height}[\text{euler}[i]] - \text{height}[\text{euler}[i + 1]]| = 1 \quad \forall i$$

Kỹ thuật **Method of Four Russians** chia mảng độ dài $M = 2n - 1$ thành các khối nhỏ có kích thước:
$$B = \max\!\left(1,\ \left\lfloor \frac{\log_2 M}{2} \right\rfloor\right)$$

1. **Giữa các khối khác nhau**: Số lượng khối là $K = M / B = O(n / \log n)$. Dựng **Sparse Table** trên $K$ giá trị nhỏ nhất của từng khối tốn:
   $$O(K \log K) = O\!\left(\frac{n}{\log n} \cdot \log n\right) = O(n)$$
2. **Bên trong cùng một khối kích thước $B$**:
   - Hình dạng tương đối của một khối chỉ phụ thuộc vào $B - 1$ dấu tăng/giảm ($+1$ hoặc $-1$), được mã hóa gọn thành một **bitmask $(B-1)$ bit**!
   - Số lượng bitmask khác nhau chỉ tối đa là:
     $$2^{B - 1} \le 2^{\frac{1}{2}\log_2 M} = \sqrt{M}$$
   - Ta tính trước bảng RMQ cho mọi bitmask có thể trong thời gian $O(\sqrt{M} \cdot B^2) = o(n)$!
3. **Trả lời truy vấn $[l, r]$ trong $O(1)$**:
   - Nếu $l, r$ cùng một khối: tra trực tiếp bảng bitmask của khối đó trong $O(1)$.
   - Nếu $l, r$ khác khối: lấy min của (đuôi khối $l$, đoạn khối giữa bằng Sparse Table, đầu khối $r$) — đúng 3 lần tra bảng $O(1)$!

---

## 3. Chiều ngược lại: Giải RMQ tổng quát trong $\langle O(n), O(1) \rangle$ bằng LCA (Cây Descartes)

Từ bất kỳ mảng số $A[0 \dots n-1]$ nào, ta dựng **Cây Descartes (Cartesian Tree)** trong **$O(n)$** bằng ngăn xếp đơn điệu:
- Gốc là phần tử nhỏ nhất của toàn mảng.
- Con trái là Cây Descartes của nửa bên trái; con phải là Cây Descartes của nửa bên phải.
- Khi đó, $\min_{l \le i \le r} A[i]$ **chính xác bằng $\text{LCA}(l, r)$** trên Cây Descartes!
- Kết hợp với Farach-Colton–Bender, mọi bài toán RMQ tĩnh tổng quát đều giải được trong **tiền xử lý $O(n)$, truy vấn $O(1)$**!

---

## Cài đặt

### Phiên bản C++ (Euler Tour + Sparse Table — $\langle O(n \log n), O(1) \rangle$, tối ưu thực chiến)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct EulerSparseLCA {
    int n;
    vector<int> first, height, euler, lg;
    vector<vector<int>> st;

    EulerSparseLCA(int n, const vector<vector<int>>& adj, int root = 0)
        : n(n), first(n, -1), height(n, 0) {
        euler.reserve(2 * n);
        dfs(root, -1, 0, adj);

        int m = (int)euler.size();
        lg.assign(m + 1, 0);
        for (int i = 2; i <= m; i++) lg[i] = lg[i >> 1] + 1;

        int K = lg[m] + 1;
        st.assign(K, vector<int>(m));
        st[0] = euler;

        for (int k = 1; k < K; k++) {
            int half = 1 << (k - 1);
            for (int i = 0; i + (1 << k) <= m; i++) {
                int a = st[k - 1][i];
                int b = st[k - 1][i + half];
                st[k][i] = (height[a] < height[b]) ? a : b;
            }
        }
    }

    void dfs(int v, int p, int h, const vector<vector<int>>& adj) {
        height[v] = h;
        first[v] = (int)euler.size();
        euler.push_back(v);
        for (int u : adj[v]) {
            if (u == p) continue;
            dfs(u, v, h + 1, adj);
            euler.push_back(v);
        }
    }

    // Trả lời LCA(u, v) trong đúng O(1)
    int lca(int u, int v) const {
        int l = first[u], r = first[v];
        if (l > r) swap(l, r);
        int k = lg[r - l + 1];
        int a = st[k][l];
        int b = st[k][r - (1 << k) + 1];
        return (height[a] < height[b]) ? a : b;
    }

    int dist(int u, int v) const {
        return height[u] + height[v] - 2 * height[lca(u, v)];
    }
};
```

### Phiên bản Python (Euler Tour + Sparse Table — truy vấn $O(1)$)

```python
class EulerSparseLCA:
    def __init__(self, n: int, adj: list[list[int]], root: int = 0):
        self.height = [0] * n
        self.first = [-1] * n
        euler = []

        # DFS không đệ quy sinh Euler Tour
        stack = [(root, -1, 0)]
        while stack:
            v, p, idx = stack.pop()
            if idx == 0:
                self.first[v] = len(euler)
                euler.append(v)
            if idx < len(adj[v]):
                u = adj[v][idx]
                stack.append((v, p, idx + 1))
                if u != p:
                    self.height[u] = self.height[v] + 1
                    stack.append((u, v, 0))
            elif p != -1:
                euler.append(p)

        m = len(euler)
        self.lg = [0] * (m + 1)
        for i in range(2, m + 1):
            self.lg[i] = self.lg[i >> 1] + 1

        K = self.lg[m] + 1
        st = [euler]
        h = self.height
        for k in range(1, K):
            prev = st[k - 1]
            half = 1 << (k - 1)
            row = [
                prev[i] if h[prev[i]] < h[prev[i + half]] else prev[i + half]
                for i in range(m - (1 << k) + 1)
            ]
            st.append(row)
        self.st = st

    def lca(self, u: int, v: int) -> int:
        l, r = self.first[u], self.first[v]
        if l > r:
            l, r = r, l
        k = self.lg[r - l + 1]
        a = self.st[k][l]
        b = self.st[k][r - (1 << k) + 1]
        return a if self.height[a] < self.height[b] else b
```

---

## So sánh các phương pháp LCA

| Phương pháp | Tiền xử lý | Truy vấn | Bộ nhớ | Ghi chú |
|---|---|---|---|---|
| Binary Lifting | $O(n \log n)$ | $O(\log n)$ | $O(n \log n)$ | Dễ mở rộng cho truy vấn trên đường đi |
| Euler Tour + Sparse Table | $O(n \log n)$ | **$O(1)$** | $O(n \log n)$ | Nhanh nhất trong thực chiến |
| **Farach-Colton–Bender** | **$O(n)$** | **$O(1)$** | **$O(n)$** | Tối ưu tiệm cận lý thuyết |
| Tarjan Offline (DSU) | — | $O(\alpha(n))$ | $O(n + q)$ | Yêu cầu biết trước truy vấn |

---

## Bài tập luyện tập

- [Library Checker - Lowest Common Ancestor](https://judge.yosupo.jp/problem/lca)
- [Library Checker - Static RMQ](https://judge.yosupo.jp/problem/staticrmq)
- [CSES - Company Queries II](https://cses.fi/problemset/task/1688)
- [SPOJ - DISQUERY (Distance Query)](https://www.spoj.com/problems/DISQUERY/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Lowest Common Ancestor](https://cp-algorithms.com/graph/lca.html)
- [CP-Algorithms — LCA - Farach-Colton and Bender algorithm](https://cp-algorithms.com/graph/lca_farachcoltonbender.html)
- [CP-Algorithms — Solve RMQ by finding LCA](https://cp-algorithms.com/graph/rmq_linear.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
