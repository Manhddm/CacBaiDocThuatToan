# Lát Cắt Toàn Cục — Stoer–Wagner & Độ Liên Thông Cạnh/Đỉnh

Cho đồ thị **vô hướng** có trọng số không âm $G = (V, E)$ gồm $n$ đỉnh. Khác với bài toán lát cắt $s$-$t$ cực tiểu (cố định sẵn hai đỉnh nguồn và đích), bài toán **Lát cắt cực tiểu toàn cục (Global Minimum Cut)** yêu cầu chia tập đỉnh $V$ thành hai tập không rỗng $A$ và $B$ sao cho **tổng trọng số các cạnh nối giữa $A$ và $B$ là nhỏ nhất trên toàn đồ thị**.

Nếu thử chạy Max-Flow giữa đỉnh $0$ và từng đỉnh $t = 1, \dots, n-1$, ta cần $n - 1$ lần chạy Max-Flow. **Thuật toán Stoer–Wagner** giải trực tiếp bài toán này mà **không cần luồng cực đại** chỉ trong **$O(V^3)$**!

---

## Ý tưởng thuật toán Stoer–Wagner

Thuật toán dựa trên một quan sát đơn giản nhưng cực mạnh: với hai đỉnh bất kỳ $s$ và $t$, hoặc:
1. Lát cắt toàn cục tách rời $s$ và $t$ (khi đó nó chính là lát cắt $s$-$t$ cực tiểu), **HOẶC**
2. $s$ và $t$ nằm cùng một phía trong lát cắt toàn cục (khi đó ta có thể **co gộp hai đỉnh $s$ và $t$ thành một đỉnh duy nhất** mà không làm thay đổi giá trị lát cắt toàn cục!).

### Thủ tục *Maximum Adjacency Search* (mỗi pha $O(V^2)$)

Ở mỗi pha (tổng cộng $n - 1$ pha, mỗi pha giảm số đỉnh của đồ thị đi $1$):
1. Khởi tạo tập $A$ gồm một đỉnh bất kỳ còn sống.
2. Lặp lại cho đến khi toàn bộ các đỉnh còn sống đều vào $A$:
   - Chọn đỉnh $v \notin A$ có **tổng trọng số các cạnh nối với tập $A$ lớn nhất** ($w(A, v) = \sum_{u \in A} w(u, v)$) — giống hệt thuật toán Prim nhưng chọn $\max$ thay vì $\min$!
   - Thêm $v$ vào $A$.
3. Gọi hai đỉnh được thêm vào **sau cùng** là $s$ (áp chót) và $t$ (cuối cùng).
4. **Định lý Stoer–Wagner**: Lát cắt tách riêng đỉnh cuối $t$ khỏi phần còn lại (có trọng số đúng bằng $w(A \setminus \{t\}, t)$) **chính là lát cắt $s$-$t$ cực tiểu** của đồ thị hiện tại!
5. Cập nhật đáp án toàn cục `best = min(best, cut_of_the_phase)`.
6. **Gộp đỉnh $t$ vào đỉnh $s$** (cộng dồn trọng số các cạnh kề của $t$ vào $s$, xóa đỉnh $t$) rồi sang pha kế tiếp!

---

## Cài đặt Stoer–Wagner ($O(V^3)$)

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

// Nhận ma trận kề trọng số w[n][n] đối xứng (không âm)
// Trả về {giá trị lát cắt cực tiểu, danh sách các đỉnh thuộc một phía lát cắt}
pair<long long, vector<int>> stoer_wagner(vector<vector<long long>> w) {
    int n = (int)w.size();
    long long best_cost = INF;
    vector<int> best_cut;

    vector<vector<int>> co(n); // Lưu tập đỉnh gốc đã gộp vào từng đỉnh
    for (int i = 0; i < n; i++) co[i] = {i};

    for (int ph = 1; ph < n; ph++) {
        vector<long long> weight = w[0];
        size_t s = 0, t = 0;
        for (int it = 0; it < n - ph; it++) {
            weight[t] = -INF;
            s = t;
            t = max_element(weight.begin(), weight.end()) - weight.begin();
            for (int i = 0; i < n; i++) {
                weight[i] += w[t][i];
            }
        }
        if (weight[t] - w[t][t] < best_cost) {
            best_cost = weight[t] - w[t][t];
            best_cut = co[t];
        }
        // Gộp đỉnh t vào đỉnh s
        co[s].insert(co[s].end(), co[t].begin(), co[t].end());
        for (int i = 0; i < n; i++) {
            w[s][i] += w[t][i];
            w[i][s] = w[s][i];
        }
        w[0][t] = -INF; // Đánh dấu t đã bị xóa
    }
    return {best_cost, best_cut};
}
```

### Phiên bản Python

```python
def stoer_wagner(mat: list[list[int]]) -> tuple[int, list[int]]:
    n = len(mat)
    w = [row[:] for row in mat]
    co = [[i] for i in range(n)]
    INF = 10**18
    best_cost = INF
    best_cut = []

    for ph in range(1, n):
        weight = w[0][:]
        s = t = 0
        for _ in range(n - ph):
            weight[t] = -INF
            s = t
            t = max(range(n), key=lambda i: weight[i])
            for i in range(n):
                weight[i] += w[t][i]

        cut_val = weight[t] - w[t][t]
        if cut_val < best_cost:
            best_cost = cut_val
            best_cut = co[t][:]

        co[s].extend(co[t])
        for i in range(n):
            w[s][i] += w[t][i]
            w[i][s] = w[s][i]
        w[0][t] = -INF

    return best_cost, best_cut
```

---

## Độ liên thông cạnh & Độ liên thông đỉnh (Edge & Vertex Connectivity)

### 1. Độ liên thông cạnh $\lambda(G)$
Là số lượng **cạnh ít nhất** cần xóa để làm đồ thị mất liên thông.
- Với đồ thị vô hướng không trọng số, $\lambda(G)$ chính xác là **Lát cắt cực tiểu toàn cục** (mọi cạnh trọng số $1$): có thể tìm ngay bằng **Stoer–Wagner** trong $O(V^3)$ (hoặc chạy $V - 1$ lần Max-Flow giữa đỉnh $0$ và $t = 1 \dots V-1$).

### 2. Độ liên thông đỉnh $\kappa(G)$
Là số lượng **đỉnh ít nhất** cần xóa để làm đồ thị mất liên thông (hoặc chỉ còn 1 đỉnh).
- **Quy về Luồng cực đại (Vertex Splitting)**:
  - Tách mỗi đỉnh $v$ thành 2 đỉnh $v_{\text{in}}$ và $v_{\text{out}}$, nối cạnh có hướng $v_{\text{in}} \to v_{\text{out}}$ với sức chứa **$1$**.
  - Với mỗi cạnh gốc $(u, v)$, nối $u_{\text{out}} \to v_{\text{in}}$ và $v_{\text{out}} \to u_{\text{in}}$ với sức chứa $+\infty$.
  - Theo **Định lý Menger**, số đỉnh ít nhất cần xóa để tách rời cặp đỉnh không kề $(s, t)$ đúng bằng $\text{maxflow}(s_{\text{out}}, t_{\text{in}})$!
- Bất đẳng thức kinh điển (Whitney):
  $$\kappa(G) \le \lambda(G) \le \delta(G)$$
  (với $\delta(G)$ là bậc nhỏ nhất của một đỉnh trong đồ thị).

---

## Độ phức tạp

- **Stoer–Wagner**: $O(V^3)$ thời gian (hoặc $O(V E + V^2 \log V)$ với Fibonacci Heap), $O(V^2)$ bộ nhớ.

---

## Bài tập luyện tập

- [UVA 10989 - Bomb, Divide and Conquer](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1930)
- [POJ 2914 - Minimum Cut](http://poj.org/problem?id=2914)
- [Library Checker - Global Minimum Cut of Dynamic Star-Augmented Graph / Static](https://judge.yosupo.jp/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Minimum cut - Stoer-Wagner algorithm](https://cp-algorithms.com/graph/stoer_wagner.html)
- [CP-Algorithms — Edge connectivity / Vertex connectivity](https://cp-algorithms.com/graph/edge_vertex_connectivity.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
