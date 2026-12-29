# Randomized Heap (Đống Ngẫu Nhiên)

**Randomized Heap** (hay *Meldable Randomized Heap*) là một cấu trúc dữ liệu hàng đợi ưu tiên (min-heap hoặc max-heap) hỗ trợ **gộp hai đống (meld/merge)** cùng mọi thao tác cơ bản trong thời gian kỳ vọng $O(\log n)$, với mã nguồn cực kỳ ngắn gọn — chỉ khoảng 10 dòng code!

Khác với Leftist Heap hay Skew Heap phải lưu thêm thông tin cân bằng (như khoảng cách `dist`) hoặc đổi chỗ có quy tắc, Randomized Heap đơn giản chỉ **tung đồng xu ngẫu nhiên** để quyết định đệ quy xuống nhánh trái hay nhánh phải khi gộp hai cây.

---

## Cấu trúc dữ liệu

Randomized Heap là một cây nhị phân thỏa mãn tính chất heap (giả sử min-heap): với mọi đỉnh $v$, giá trị của $v$ nhỏ hơn hoặc bằng giá trị của hai đỉnh con (nếu có).

Không có ràng buộc cân bằng cứng nào về hình dạng cây — toàn bộ hiệu năng đến từ phép gộp ngẫu nhiên `merge`.

---

## Phép toán cốt lõi: `merge(t1, t2)`

Giả sử ta cần gộp hai min-heap $t_1$ và $t_2$:
1. Nếu một trong hai cây rỗng, trả về cây còn lại.
2. Đảm bảo gốc $t_1$ có giá trị nhỏ hơn hoặc bằng gốc $t_2$ (nếu $t_1.\text{val} > t_2.\text{val}$, hoán đổi $t_1$ và $t_2$). Khi đó $t_1$ chắc chắn là gốc của cây kết quả.
3. Tung đồng xu ngẫu nhiên (xác suất $1/2$): nếu ra mặt sấp, hoán đổi hai con `t1->l` và `t1->r`.
4. Đệ quy gộp `t1->l` với `t2`: đặt `t1->l = merge(t1->l, t2)`.
5. Trả về `t1`.

### Các thao tác khác đều quy về `merge`

- **Lấy phần tử nhỏ nhất (`top`)**: trả về `root->val` trong $O(1)$.
- **Thêm phần tử (`push`)**: tạo một đỉnh mới có giá trị `x`, rồi gọi `root = merge(root, new Node(x))`.
- **Xóa phần tử nhỏ nhất (`pop`)**: thay thế gốc bằng `merge(root->l, root->r)`.
- **Gộp hai hàng đợi ưu tiên**: gọi trực tiếp `merge(h1, h2)`.
- **Xóa một đỉnh bất kỳ** (nếu có con trỏ cha): thay đỉnh đó bằng `merge(v->l, v->r)`.

---

## Chứng minh độ phức tạp kỳ vọng $O(\log n)$

Xét một đường đi ngẫu nhiên (*random walk*) từ gốc xuống lá trong một cây nhị phân $T$ có $n$ đỉnh: tại mỗi đỉnh, ta chọn đi sang con trái hoặc con phải với xác suất đều $1/2$ cho đến khi gặp nút rỗng.

Gọi $h(T)$ là **độ dài kỳ vọng** của đường đi ngẫu nhiên này. Ta chứng minh bằng quy nạp rằng:
$$h(T) \le \log_2(n + 1)$$

**Chứng minh:**
- Với cây rỗng ($n = 0$): $h(T) = 0 = \log_2(1)$, đúng.
- Giả sử đúng với mọi cây nhỏ hơn $n$ đỉnh. Gọi cây con trái và phải của gốc có kích thước lần lượt là $n_1$ và $n_2$ ($n_1 + n_2 = n - 1$). Khi đó:
  $$h(T) = 1 + \frac{1}{2} h(T_1) + \frac{1}{2} h(T_2)$$
- Áp dụng giả thiết quy nạp:
  $$h(T) \le 1 + \frac{1}{2}\log_2(n_1 + 1) + \frac{1}{2}\log_2(n_2 + 1) = 1 + \log_2\sqrt{(n_1 + 1)(n_2 + 1)}$$
- Theo bất đẳng thức AM-GM:
  $$\sqrt{(n_1 + 1)(n_2 + 1)} \le \frac{(n_1 + 1) + (n_2 + 1)}{2} = \frac{n + 1}{2}$$
- Suy ra:
  $$h(T) \le 1 + \log_2\left(\frac{n + 1}{2}\right) = \log_2(n + 1)$$

Trong mỗi bước đệ quy của `merge(t1, t2)`, ta tiến xuống đúng một bước trên một đường đi ngẫu nhiên độc lập trong $t_1$ hoặc $t_2$. Do đó tổng số bước đệ quy kỳ vọng không vượt quá tổng độ dài kỳ vọng hai đường đi ngẫu nhiên:
$$E[\text{số bước}] \le h(T_1) + h(T_2) \le \log_2(n_1 + 1) + \log_2(n_2 + 1) = O(\log n)$$

Đáng chú ý: kết quả này đúng **với mọi hình dạng cây ban đầu** (ngay cả khi cây đang bị lệch thành một đường thẳng!).

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());

struct HeapNode {
    int val;
    HeapNode *l, *r;
    HeapNode(int v) : val(v), l(nullptr), r(nullptr) {}
};

HeapNode* merge(HeapNode* t1, HeapNode* t2) {
    if (!t1 || !t2) return t1 ? t1 : t2;
    if (t2->val < t1->val) swap(t1, t2);
    if (rng() & 1) swap(t1->l, t1->r);
    t1->l = merge(t1->l, t2);
    return t1;
}

void push(HeapNode*& root, int val) {
    root = merge(root, new HeapNode(val));
}

int top(HeapNode* root) {
    return root->val;
}

void pop(HeapNode*& root) {
    if (!root) return;
    HeapNode* old = root;
    root = merge(root->l, root->r);
    delete old;
}
```

### Phiên bản Python

```python
import random

class HeapNode:
    __slots__ = ("val", "l", "r")

    def __init__(self, val: int):
        self.val = val
        self.l = None
        self.r = None

def merge(t1, t2):
    if t1 is None or t2 is None:
        return t1 or t2
    if t2.val < t1.val:
        t1, t2 = t2, t1
    if random.getrandbits(1):
        t1.l, t1.r = t1.r, t1.l
    t1.l = merge(t1.l, t2)
    return t1

class RandomizedHeap:
    def __init__(self):
        self.root = None

    def push(self, val: int):
        self.root = merge(self.root, HeapNode(val))

    def top(self):
        return self.root.val if self.root else None

    def pop(self):
        if self.root is None:
            return None
        val = self.root.val
        self.root = merge(self.root.l, self.root.r)
        return val

    def meld(self, other: "RandomizedHeap"):
        self.root = merge(self.root, other.root)
        other.root = None
```

---

## Độ phức tạp

| Thao tác | Độ phức tạp kỳ vọng |
|---|---|
| `top` (xem phần tử nhỏ nhất) | $O(1)$ |
| `push` (thêm phần tử) | $O(\log n)$ |
| `pop` (xóa phần tử nhỏ nhất) | $O(\log n)$ |
| `merge` (gộp hai đống) | $O(\log n)$ |
| Bộ nhớ | $O(n)$ |

---

## Ứng dụng & Ghi chú

- Rất tiện khi cần một **mergeable heap** (đống gộp được) trong các bài toán DP trên cây (*slope trick*, *small-to-large*), tìm cây khung nhỏ nhất có hướng (thuật toán Chu–Liu/Edmonds), hoặc các bài toán cần gộp hàng đợi ưu tiên nhanh.
- Nếu cần hỗ trợ **cộng thêm hằng số vào toàn bộ đống**, chỉ cần thêm một biến `lazy` ở mỗi nút và đẩy xuống (`push`) đầu hàm `merge`.

---

## Bài tập luyện tập

- [Codeforces - C. Sonya and Problem Wihtout a Legend (Slope Trick)](https://codeforces.com/problemset/problem/713/C)
- [SPOJ - RMID2 (Running Median Again)](https://www.spoj.com/problems/RMID2/)
- [Library Checker - Directed MST](https://judge.yosupo.jp/problem/directedmst)

---

## Tài liệu tham khảo

- [CP-Algorithms — Randomized Heap](https://cp-algorithms.com/data_structures/randomized_heap.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
