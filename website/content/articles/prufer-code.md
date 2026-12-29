# Mã Prüfer (Prüfer Code)

**Mã Prüfer** (*Prüfer sequence*) là một **song ánh** (*bijection*) tuyệt đẹp giữa:
- Tập tất cả các **cây có gán nhãn** gồm $n$ đỉnh ($0, 1, \dots, n-1$), và
- Tập tất cả các **dãy độ dài $n - 2$** mà mỗi phần tử thuộc $\{0, 1, \dots, n-1\}$.

Từ song ánh này ta nhận được chứng minh một dòng cực kỳ nổi tiếng cho **Công thức Cayley**: số lượng cây có nhãn trên $n$ đỉnh là đúng bằng **$n^{n-2}$**!

---

## Cách mã hóa một cây thành mã Prüfer

Lặp lại đúng $n - 2$ lần (cho đến khi cây chỉ còn đúng $2$ đỉnh):
1. Chọn **đỉnh lá** (đỉnh có bậc $1$) có **nhãn nhỏ nhất**.
2. Ghi **nhãn của đỉnh kề duy nhất** với lá đó vào cuối mã Prüfer.
3. Xóa đỉnh lá đó cùng cạnh nối nó khỏi cây.

### Tính chất cực kỳ quan trọng về bậc đỉnh
Mỗi đỉnh $v$ có bậc $d_v$ trong cây xuất hiện **đúng $d_v - 1$ lần** trong mã Prüfer!
- Đặc biệt: các đỉnh **lá** của cây chính là các đỉnh **không xuất hiện lần nào** trong mã Prüfer!

---

## Mã hóa cây trong thời gian tuyến tính $O(n)$

Thay vì dùng hàng đợi ưu tiên $O(n \log n)$ để tìm lá nhỏ nhất ở mỗi bước, ta dùng kỹ thuật **một con trỏ `ptr`** duy nhất:
1. Gốc hóa cây tại đỉnh có nhãn lớn nhất $n - 1$ (để đảm bảo đỉnh $n - 1$ **không bao giờ bị xóa** — luôn là một trong $2$ đỉnh còn sót lại cuối cùng!).
2. Duy trì mảng bậc `degree[]` và con trỏ `ptr` chỉ vào đỉnh lá nhỏ nhất đầu tiên (`degree[ptr] == 1`), đặt `leaf = ptr`.
3. Ở mỗi bước trong $n - 2$ bước:
   - Đỉnh kề duy nhất còn lại của `leaf` chính là `next = parent[leaf]`. Ghi `next` vào mã Prüfer và giảm `degree[next]`.
   - Nếu `degree[next] == 1` **và** `next < ptr`: thì `next` lập tức trở thành lá nhỏ nhất mới! Đặt `leaf = next` (không cần di chuyển `ptr`).
   - Ngược lại: tăng `ptr` sang phải cho đến khi gặp đỉnh tiếp theo có `degree[ptr] == 1`, đặt `leaf = ptr`.

Vì `ptr` chỉ đi từ trái sang phải đúng $1$ lượt qua mảng $n$ phần tử, toàn bộ quá trình mã hóa chạy trong **$O(n)$**!

---

## Giải mã mã Prüfer ngược lại thành cây trong $O(n)$

Cho dãy mã Prüfer `code` độ dài $n - 2$:
1. Tính bậc ban đầu của mọi đỉnh: `degree[v] = 1 + (số lần v xuất hiện trong code)`.
2. Đặt con trỏ `ptr` tại đỉnh đầu tiên có `degree[ptr] == 1`, gán `leaf = ptr`.
3. Duyệt từng phần tử `v` trong `code`:
   - Nối cạnh `(leaf, v)`.
   - Giảm `degree[v]`. Nếu `degree[v] == 1 && v < ptr`, đặt `leaf = v`; ngược lại tăng `ptr` đến lá kế tiếp và đặt `leaf = ptr`.
4. Sau khi duyệt xong $n - 2$ phần tử, nối cạnh cuối cùng giữa `leaf` và đỉnh $n - 1$.

---

## Cài đặt

### Phiên bản C++ (Mã hóa & Giải mã đều $O(n)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Mã hóa cây n đỉnh (0..n-1) thành mã Prüfer độ dài n - 2 trong O(n)
vector<int> pruefer_encode(int n, const vector<vector<int>>& adj) {
    if (n <= 2) return {};
    vector<int> parent(n, -1), degree(n, 0);

    function<void(int)> dfs = [&](int v) {
        for (int u : adj[v]) {
            if (u != parent[v]) {
                parent[u] = v;
                dfs(u);
            }
        }
    };
    dfs(n - 1); // Gốc tại n - 1 để n - 1 không bao giờ bị xóa

    int ptr = -1;
    for (int i = 0; i < n; i++) {
        degree[i] = (int)adj[i].size();
        if (degree[i] == 1 && ptr == -1) ptr = i;
    }

    vector<int> code(n - 2);
    int leaf = ptr;
    for (int i = 0; i < n - 2; i++) {
        int nxt = parent[leaf];
        code[i] = nxt;
        if (--degree[nxt] == 1 && nxt < ptr) {
            leaf = nxt;
        } else {
            do { ptr++; } while (degree[ptr] != 1);
            leaf = ptr;
        }
    }
    return code;
}

// 2. Giải mã mã Prüfer độ dài n - 2 thành danh sách n - 1 cạnh trong O(n)
vector<pair<int, int>> pruefer_decode(const vector<int>& code) {
    int n = (int)code.size() + 2;
    vector<int> degree(n, 1);
    for (int v : code) degree[v]++;

    int ptr = 0;
    while (degree[ptr] != 1) ptr++;
    int leaf = ptr;

    vector<pair<int, int>> edges;
    edges.reserve(n - 1);
    for (int v : code) {
        edges.push_back({leaf, v});
        if (--degree[v] == 1 && v < ptr) {
            leaf = v;
        } else {
            do { ptr++; } while (degree[ptr] != 1);
            leaf = ptr;
        }
    }
    edges.push_back({leaf, n - 1});
    return edges;
}
```

### Phiên bản Python

```python
def pruefer_decode(code: list[int]) -> list[tuple[int, int]]:
    """Giải mã mã Prüfer (0-indexed) thành danh sách cạnh trong O(n)."""
    n = len(code) + 2
    degree = [1] * n
    for v in code:
        degree[v] += 1

    ptr = 0
    while degree[ptr] != 1:
        ptr += 1
    leaf = ptr

    edges = []
    for v in code:
        edges.append((leaf, v))
        degree[v] -= 1
        if degree[v] == 1 and v < ptr:
            leaf = v
        else:
            ptr += 1
            while degree[ptr] != 1:
                ptr += 1
            leaf = ptr
    edges.append((leaf, n - 1))
    return edges
```

---

## Các công thức đếm tổ hợp suy ra từ Mã Prüfer

1. **Công thức Cayley**: Số cây có nhãn trên $n$ đỉnh là $n^{n-2}$.
2. **Số cây có dãy bậc cho trước $(d_1, d_2, \dots, d_n)$** (với $\sum d_i = 2n - 2$):
   $$\frac{(n - 2)!}{(d_1 - 1)!\,(d_2 - 1)!\,\cdots\,(d_n - 1)!}$$
3. **Số cách nối $k$ thành phần liên thông** có kích thước lần lượt $s_1, s_2, \dots, s_k$ (tổng $n = \sum s_i$) thành một cây liên thông duy nhất bằng $k - 1$ cạnh:
   $$s_1 \cdot s_2 \cdots s_k \cdot n^{k - 2}$$

---

## Độ phức tạp

- **Mã hóa & Giải mã**: $O(n)$ thời gian và $O(n)$ bộ nhớ.

---

## Bài tập luyện tập

- [CSES - Prüfer Code](https://cses.fi/problemset/task/1134)
- [Codeforces - D. Clues (Nối $k$ thành phần thành cây)](https://codeforces.com/problemset/problem/156/D)
- [Codeforces - E. Trees and Graphs / Cayley Formula](https://codeforces.com/problemset/problem/1109/D)
- [UVA 10843 - Anne's game](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1784)

---

## Tài liệu tham khảo

- [CP-Algorithms — Prüfer code](https://cp-algorithms.com/graph/pruefer_code.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
