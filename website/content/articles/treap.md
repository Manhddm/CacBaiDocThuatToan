# Treap (Cây Descartes)

**Treap** (viết tắt của *Tree + Heap*, còn gọi là **Cây Descartes** — Cartesian Tree) là một cấu trúc dữ liệu kết hợp tính chất của **Cây Tìm Kiếm Nhị Phân (Binary Search Tree — BST)** và **Đống Nhị Phân (Binary Heap)**.

Cụ thể hơn, mỗi đỉnh trong Treap lưu một cặp giá trị $(X, Y)$:
- Theo **khóa $X$**: cây là một cây tìm kiếm nhị phân (mọi đỉnh ở cây con trái có $X$ nhỏ hơn, mọi đỉnh ở cây con phải có $X$ lớn hơn).
- Theo **độ ưu tiên $Y$**: cây là một max-heap (độ ưu tiên của đỉnh cha lớn hơn độ ưu tiên của cả hai đỉnh con).

Khi mọi giá trị $X$ và $Y$ đều đôi một phân biệt, cấu trúc của cây là **duy nhất**. Nếu $Y$ được sinh ngẫu nhiên độc lập với $X$, chiều cao kỳ vọng của cây là $O(\log n)$, giúp hầu hết các thao tác đạt độ phức tạp kỳ vọng $O(\log n)$ mà không cần cài đặt các phép xoay cân bằng phức tạp như AVL hay Cây Đỏ-Đen.

---

## Ưu điểm của cách tổ chức này

Bằng cách chọn độ ưu tiên $Y$ ngẫu nhiên cho mỗi phần tử mới chèn vào, cấu trúc Treap tương đương về mặt phân phối xác suất với một BST được xây bằng cách chèn các khóa theo thứ tự hoán vị ngẫu nhiên. Do đó:
- Chiều cao kỳ vọng của cây là $O(\log n)$.
- Tất cả các thao tác cơ bản (tìm kiếm, thêm, xóa, tách cây, gộp cây, hợp hai tập hợp) đều được xây dựng xoay quanh **hai phép toán cốt lõi cực kỳ đơn giản**: `split` (tách cây) và `merge` (gộp cây).

---

## Hai phép toán cốt lõi: `split` và `merge`

### 1. Phép tách `split(t, key, l, r)`

Tách cây $T$ thành hai cây con $L$ và $R$ sao cho:
- Cây $L$ chứa tất cả các đỉnh có khóa $X \le \text{key}$.
- Cây $R$ chứa tất cả các đỉnh có khóa $X > \text{key}$.

Ý tưởng đệ quy:
- Nếu $T$ rỗng, cả $L$ và $R$ đều rỗng.
- Nếu $T.\text{key} \le \text{key}$: đỉnh gốc $T$ và toàn bộ cây con trái của nó thuộc về $L$. Ta đệ quy tách cây con phải $T.\text{right}$ thành hai phần: phần $\le \text{key}$ gắn vào $T.\text{right}$, phần $> \text{key}$ gán cho $R$, rồi đặt $L = T$.
- Ngược lại ($T.\text{key} > \text{key}$): đỉnh gốc $T$ và toàn bộ cây con phải thuộc về $R$. Ta đệ quy tách cây con trái $T.\text{left}$ thành $L$ và phần mới của $T.\text{left}$, rồi đặt $R = T$.

Độ phức tạp kỳ vọng: $O(\log n)$.

### 2. Phép gộp `merge(t, l, r)`

Gộp hai cây $L$ và $R$ thành một cây $T$ duy nhất, với giả thiết **mọi khóa trong $L$ đều nhỏ hơn mọi khóa trong $R$**.

Ý tưởng đệ quy:
- Nếu $L$ rỗng thì kết quả là $R$; nếu $R$ rỗng thì kết quả là $L$.
- So sánh độ ưu tiên gốc $L.\text{prior}$ và $R.\text{prior}$:
  - Nếu $L.\text{prior} > R.\text{prior}$: gốc mới là $L$, cây con trái giữ nguyên, cây con phải là kết quả của `merge(L.right, R)`.
  - Ngược lại: gốc mới là $R$, cây con phải giữ nguyên, cây con trái là kết quả của `merge(L, R.left)`.

Độ phức tạp kỳ vọng: $O(\log n)$.

---

## Các thao tác cơ bản

### Chèn một đỉnh `insert(t, it)`
- **Cách 1 (dùng `split` + `merge`)**: Tách $T$ theo khóa `it->key` thành $L, R$, sau đó gộp $L$, `it`, và $R$.
- **Cách 2 (tối ưu hơn)**: Đi xuống cây theo khóa `it->key` cho đến khi gặp đỉnh đầu tiên có độ ưu tiên nhỏ hơn `it->prior` (hoặc gặp lá rỗng). Tại vị trí đó, gọi `split` trên cây con hiện tại để làm hai con trái/phải của `it`, rồi đặt `it` vào vị trí đó. Cách này chỉ đi qua một đường đi từ gốc xuống lá.

### Xóa một khóa `erase(t, key)`
Đi xuống cây tìm đỉnh có khóa bằng `key`. Khi tìm thấy, thay thế đỉnh đó bằng `merge(t->l, t->r)`.

### Hợp hai Treap bất kỳ `unite(l, r)`
Khi khóa của hai cây $L$ và $R$ có thể xen kẽ nhau:
- Chọn gốc có độ ưu tiên lớn hơn (giả sử là $L$).
- Tách cây $R$ theo khóa $L.\text{key}$ thành $R_1$ và $R_2$.
- Đệ quy gán $L.\text{left} = \text{unite}(L.\text{left}, R_1)$ và $L.\text{right} = \text{unite}(L.\text{right}, R_2)$.

Độ phức tạp kỳ vọng của `unite` hai cây kích thước $m \le n$ là:
$$O\!\left(m \log \frac{n}{m}\right)$$

---

## Cài đặt Treap chuẩn

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());

struct Node {
    int key, prior, cnt;
    Node *l, *r;
    Node(int k) : key(k), prior(rng()), cnt(1), l(nullptr), r(nullptr) {}
};

int get_cnt(Node* t) {
    return t ? t->cnt : 0;
}

void upd_cnt(Node* t) {
    if (t) t->cnt = 1 + get_cnt(t->l) + get_cnt(t->r);
}

// Tách t thành l (key <= val) và r (key > val)
void split(Node* t, int val, Node*& l, Node*& r) {
    if (!t) {
        l = r = nullptr;
    } else if (t->key <= val) {
        split(t->r, val, t->r, r);
        l = t;
    } else {
        split(t->l, val, l, t->l);
        r = t;
    }
    upd_cnt(t);
}

// Gộp l và r (mọi key trong l < mọi key trong r)
void merge(Node*& t, Node* l, Node* r) {
    if (!l || !r) {
        t = l ? l : r;
    } else if (l->prior > r->prior) {
        merge(l->r, l->r, r);
        t = l;
    } else {
        merge(r->l, l, r->l);
        t = r;
    }
    upd_cnt(t);
}

void insert(Node*& t, Node* it) {
    if (!t) {
        t = it;
    } else if (it->prior > t->prior) {
        split(t, it->key, it->l, it->r);
        t = it;
    } else {
        insert(t->key <= it->key ? t->r : t->l, it);
    }
    upd_cnt(t);
}

void erase(Node*& t, int key) {
    if (!t) return;
    if (t->key == key) {
        Node* old = t;
        merge(t, t->l, t->r);
        delete old;
    } else {
        erase(key < t->key ? t->l : t->r, key);
    }
    upd_cnt(t);
}

Node* unite(Node* l, Node* r) {
    if (!l || !r) return l ? l : r;
    if (l->prior < r->prior) swap(l, r);
    Node *lt, *rt;
    split(r, l->key, lt, rt);
    l->l = unite(l->l, lt);
    l->r = unite(l->r, rt);
    upd_cnt(l);
    return l;
}
```

### Phiên bản Python

```python
import random

class Node:
    __slots__ = ("key", "prior", "cnt", "l", "r")

    def __init__(self, key: int):
        self.key = key
        self.prior = random.getrandbits(32)
        self.cnt = 1
        self.l = None
        self.r = None

def get_cnt(t):
    return t.cnt if t else 0

def upd_cnt(t):
    if t:
        t.cnt = 1 + get_cnt(t.l) + get_cnt(t.r)

def split(t, key):
    """Tách t thành (l, r) với mọi nút trong l có key <= tham số key."""
    if t is None:
        return None, None
    if t.key <= key:
        t.r, r = split(t.r, key)
        upd_cnt(t)
        return t, r
    else:
        l, t.l = split(t.l, key)
        upd_cnt(t)
        return l, t

def merge(l, r):
    """Gộp hai Treap l và r (mọi khóa trong l < mọi khóa trong r)."""
    if l is None or r is None:
        return l or r
    if l.prior > r.prior:
        l.r = merge(l.r, r)
        upd_cnt(l)
        return l
    else:
        r.l = merge(l, r.l)
        upd_cnt(r)
        return r

def insert(t, key):
    l, r = split(t, key)
    return merge(merge(l, Node(key)), r)

def erase(t, key):
    if t is None:
        return None
    if t.key == key:
        return merge(t.l, t.r)
    if key < t.key:
        t.l = erase(t.l, key)
    else:
        t.r = erase(t.r, key)
    upd_cnt(t)
    return t
```

---

## Treap ẩn (Implicit Treap)

Một trong những ứng dụng mạnh mẽ nhất của Treap là **Implicit Treap** — biến Treap thành một **mảng động siêu linh hoạt** hỗ trợ các thao tác trong $O(\log n)$ kỳ vọng:
- Chèn hoặc xóa phần tử tại vị trí bất kỳ.
- Tính tổng / min / max trên đoạn $[l, r]$.
- Cộng thêm giá trị, gán giá trị, hoặc **đảo ngược đoạn $[l, r]$** (dùng nhãn lười *lazy propagation*).
- Cắt một đoạn con rồi dán sang vị trí khác (như bài toán rope/editor).

Trong Implicit Treap, ta **không lưu khóa $X$ tường minh**. Thay vào đó, khóa ẩn của mỗi đỉnh chính là **chỉ số vị trí hiện tại của nó trong mảng** (được xác định thông qua số lượng đỉnh `cnt` của cây con trái: `implicit_key = get_cnt(t->l)`).

### Cài đặt Implicit Treap hỗ trợ đảo đoạn & tính tổng đoạn (C++)

```cpp
struct ImplicitNode {
    int val, prior, cnt;
    long long sum;
    bool rev;
    ImplicitNode *l, *r;

    ImplicitNode(int v)
        : val(v), prior(rng()), cnt(1), sum(v), rev(false), l(nullptr), r(nullptr) {}
};

int cnt(ImplicitNode* t) { return t ? t->cnt : 0; }
long long sum(ImplicitNode* t) { return t ? t->sum : 0; }

void push(ImplicitNode* t) {
    if (t && t->rev) {
        t->rev = false;
        swap(t->l, t->r);
        if (t->l) t->l->rev ^= true;
        if (t->r) t->r->rev ^= true;
    }
}

void pull(ImplicitNode* t) {
    if (!t) return;
    t->cnt = 1 + cnt(t->l) + cnt(t->r);
    t->sum = t->val + sum(t->l) + sum(t->r);
}

// Tách k phần tử đầu tiên sang l, phần còn lại sang r
void split_idx(ImplicitNode* t, int k, ImplicitNode*& l, ImplicitNode*& r) {
    if (!t) {
        l = r = nullptr;
        return;
    }
    push(t);
    int left_sz = cnt(t->l);
    if (left_sz < k) {
        split_idx(t->r, k - left_sz - 1, t->r, r);
        l = t;
    } else {
        split_idx(t->l, k, l, t->l);
        r = t;
    }
    pull(t);
}

void merge_idx(ImplicitNode*& t, ImplicitNode* l, ImplicitNode* r) {
    push(l);
    push(r);
    if (!l || !r) {
        t = l ? l : r;
    } else if (l->prior > r->prior) {
        merge_idx(l->r, l->r, r);
        t = l;
    } else {
        merge_idx(r->l, l, r->l);
        t = r;
    }
    pull(t);
}

// Đảo ngược đoạn [l, r] (đánh chỉ số từ 0)
void reverse_range(ImplicitNode*& root, int l, int r) {
    ImplicitNode *t1, *t2, *t3;
    split_idx(root, l, t1, t2);
    split_idx(t2, r - l + 1, t2, t3);
    if (t2) t2->rev ^= true;
    merge_idx(root, t1, t2);
    merge_idx(root, root, t3);
}
```

---

## Xây dựng Treap trong $O(n)$ khi mảng đã sắp xếp

Nếu các phần tử đầu vào đã được sắp xếp theo khóa $X$, ta có thể dựng cây trong thời gian tuyến tính $O(n)$:
1. Gán độ ưu tiên ngẫu nhiên cho từng đỉnh.
2. Dựng đệ quy hai nửa trái/phải rồi đẩy đỉnh có độ ưu tiên lớn nhất lên gốc (`heapify`), hoặc dùng một ngăn xếp đơn điệu duy trì sườn phải của cây.

---

## Độ phức tạp

| Thao tác | Độ phức tạp kỳ vọng |
|---|---|
| Tìm kiếm / Chèn / Xóa | $O(\log n)$ |
| Tách (`split`) / Gộp (`merge`) | $O(\log n)$ |
| Đảo đoạn / Truy vấn đoạn (Implicit Treap) | $O(\log n)$ |
| Hợp hai Treap kích thước $m \le n$ | $O(m \log(n/m))$ |
| Bộ nhớ | $O(n)$ |

---

## Bài tập luyện tập

- [SPOJ - Ada and Aphids](https://www.spoj.com/problems/ADAAPHID/)
- [SPOJ - Ada and Harvest](https://www.spoj.com/problems/ADACROP/)
- [Codeforces - C. Pear-TreaP](https://codeforces.com/contest/702/problem/F)
- [SPOJ - ORDERSET](https://www.spoj.com/problems/ORDERSET/)
- [CSES - Cut and Paste](https://cses.fi/problemset/task/2072)
- [CSES - Substring Reversals](https://cses.fi/problemset/task/2073)
- [CSES - Reversals and Sums](https://cses.fi/problemset/task/2074)

---

## Tài liệu tham khảo

- [CP-Algorithms — Treap (Cartesian tree)](https://cp-algorithms.com/data_structures/treap.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
