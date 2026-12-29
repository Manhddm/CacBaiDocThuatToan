# Tìm Chu Trình Âm (Finding a Negative Cycle)

Cho đồ thị có hướng có trọng số gồm $n$ đỉnh và $m$ cạnh. Ta cần kiểm tra xem trong đồ thị có tồn tại **chu trình có tổng trọng số âm** hay không, và nếu có, hãy **in ra cụ thể các đỉnh của một chu trình âm đó**.

Bài toán này có hai cách giải chuẩn mực dựa trên **Bellman–Ford** ($O(nm)$) hoặc **Floyd–Warshall** ($O(n^3)$).

---

## Phương pháp 1: Sử dụng Bellman–Ford — $O(nm)$

### Tại sao cần khởi tạo `d[i] = 0` cho MỌI đỉnh?
Nếu bài toán yêu cầu tìm chu trình âm **ở bất kỳ đâu trong đồ thị** (không nhất thiết phải đi tới được từ đỉnh $0$), ta giả tưởng thêm một **siêu nguồn $s^*$** nối đến tất cả các đỉnh $0, 1, \dots, n-1$ bằng cạnh trọng số $0$. Việc này tương đương với khởi tạo:
$$d[i] = 0 \quad \forall i \in \{0, 1, \dots, n-1\}$$

### Phát hiện và truy vết chính xác chu trình âm
1. Chạy **đúng $n$ pha** của thuật toán Bellman–Ford (duyệt qua tất cả $m$ cạnh ở mỗi pha, lưu `p[e.b] = e.a` khi thư giãn thành công).
2. Ở pha thứ $n$, ghi nhận đỉnh cuối cùng được cập nhật là `x` (nếu không có cạnh nào cập nhật ở pha thứ $n$, đặt `x = -1` $\implies$ **không có chu trình âm**).
3. Nếu `x != -1`: lưu ý rằng `x` có thể không nằm trực tiếp trên chu trình âm mà chỉ là đỉnh **đi tới được từ** chu trình âm!
4. Để chắc chắn nhảy vào bên trong chu trình âm, ta **lùi theo con trỏ cha `x = p[x]` đúng $n$ lần**! Vì đồ thị chỉ có $n$ đỉnh, sau $n$ bước lùi, đỉnh `y = x` **chắc chắn nằm trên chu trình âm**.
5. Từ `y`, tiếp tục lùi `cur = p[cur]` cho đến khi quay lại đúng `y`, rồi đảo ngược danh sách để thu được chu trình âm theo đúng chiều cạnh!

---

## Phương pháp 2: Sử dụng Floyd–Warshall — $O(n^3)$

Chạy thuật toán Floyd–Warshall trên ma trận khoảng cách $d[i][j]$ (khởi tạo $d[i][i] = 0$).
- Đồ thị tồn tại chu trình âm **khi và chỉ khi** sau khi chạy xong, tồn tại một đỉnh $v$ sao cho:
  $$d[v][v] < 0$$
- Một cặp đỉnh $(u, v)$ có đường đi ngắn nhất bằng $-\infty$ khi và chỉ khi tồn tại đỉnh $t$ sao cho $d[u][t] < +\infty$, $d[t][v] < +\infty$, và $d[t][t] < 0$.

---

## Cài đặt

### Phiên bản C++ (Bellman–Ford tìm và in ra chu trình âm)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int a, b;
    long long cost;
};

vector<int> find_negative_cycle(int n, const vector<Edge>& edges) {
    // Khởi tạo d[i] = 0 tương đương siêu nguồn nối mọi đỉnh với trọng số 0
    vector<long long> d(n, 0);
    vector<int> p(n, -1);
    int x = -1;

    for (int i = 0; i < n; i++) {
        x = -1;
        for (const Edge& e : edges) {
            if (d[e.a] + e.cost < d[e.b]) {
                d[e.b] = max(-(long long)4e18, d[e.a] + e.cost);
                p[e.b] = e.a;
                x = e.b;
            }
        }
    }

    if (x == -1) return {}; // Không có chu trình âm

    // Lùi n bước theo p[] để đảm bảo chắc chắn nằm trong chu trình âm
    for (int i = 0; i < n; i++) {
        x = p[x];
    }

    vector<int> cycle;
    for (int v = x; ; v = p[v]) {
        cycle.push_back(v);
        if (v == x && cycle.size() > 1) break;
    }
    reverse(cycle.begin(), cycle.end());
    return cycle; // cycle.front() == cycle.back()
}
```

### Phiên bản Python

```python
def find_negative_cycle(n: int, edges: list[tuple[int, int, int]]) -> list[int]:
    dist = [0] * n
    parent = [-1] * n
    x = -1

    for _ in range(n):
        x = -1
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
                x = v

    if x == -1:
        return []

    for _ in range(n):
        x = parent[x]

    cycle = []
    cur = x
    while True:
        cycle.append(cur)
        cur = parent[cur]
        if cur == x:
            cycle.append(x)
            break
    cycle.reverse()
    return cycle
```

---

## Ứng dụng: Hệ bất phương trình hiệu (System of Difference Constraints)

Cho hệ $m$ bất phương trình dạng:
$$x_v - x_u \le w_{uv}$$
Coi mỗi ẩn $x_i$ là một đỉnh và mỗi ràng buộc $x_v \le x_u + w_{uv}$ là một cạnh có hướng $u \to v$ trọng số $w_{uv}$. Hệ có nghiệm **khi và chỉ khi** đồ thị **không chứa chu trình âm**!

---

## Độ phức tạp

- **Bellman–Ford**: thời gian $O(nm)$, bộ nhớ $O(n + m)$.
- **Floyd–Warshall**: thời gian $O(n^3)$, bộ nhớ $O(n^2)$.

---

## Bài tập luyện tập

- [CSES - Cycle Finding](https://cses.fi/problemset/task/1197)
- [UVA 558 - Wormholes](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=499)
- [UVA 10557 - XYZZY](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1498)
- [SPOJ - ARBITRAG (Arbitrage)](https://www.spoj.com/problems/ARBITRAG/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding a negative cycle in the graph](https://cp-algorithms.com/graph/finding-negative-cycle-in-graph.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
