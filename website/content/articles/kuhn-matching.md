# Cặp Ghép Cực Đại Đồ Thị Hai Phía — Thuật Toán Kuhn

Cho đồ thị hai phía $G = (L \cup R, E)$ với tập đỉnh trái gồm $n$ đỉnh và tập đỉnh phải gồm $k$ đỉnh. Một **cặp ghép (matching)** là tập con các cạnh sao cho **không có hai cạnh nào chung đỉnh**. Bài toán **Cặp ghép cực đại (Maximum Bipartite Matching)** yêu cầu tìm một cặp ghép có số lượng cạnh lớn nhất có thể.

**Thuật toán Kuhn** tìm cặp ghép cực đại bằng DFS tìm **đường mở (augmenting path)** cực kỳ ngắn gọn (chỉ khoảng 15 dòng code!) trong thời gian **$O(n \cdot m)$**.

---

## Định lý Berge & Đường mở (Augmenting Path)

Với một cặp ghép hiện tại $M$:
- Một đường đi đơn được gọi là **đường xen kẽ (alternating path)** nếu các cạnh của nó luân phiên không thuộc $M$ và thuộc $M$.
- Một đường xen kẽ bắt đầu và kết thúc tại **hai đỉnh chưa được ghép** gọi là **đường mở (augmenting path)**.

> **Định lý Berge (1957)**: Cặp ghép $M$ là **cực đại** khi và chỉ khi **không tồn tại đường mở nào** đối với $M$.

Khi tìm được một đường mở $P$, ta chỉ cần **đảo ngược trạng thái ghép** của mọi cạnh trên $P$ (cạnh chưa ghép $\to$ ghép, cạnh đang ghép $\to$ bỏ ghép): số cạnh trong $M$ lập tức tăng thêm đúng **$+1$**!

---

## Ý tưởng thuật toán Kuhn

Ta lưu mảng `mt[to]` là đỉnh bên trái đang được ghép với đỉnh `to` bên phải (hoặc `-1` nếu `to` đang tự do).

Duyệt lần lượt từng đỉnh $v$ thuộc tập trái $L$:
- Gọi hàm `try_kuhn(v)` để tìm một đường mở xuất phát từ $v$:
  - Duyệt mọi đỉnh kề `to` của $v$ (bên phải):
    - Nếu `to` chưa ghép (`mt[to] == -1`) **HOẶC** ta có thể đệ quy tìm đường mở mới cho người đang chiếm `to` là `try_kuhn(mt[to]) == true`:
      - Gán `mt[to] = v` và trả về `true`!

### Hai tối ưu nhỏ giúp Kuhn chạy nhanh gấp 5–10 lần trong thực tế
1. **Tham lam khởi tạo trước (Greedy Initial Matching)**: Trước khi chạy vòng lặp Kuhn chính, duyệt nhanh 1 lượt qua tất cả đỉnh trái $v$ — nếu có đỉnh kề `to` còn trống thì ghép luôn! Cách này thường ghép sẵn 80–90% số cặp ngay trong $O(m)$.
2. **Dùng dấu thời gian `used[v] == timer`** thay vì gọi `fill(used.begin(), used.end(), false)` ở mỗi lần thử để tránh tốn $O(n)$ khi thất bại sớm.

---

## Cài đặt

### Phiên bản C++ (Kuhn kèm khởi tạo tham lam + dấu thời gian)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct KuhnMatching {
    int n, k; // n đỉnh trái (0..n-1), k đỉnh phải (0..k-1)
    vector<vector<int>> adj;
    vector<int> mt, used;
    int timer = 0;

    KuhnMatching(int n, int k) : n(n), k(k), adj(n), mt(k, -1), used(n, 0) {}

    void add_edge(int u_left, int v_right) {
        adj[u_left].push_back(v_right);
    }

    bool try_kuhn(int v) {
        if (used[v] == timer) return false;
        used[v] = timer;
        // Ưu tiên 1: kiểm tra nhanh xem có đỉnh phải nào đang tự do không
        for (int to : adj[v]) {
            if (mt[to] == -1) {
                mt[to] = v;
                return true;
            }
        }
        // Ưu tiên 2: đệ quy đẩy đỉnh đang ghép sang lựa chọn khác
        for (int to : adj[v]) {
            if (try_kuhn(mt[to])) {
                mt[to] = v;
                return true;
            }
        }
        return false;
    }

    // Trả về {số cặp ghép cực đại, danh sách cặp (u_left, v_right)}
    pair<int, vector<pair<int, int>>> solve() {
        vector<bool> used_left(n, false);
        // Bước 1: Ghép tham lam nhanh
        for (int v = 0; v < n; v++) {
            for (int to : adj[v]) {
                if (mt[to] == -1) {
                    mt[to] = v;
                    used_left[v] = true;
                    break;
                }
            }
        }
        // Bước 2: Tìm đường mở cho các đỉnh trái chưa ghép
        for (int v = 0; v < n; v++) {
            if (used_left[v]) continue;
            timer++;
            try_kuhn(v);
        }

        vector<pair<int, int>> pairs;
        for (int to = 0; to < k; to++) {
            if (mt[to] != -1) pairs.push_back({mt[to], to});
        }
        return {(int)pairs.size(), pairs};
    }
};
```

### Phiên bản Python

```python
import sys
sys.setrecursionlimit(300000)

def kuhn_matching(n: int, k: int, adj: list[list[int]]):
    mt = [-1] * k
    used = [0] * n
    timer = 0

    def try_kuhn(v: int) -> bool:
        if used[v] == timer:
            return False
        used[v] = timer
        for to in adj[v]:
            if mt[to] == -1:
                mt[to] = v
                return True
        for to in adj[v]:
            if try_kuhn(mt[to]):
                mt[to] = v
                return True
        return False

    matched_left = [False] * n
    for v in range(n):
        for to in adj[v]:
            if mt[to] == -1:
                mt[to] = v
                matched_left[v] = True
                break

    for v in range(n):
        if matched_left[v]:
            continue
        timer += 1
        try_kuhn(v)

    pairs = [(mt[to], to) for to in range(k) if mt[to] != -1]
    return len(pairs), pairs
```

---

## Định lý König & Các bài toán tương đương trên đồ thị hai phía

Nhờ cặp ghép cực đại $M^*$ (kích thước $|M^*|$), ta giải được ngay loạt bài toán tối ưu nổi tiếng trên đồ thị hai phía:
1. **Tập phủ đỉnh nhỏ nhất (Minimum Vertex Cover — Định lý König)**: Kích thước **bằng đúng $|M^*|$**! Để truy vết: chạy DFS xen kẽ từ mọi đỉnh trái chưa ghép $\implies$ tập phủ đỉnh gồm *(các đỉnh trái KHÔNG thăm)* $\cup$ *(các đỉnh phải ĐÃ thăm)*.
2. **Tập độc lập lớn nhất (Maximum Independent Set)**: Là phần bù của tập phủ đỉnh nhỏ nhất $\implies$ kích thước bằng **$V - |M^*|$**.
3. **Phủ đường đi rời đỉnh nhỏ nhất trên DAG (Minimum Path Cover)**: Tách mỗi đỉnh $v$ thành $v_{\text{out}} \in L$ và $v_{\text{in}} \in R$ $\implies$ số đường đi tối thiểu bằng **$n - |M^*|$**!

---

## Độ phức tạp

- **Thuật toán Kuhn**: $O(n \cdot m)$ xấu nhất (luôn nên đặt tập có ít đỉnh hơn làm tập trái $L$).
- **Khi đồ thị lớn ($n, k \le 10^5$)**: Dùng **Dinic** hoặc **Hopcroft–Karp** để đạt **$O(m \sqrt{n})$**!

---

## Bài tập luyện tập

- [CSES - School Dance](https://cses.fi/problemset/task/1696)
- [SPOJ - MATCHING (Fast Maximum Matching)](https://www.spoj.com/problems/MATCHING/)
- [Codeforces - C. Painting the Fence / Dominoes on Grid](https://codeforces.com/problemset/problem/1404/E)
- [Codeforces - E. Guards in the Storehouse / König Theorem](https://codeforces.com/problemset/problem/498/C)

---

## Tài liệu tham khảo

- [CP-Algorithms — Kuhn's Algorithm for Maximum Bipartite Matching](https://cp-algorithms.com/graph/kuhn_maximum_bipartite_matching.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
