# Đường Đi & Chu Trình Euler (Thuật Toán Hierholzer)

- **Đường đi Euler** (*Eulerian path*) là một đường đi trong đồ thị đi qua **mỗi cạnh đúng một lần**.
- **Chu trình Euler** (*Eulerian circuit / cycle*) là đường đi Euler có đỉnh đầu trùng với đỉnh cuối.

Thuật toán **Hierholzer** tìm đường đi hoặc chu trình Euler (nếu tồn tại) chỉ trong thời gian tuyến tính **$O(n + m)$** bằng một ngăn xếp duy nhất!

---

## Điều kiện cần và đủ để tồn tại (Định lý Euler)

Xét tất cả các đỉnh có bậc khác $0$ (bỏ qua các đỉnh cô lập):

### 1. Đồ thị vô hướng
- **Điều kiện liên thông**: Mọi đỉnh có bậc $> 0$ phải nằm trong **cùng một thành phần liên thông**.
- **Chu trình Euler**: Tồn tại $\iff$ **mọi đỉnh đều có bậc chẵn**.
- **Đường đi Euler** (không khép kín): Tồn tại $\iff$ có **đúng $2$ đỉnh bậc lẻ** (đó chính là hai đầu mút bắt đầu và kết thúc của đường đi).

### 2. Đồ thị có hướng
- **Điều kiện liên thông**: Mọi đỉnh có cạnh liên thuộc phải thuộc cùng một thành phần liên thông yếu (nếu coi cạnh là vô hướng).
- **Chu trình Euler**: Tồn tại $\iff$ mọi đỉnh đều có **bậc vào bằng bậc ra**: $\deg^-(v) = \deg^+(v)\ \forall v$.
- **Đường đi Euler** (từ $s$ đến $t$): Tồn tại $\iff$
  - Đỉnh xuất phát $s$ có $\deg^+(s) - \deg^-(s) = 1$,
  - Đỉnh kết thúc $t$ có $\deg^-(t) - \deg^+(t) = 1$,
  - Mọi đỉnh còn lại có $\deg^+(v) = \deg^-(v)$.

---

## Thuật toán Hierholzer — $O(n + m)$

Ý tưởng then chốt của thuật toán Hierholzer là **đi liên tục theo các cạnh chưa dùng cho đến khi bị kẹt, rồi mới đưa đỉnh bị kẹt vào kết quả theo thứ tự ngược**:

1. Khởi tạo ngăn xếp `st` chứa đỉnh xuất phát `start` (với chu trình Euler chọn bất kỳ đỉnh có cạnh; với đường đi Euler chọn đỉnh bậc lẻ hoặc đỉnh có $\deg^+ - \deg^- = 1$).
2. Khi ngăn xếp `st` chưa rỗng:
   - Xét đỉnh `v = st.top()`.
   - Nếu `v` còn cạnh chưa đi qua: chọn một cạnh `(v, u)`, đánh dấu cạnh đó đã đi qua (với đồ thị có hướng chỉ cần tăng con trỏ `ptr[v]++`), và đẩy `u` lên ngăn xếp `st`.
   - Nếu `v` **không còn cạnh nào chưa đi qua**: lấy `v` ra khỏi ngăn xếp (`st.pop()`) và đẩy `v` vào cuối danh sách `path`.
3. Đảo ngược `path` sẽ thu được đúng thứ tự đường đi / chu trình Euler!
4. **Kiểm tra cuối cùng (cực kỳ quan trọng!)**: Đường đi/chu trình Euler chỉ hợp lệ nếu `path.size() == m + 1` (đã đi qua hết tất cả $m$ cạnh, đảm bảo đồ thị không bị tách thành nhiều thành phần chứa cạnh rời nhau!).

### Tại sao thuật toán Hierholzer đúng?
Khi bắt đầu từ `start` đi mãi cho đến khi không còn cạnh ra, ta chắc chắn kẹt tại đích (hoặc quay lại `start` đối với chu trình) — tạo thành đường đi chính. Nếu trên đường đi đó còn đỉnh $w$ chưa đi hết cạnh, phần đồ thị còn lại tại $w$ có mọi đỉnh bậc chẵn (hoặc $\deg^+ = \deg^-$), nên khi quay lui về $w$, thuật toán sẽ khám phá trọn vẹn một chu trình con bắt đầu và kết thúc tại $w$, rồi **chèn nối tiếp** chu trình con đó ngay vào vị trí của $w$ trong `path`!

---

## Cài đặt

### Phiên bản C++ (Cả Đồ thị vô hướng & Đồ thị có hướng)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Đường đi / Chu trình Euler trên ĐỒ THỊ VÔ HƯỚNG — O(n + m)
// Trả về danh sách m + 1 đỉnh, hoặc rỗng nếu không tồn tại
vector<int> euler_undirected(int n, const vector<pair<int, int>>& edges) {
    int m = (int)edges.size();
    vector<vector<pair<int, int>>> adj(n);
    vector<int> deg(n, 0);
    for (int i = 0; i < m; i++) {
        auto [u, v] = edges[i];
        adj[u].push_back({v, i});
        adj[v].push_back({u, i});
        deg[u]++;
        deg[v]++;
    }

    vector<int> odd;
    int start = -1;
    for (int i = 0; i < n; i++) {
        if (deg[i] % 2 != 0) odd.push_back(i);
        if (deg[i] > 0 && start == -1) start = i;
    }

    if (m == 0) return {0};
    if (!odd.empty() && odd.size() != 2) return {};
    if (odd.size() == 2) start = odd[0];

    vector<bool> used_edge(m, false);
    vector<int> ptr(n, 0), st = {start}, path;
    path.reserve(m + 1);

    while (!st.empty()) {
        int v = st.back();
        while (ptr[v] < (int)adj[v].size() && used_edge[adj[v][ptr[v]].second]) {
            ptr[v]++;
        }
        if (ptr[v] == (int)adj[v].size()) {
            path.push_back(v);
            st.pop_back();
        } else {
            auto [to, eid] = adj[v][ptr[v]++];
            used_edge[eid] = true;
            st.push_back(to);
        }
    }

    if ((int)path.size() != m + 1) return {}; // Không liên thông các cạnh
    reverse(path.begin(), path.end());
    return path;
}

// 2. Đường đi / Chu trình Euler trên ĐỒ THỊ CÓ HƯỚNG — O(n + m)
vector<int> euler_directed(int n, const vector<pair<int, int>>& edges) {
    int m = (int)edges.size();
    vector<vector<int>> adj(n);
    vector<int> in_deg(n, 0), out_deg(n, 0);
    for (auto [u, v] : edges) {
        adj[u].push_back(v);
        out_deg[u]++;
        in_deg[v]++;
    }

    int start = -1, start_cnt = 0, end_cnt = 0;
    for (int i = 0; i < n; i++) {
        int diff = out_deg[i] - in_deg[i];
        if (diff == 1) { start = i; start_cnt++; }
        else if (diff == -1) { end_cnt++; }
        else if (diff != 0) return {};
        if (out_deg[i] > 0 && start == -1) start = i;
    }

    if (m == 0) return {0};
    if (!((start_cnt == 0 && end_cnt == 0) || (start_cnt == 1 && end_cnt == 1))) {
        return {};
    }

    vector<int> ptr(n, 0), st = {start}, path;
    path.reserve(m + 1);

    while (!st.empty()) {
        int v = st.back();
        if (ptr[v] < (int)adj[v].size()) {
            st.push_back(adj[v][ptr[v]++]);
        } else {
            path.push_back(v);
            st.pop_back();
        }
    }

    if ((int)path.size() != m + 1) return {};
    reverse(path.begin(), path.end());
    return path;
}
```

### Phiên bản Python

```python
def euler_directed(n: int, edges: list[tuple[int, int]]) -> list[int]:
    m = len(edges)
    if m == 0:
        return [0]
    adj = [[] for _ in range(n)]
    in_deg = [0] * n
    out_deg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        out_deg[u] += 1
        in_deg[v] += 1

    start = -1
    plus1 = minus1 = 0
    for i in range(n):
        diff = out_deg[i] - in_deg[i]
        if diff == 1:
            start = i
            plus1 += 1
        elif diff == -1:
            minus1 += 1
        elif diff != 0:
            return []
        if out_deg[i] > 0 and start == -1:
            start = i

    if not ((plus1 == 0 and minus1 == 0) or (plus1 == 1 and minus1 == 1)):
        return []

    st = [start]
    path = []
    while st:
        v = st[-1]
        if adj[v]:
            st.append(adj[v].pop())
        else:
            path.append(st.pop())

    if len(path) != m + 1:
        return []
    path.reverse()
    return path
```

---

## Ứng dụng nổi tiếng: Chuỗi De Bruijn

Để tìm chuỗi nhị phân ngắn nhất độ dài $2^n + n - 1$ chứa **tất cả $2^n$ xâu nhị phân độ dài $n$** làm xâu con:
- Tạo đồ thị có hướng gồm $2^{n-1}$ đỉnh (mỗi đỉnh là một xâu độ dài $n - 1$).
- Từ mỗi đỉnh $u$, vẽ 2 cạnh ra: nối đến hậu tố $n - 2$ ký tự của $u$ ghép thêm `'0'` và ghép thêm `'1'`.
- Mỗi cạnh tương ứng với đúng 1 xâu độ dài $n$! Tìm **chu trình Euler** trên đồ thị này sẽ cho ngay chuỗi De Bruijn tối ưu trong $O(2^n)$!

---

## Độ phức tạp

- **Thời gian**: $O(n + m)$ (lưu ý phải dùng con trỏ `ptr[v]` hoặc `pop_back()` để không quét lại các cạnh đã dùng — tránh lỗi $O(m^2)$!).
- **Bộ nhớ**: $O(n + m)$.

---

## Bài tập luyện tập

- [CSES - Mail Delivery (Chu trình Euler vô hướng)](https://cses.fi/problemset/task/1691)
- [CSES - Teleporters Path (Đường đi Euler có hướng)](https://cses.fi/problemset/task/1693)
- [CSES - De Bruijn Sequence](https://cses.fi/problemset/task/1692)
- [Codeforces - D. Tanya and Password](https://codeforces.com/problemset/problem/508/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding the Eulerian path in O(M)](https://cp-algorithms.com/graph/euler_path.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
