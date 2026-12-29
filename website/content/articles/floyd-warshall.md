# Thuật Toán Floyd–Warshall

Cho đồ thị có hướng (hoặc vô hướng) có trọng số gồm $n$ đỉnh, trọng số cạnh có thể âm nhưng không có chu trình âm. **Thuật toán Floyd–Warshall** tìm độ dài đường đi ngắn nhất giữa **mọi cặp đỉnh $(i, j)$** chỉ bằng 3 vòng lặp lồng nhau trong thời gian **$O(n^3)$**!

---

## Ý tưởng quy hoạch động

Gọi $d^{(k)}[i][j]$ là độ dài đường đi ngắn nhất từ đỉnh $i$ đến đỉnh $j$ sao cho **tất cả các đỉnh trung gian** (không tính $i$ và $j$) chỉ được phép thuộc tập $\{0, 1, \dots, k-1\}$.

- **Cơ sở ($k = 0$, không dùng đỉnh trung gian nào)**:
  $$d^{(0)}[i][j] = \begin{cases} 0 & \text{nếu } i = j \\ w(i, j) & \text{nếu có cạnh } (i, j) \\ +\infty & \text{ngược lại} \end{cases}$$

- **Công thức chuyển trạng thái** (xét thêm đỉnh $k$ làm đỉnh trung gian tiềm năng):
  $$d^{(k+1)}[i][j] = \min\Big(d^{(k)}[i][j],\ d^{(k)}[i][k] + d^{(k)}[k][j]\Big)$$

Do tính chất đường đi không chứa chu trình âm, ta có thể **cập nhật trực tiếp trên cùng một mảng 2 chiều `d[i][j]`** mà không cần lưu chỉ số $k$, giảm bộ nhớ từ $O(n^3)$ xuống $O(n^2)$!

> **Lỗi hay mắc nhất**: Vòng lặp `k` (đỉnh trung gian) **BẮT BUỘC phải là vòng lặp ngoài cùng**! Nếu đặt `k` bên trong `i, j`, thuật toán sẽ cho kết quả sai.

---

## Xử lý cạnh âm & Chu trình âm

1. **Khi có cạnh âm**, luôn kiểm tra điều kiện `if (d[i][k] < INF && d[k][j] < INF)` trước khi cộng `d[i][k] + d[k][j]` để tránh `INF + (-5) < INF` tạo ra khoảng cách giả cho hai đỉnh không nối được với nhau!
2. **Phát hiện cặp đỉnh có đường đi $-\infty$**: Sau khi chạy xong Floyd–Warshall, cặp $(i, j)$ có đường đi ngắn nhất $-\infty$ khi và chỉ khi tồn tại đỉnh trung gian $t$ sao cho:
   $$d[i][t] < +\infty,\quad d[t][j] < +\infty,\quad \text{và} \quad d[t][t] < 0$$

---

## Truy vết đường đi ngắn nhất

Duy trì mảng `nxt[i][j]` lưu **đỉnh kế tiếp ngay sau $i$** trên đường đi ngắn nhất từ $i$ đến $j$ (hoặc mảng `p[i][j]` lưu đỉnh trung gian $k$):
- Ban đầu với mọi cạnh $(i, j)$, đặt `nxt[i][j] = j`.
- Khi cập nhật `d[i][k] + d[k][j] < d[i][j]`, gán `nxt[i][j] = nxt[i][k]`.

---

## Cài đặt

### Phiên bản C++ (Kèm truy vết đường đi)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

void floyd_warshall(int n, vector<vector<long long>>& d, vector<vector<int>>& nxt) {
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            if (d[i][k] == INF) continue;
            for (int j = 0; j < n; j++) {
                if (d[k][j] == INF) continue;
                if (d[i][k] + d[k][j] < d[i][j]) {
                    d[i][j] = max(-INF, d[i][k] + d[k][j]);
                    nxt[i][j] = nxt[i][k];
                }
            }
        }
    }
}

vector<int> restore_path(int u, int v, const vector<vector<int>>& nxt) {
    if (nxt[u][v] == -1) return {};
    vector<int> path = {u};
    while (u != v) {
        u = nxt[u][v];
        path.push_back(u);
    }
    return path;
}
```

### Phiên bản Python

```python
def floyd_warshall(n: int, dist: list[list[int]]):
    INF = 10**18
    for k in range(n):
        dk = dist[k]
        for i in range(n):
            dik = dist[i][k]
            if dik == INF:
                continue
            di = dist[i]
            for j in range(n):
                if dk[j] < INF and dik + dk[j] < di[j]:
                    di[j] = dik + dk[j]
    return dist
```

---

## Các biến thể thú vị của Floyd–Warshall

1. **Bao đóng bắc cầu (Transitive Closure)**: Kiểm tra từ $i$ có đi tới được $j$ không bằng `reach[i][j] |= (reach[i][k] & reach[k][j])` — có thể tăng tốc $64\times$ bằng `std::bitset<N>` thành $O(n^3 / 64)$!
2. **Đường đi Minimax (Bottleneck Path)**: Tìm đường đi từ $i$ đến $j$ sao cho **cạnh lớn nhất trên đường đi là nhỏ nhất**:
   $$d[i][j] = \min\big(d[i][j],\ \max(d[i][k], d[k][j])\big)$$
3. **Thêm đỉnh mới vào đồ thị động**: Khi đề bài cho xóa/thêm từng đỉnh (duyệt ngược thứ tự xóa), mỗi lần thêm đỉnh $k$ chỉ cần chạy đúng **1 bước vòng ngoài $k$** của Floyd–Warshall trong $O(n^2)$!

---

## Độ phức tạp

- **Thời gian**: $O(n^3)$ (thực tế chạy tốt cho $n \le 500$).
- **Bộ nhớ**: $O(n^2)$.

---

## Bài tập luyện tập

- [CSES - Shortest Routes II](https://cses.fi/problemset/task/1672)
- [Codeforces - B. Greg and Graph (Thêm đỉnh động)](https://codeforces.com/problemset/problem/295/B)
- [Codeforces - C. Roads in Berland](https://codeforces.com/problemset/problem/25/C)
- [UVA 821 - Page Hopping](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=762)

---

## Tài liệu tham khảo

- [CP-Algorithms — Floyd-Warshall Algorithm](https://cp-algorithms.com/graph/all-pair-shortest-path-floyd-warshall.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
