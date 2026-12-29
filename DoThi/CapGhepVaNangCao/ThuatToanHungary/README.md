# Bài Toán Phân Công — Thuật Toán Hungary (Hungarian Algorithm)

Cho ma trận chi phí $A$ kích thước $n \times m$ ($n \le m$), trong đó $A[i][j]$ là chi phí giao công việc $j$ cho người thợ $i$. Hãy chọn $n$ ô ở **các hàng khác nhau và các cột khác nhau** (tức một cặp ghép đầy đủ trọng số nhỏ nhất trên đồ thị hai phía đầy đủ $K_{n, m}$) sao cho **tổng chi phí là nhỏ nhất**:
$$\min_{\text{đơn ánh } p:\, \{1..n\} \to \{1..m\}} \ \sum_{i=1}^{n} A[i][p(i)]$$

(Nếu muốn tìm **tổng lớn nhất**, chỉ cần đổi dấu mọi phần tử $A[i][j] \leftarrow -A[i][j]$!).

Mặc dù có thể giải bằng Min-Cost Max-Flow ($O(n^3 \log n)$), **Thuật toán Hungary (Kuhn–Munkres)** giải trực tiếp bài toán phân công chỉ trong **$O(n^2 m)$** (với ma trận vuông là **$O(n^3)$**) với bộ nhớ **$O(n + m)$** và chỉ khoảng **30 dòng code** cực nhanh!

---

## Ý tưởng thuật toán: Thế năng hàng/cột & Cạnh chặt (Tight Edges)

Gán cho mỗi hàng $i$ một thế năng $u[i]$ và mỗi cột $j$ một thế năng $v[j]$ sao cho luôn thỏa mãn điều kiện đối ngẫu:
$$u[i] + v[j] \le A[i][j] \quad \forall i, j$$

Với bất kỳ cách phân công hợp lệ $p$ nào, ta luôn có chặn dưới:
$$\sum_{i=1}^{n} A[i][p(i)] \ge \sum_{i=1}^{n} u[i] + \sum_{j \in \text{được chọn}} v[j]$$

Các cạnh đạt dấu bằng $u[i] + v[j] = A[i][j]$ gọi là **cạnh chặt** (*tight edges*). Nếu ta tìm được một cặp ghép đầy đủ chỉ gồm các cạnh chặt (và mọi cột chưa ghép có $v[j] = 0$), cặp ghép đó **chắc chắn tối ưu tuyệt đối**!

### Cách hoạt động theo từng hàng ($i = 1 \dots n$)

Ta lần lượt thêm từng hàng $i$ vào cặp ghép hiện tại (cài đặt 1-indexed với cột giả $0$):
1. Gán `p[0] = i` (thử tìm đường mở bắt đầu từ hàng $i$) và khởi tạo mảng `minv[j] = +∞` (lưu giá trị $\min(A[i'][j] - u[i'] - v[j])$ nhỏ nhất từ tập hàng đã thăm đến cột $j$ chưa thăm).
2. Lặp lại cho đến khi chạm một cột trống (`p[j0] == 0`):
   - Đánh dấu cột `j0` đã thăm, đặt `i0 = p[j0]`.
   - Duyệt mọi cột $j$ chưa thăm: cập nhật `minv[j]` qua hàng mới `i0` (và ghi nhớ `way[j] = j0`), đồng thời tìm cột `j1` có `minv[j1]` nhỏ nhất (đặt giá trị đó là `delta`).
   - **Cập nhật thế năng** để tạo thêm ít nhất một cạnh chặt mới sang cột `j1`:
     - Với mọi cột $j$ đã thăm: tăng `u[p[j]] += delta`, giảm `v[j] -= delta`.
     - Với mọi cột $j$ chưa thăm: giảm `minv[j] -= delta`.
   - Chuyển sang cột `j0 = j1`.
3. Khi gặp cột trống `j0`, lần ngược theo mảng `way[]` để đảo trạng thái ghép dọc theo đường mở — kích thước cặp ghép tăng thêm $1$!

Vì mỗi hàng duyệt mỗi cột đúng $1$ lần trong $O(m)$, tổng thời gian cho $n$ hàng là đúng **$O(n^2 m)$**!

---

## Cài đặt

### Phiên bản C++ (Thuật toán Hungary $O(n^2 m)$ — Chuẩn CP-Algorithms, 1-indexed)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

// Nhận ma trận a kích thước (n+1) x (m+1) với n <= m (dùng chỉ số 1..n và 1..m)
// Trả về {tổng chi phí cực tiểu, assignment[1..n] (cột được chọn cho mỗi hàng)}
pair<long long, vector<int>> hungarian(const vector<vector<long long>>& a) {
    int n = (int)a.size() - 1;
    int m = (int)a[0].size() - 1;

    vector<long long> u(n + 1, 0), v(m + 1, 0);
    vector<int> p(m + 1, 0), way(m + 1, 0);

    for (int i = 1; i <= n; i++) {
        p[0] = i;
        int j0 = 0;
        vector<long long> minv(m + 1, INF);
        vector<bool> used(m + 1, false);

        do {
            used[j0] = true;
            int i0 = p[j0], j1 = 0;
            long long delta = INF;
            for (int j = 1; j <= m; j++) {
                if (!used[j]) {
                    long long cur = a[i0][j] - u[i0] - v[j];
                    if (cur < minv[j]) {
                        minv[j] = cur;
                        way[j] = j0;
                    }
                    if (minv[j] < delta) {
                        delta = minv[j];
                        j1 = j;
                    }
                }
            }
            for (int j = 0; j <= m; j++) {
                if (used[j]) {
                    u[p[j]] += delta;
                    v[j] -= delta;
                } else {
                    minv[j] -= delta;
                }
            }
            j0 = j1;
        } while (p[j0] != 0);

        // Truy vết đảo cạnh trên đường mở
        do {
            int j1 = way[j0];
            p[j0] = p[j1];
            j0 = j1;
        } while (j0 != 0);
    }

    vector<int> ans(n + 1, 0);
    for (int j = 1; j <= m; j++) {
        if (p[j] != 0) ans[p[j]] = j;
    }
    return {-v[0], ans}; // -v[0] chính là tổng chi phí nhỏ nhất!
}
```

### Phiên bản Python (0-indexed thuận tiện sử dụng)

```python
def hungarian(cost_matrix: list[list[int]]) -> tuple[int, list[int]]:
    """
    cost_matrix: ma trận n x m (n <= m, 0-indexed).
    Trả về (tổng chi phí cực tiểu, danh sách cột ghép ứng với từng hàng 0..n-1).
    """
    n = len(cost_matrix)
    m = len(cost_matrix[0])
    INF = 10**18

    u = [0] * (n + 1)
    v = [0] * (m + 1)
    p = [0] * (m + 1)
    way = [0] * (m + 1)

    for i in range(1, n + 1):
        p[0] = i
        j0 = 0
        minv = [INF] * (m + 1)
        used = [False] * (m + 1)
        while True:
            used[j0] = True
            i0 = p[j0]
            delta = INF
            j1 = 0
            row = cost_matrix[i0 - 1]
            for j in range(1, m + 1):
                if not used[j]:
                    cur = row[j - 1] - u[i0] - v[j]
                    if cur < minv[j]:
                        minv[j] = cur
                        way[j] = j0
                    if minv[j] < delta:
                        delta = minv[j]
                        j1 = j
            for j in range(m + 1):
                if used[j]:
                    u[p[j]] += delta
                    v[j] -= delta
                else:
                    minv[j] -= delta
            j0 = j1
            if p[j0] == 0:
                break

        while True:
            j1 = way[j0]
            p[j0] = p[j1]
            j0 = j1
            if j0 == 0:
                break

    assignment = [-1] * n
    for j in range(1, m + 1):
        if p[j] != 0:
            assignment[p[j] - 1] = j - 1
    return -v[0], assignment
```

---

## Lưu ý thực chiến

- Thuật toán hoạt động chính xác với **cả chi phí âm, bằng 0 và dương**!
- Nếu $n > m$, chỉ cần chuyển vị ma trận đầu vào (đổi vai trò hàng và cột) trước khi chạy.
- Giá trị `-v[0]` luôn bằng chính xác tổng chi phí cực tiểu nhờ bất biến đối ngẫu!

---

## Độ phức tạp

- **Thời gian**: $O(n^2 m)$ (với $n = m$ là $O(n^3)$, chạy tốt với $n \le 500$ trong $< 0.1$ giây bằng C++).
- **Bộ nhớ**: $O(n + m)$ ngoài ma trận đầu vào.

---

## Bài tập luyện tập

- [CSES - Task Assignment](https://cses.fi/problemset/task/2129)
- [Library Checker - Assignment Problem](https://judge.yosupo.jp/problem/assignment)
- [SPOJ - SCITIES (Selfish Cities)](https://www.spoj.com/problems/SCITIES/)
- [Codeforces - E. Team Building / Assignment](https://codeforces.com/problemset/problem/1437/C)

---

## Tài liệu tham khảo

- [CP-Algorithms — Assignment Problem and Hungarian Algorithm](https://cp-algorithms.com/graph/hungarian-algorithm.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
