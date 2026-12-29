# Sqrt Tree (Cây Căn Bậc Hai)

Cho mảng $a$ gồm $n$ phần tử và một phép toán hai ngôi $\circ$ có **tính chất kết hợp** (associative):
$$(x \circ y) \circ z = x \circ (y \circ z)$$

Ví dụ: cộng, nhân, $\min$, $\max$, $\gcd$, phép toán bitwise AND/OR/XOR, hoặc nhân ma trận.

Với bài toán truy vấn đoạn $a[l] \circ a[l+1] \circ \dots \circ a[r]$:
- **Sparse Table** trả lời trong $O(1)$ nhưng chỉ hỗ trợ phép toán lũy đẳng (*idempotent*, như $\min, \max, \gcd$), không hỗ trợ cộng hay nhân ma trận tổng quát, và không dễ cập nhật.
- **Segment Tree** hỗ trợ mọi phép toán kết hợp và cập nhật điểm, nhưng truy vấn mất $O(\log n)$.

**Sqrt Tree** (Cây Căn Bậc Hai) giải quyết bài toán truy vấn đoạn cho **bất kỳ phép toán kết hợp nào** trong thời gian **$O(1)$** (chỉ đúng 1 đến 2 phép toán $\circ$), với thời gian tiền xử lý $O(n \log \log n)$ và hỗ trợ cập nhật điểm trong $O(\sqrt{n})$.

---

## Ý tưởng cơ bản: Chia khối một tầng

Chia mảng độ dài $n$ thành khoảng $\sqrt{n}$ khối, mỗi khối có kích thước $B \approx \sqrt{n}$.

Ta tính trước ba mảng:
1. `prefix[i]`: giá trị phép toán từ đầu khối chứa $i$ đến $i$.
2. `suffix[i]`: giá trị phép toán từ $i$ đến cuối khối chứa $i$.
3. `between[b1][b2]`: giá trị phép toán trên tất cả các khối nguyên vẹn nằm từ khối $b_1$ đến khối $b_2$ ($b_1 \le b_2$).

Xét truy vấn đoạn $[l, r]$:
- **Trường hợp 1**: $l$ và $r$ nằm ở **hai khối khác nhau** ($b_l < b_r$):
  - Nếu $b_l + 1 = b_r$ (hai khối kề nhau): kết quả là $\text{suffix}[l] \circ \text{prefix}[r]$.
  - Nếu $b_l + 1 < b_r$: kết quả là $\text{suffix}[l] \circ \text{between}[b_l + 1][b_r - 1] \circ \text{prefix}[r]$.
  - Cả hai đều chỉ tốn **$O(1)$**!
- **Trường hợp 2**: $l$ và $r$ nằm trong **cùng một khối**. Lúc này mảng `prefix`, `suffix`, `between` ở tầng ngoài không trả lời trực tiếp được.

---

## Mở rộng đệ quy thành Sqrt Tree

Để xử lý trường hợp $l$ và $r$ nằm trong cùng một khối kích thước $\sqrt{n}$, ta **xây tiếp một Sqrt Tree nhỏ hơn bên trong mỗi khối đó**!

Tiếp tục chia đệ quy:
- Tầng 0: kích thước $n$, mỗi khối kích thước $n^{1/2}$.
- Tầng 1: mỗi khối kích thước $n^{1/2}$, chia thành các khối con $n^{1/4}$.
- Tầng 2: kích thước $n^{1/4}$, chia thành $n^{1/8}$, ...
- Dừng lại khi kích thước khối $\le 2$.

Tổng số tầng là $O(\log \log n)$ vì:
$$n \to n^{1/2} \to n^{1/4} \to \dots \to n^{1/2^k} \le 2 \implies k = \lceil \log_2 \log_2 n \rceil$$

### Độ phức tạp tiền xử lý

Tại mỗi tầng:
- Mảng `prefix` và `suffix` trên toàn tầng mất $O(n)$.
- Với mỗi khối kích thước $S$ ở tầng đó, có $\sqrt{S}$ khối con nên bảng `between` tốn $(\sqrt{S})^2 = S$ phần tử. Tổng kích thước bảng `between` trên tất cả các khối của một tầng cũng đúng bằng $O(n)$!

Vì có $O(\log \log n)$ tầng và mỗi tầng tốn $O(n)$ thời gian & bộ nhớ:
- **Tiền xử lý**: $O(n \log \log n)$.
- **Bộ nhớ**: $O(n \log \log n)$.

---

## Cách trả lời truy vấn trong $O(1)$

Nếu tìm tầng mà $l$ và $r$ bắt đầu thuộc hai khối khác nhau bằng cách duyệt từng tầng, ta mất $O(\log \log n)$. Để giảm xuống **$O(1)$ tuyệt đối**, ta chọn kích thước mảng là lũy thừa của $2$: $n = 2^{\text{lg}}$ và kích thước mỗi khối ở tầng `layer` là $2^{k}$ sao cho ranh giới các khối thẳng hàng với các bit nhị phân của chỉ số!

Nhận xét quan trọng:
- Hai chỉ số $l$ và $r$ nằm ở hai khối khác nhau ở một tầng có kích thước khối $2^k$ khi và chỉ khi **bit khác nhau cao nhất** của $l \oplus r$ (tức $\text{msb}(l \oplus r)$) thỏa mãn $\text{msb}(l \oplus r) \ge k$.
- Do đó, ta chỉ cần tiền xử lý một mảng `onLayer[b]` cho biết bit $b$ thuộc tầng nào trong Sqrt Tree!
- Khi truy vấn $[l, r]$ (với $l < r$):
  1. Tính `b = clz[l ^ r]` (vị trí bit 1 cao nhất của $l \oplus r$) trong $O(1)$.
  2. Lấy ngay `layer = onLayer[b]` trong $O(1)$.
  3. Tại đúng tầng `layer` này, $l$ và $r$ chắc chắn nằm trong cùng một khối cha nhưng ở **hai khối con khác nhau**!
  4. Trả về kết quả ngay bằng `suffix[layer][l]`, `between`, và `prefix[layer][r]`.

### Giảm xuống chỉ còn 1 phép toán `op` (tùy chọn)

Ở công thức $\text{suffix}[l] \circ \text{between}[b_l+1][b_r-1] \circ \text{prefix}[r]$, ta cần 2 phép toán $\circ$. Nếu thay vì lưu mảng `between` cho từng cặp khối, ta xây thêm một **tầng chỉ số** (*index layer*) lưu tổng từng khối rồi truy vấn đệ quy trên mảng kích thước $\sqrt{n}$ đó, thời gian cập nhật điểm giảm xuống $O(\sqrt{n})$ mà truy vấn vẫn chỉ là $O(1)$!

---

## Cập nhật một phần tử trong $O(\sqrt{n})$

Khi cập nhật $a[\text{pos}] = \text{val}$:
- Ở mỗi tầng $i$ có kích thước khối $S_i$: ta chỉ cần cập nhật lại `prefix`, `suffix` và bảng `between` của đúng **một khối duy nhất** chứa `pos`, tốn $O(S_i)$.
- Nếu tầng cao nhất (tầng 0, kích thước $n$) không lưu mảng `between` kích thước $O(n)$ trực tiếp mà thay bằng một Sqrt Tree con (`index`) trên $\sqrt{n}$ giá trị đại diện khối, thì:
  - Cập nhật `prefix`/`suffix` ở khối chứa `pos` tại tầng 0 tốn $O(\sqrt{n})$.
  - Cập nhật các tầng dưới tốn $O(\sqrt{n} + n^{1/4} + n^{1/8} + \dots) = O(\sqrt{n})$.
  - Cập nhật Sqrt Tree `index` (kích thước $\sqrt{n}$) cũng tốn $O(\sqrt{n})$.
- Tổng độ phức tạp cập nhật một điểm: **$O(\sqrt{n})$**.

---

## Cài đặt Sqrt Tree

### Phiên bản C++ (Truy vấn $O(1)$, xây dựng $O(n \log \log n)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

using Item = long long;

// Phép toán kết hợp bất kỳ (ví dụ: nhân modulo, cộng, min, max, ma trận...)
inline Item op(const Item& a, const Item& b) {
    return a + b;
}

class SqrtTree {
    int n, lg, indexSz;
    vector<Item> v;
    vector<int> clz, layers, onLayer;
    vector<vector<Item>> pref, suf, between;

    void buildBlock(int layer, int l, int r) {
        pref[layer][l] = v[l];
        for (int i = l + 1; i < r; i++) {
            pref[layer][i] = op(pref[layer][i - 1], v[i]);
        }
        suf[layer][r - 1] = v[r - 1];
        for (int i = r - 2; i >= l; i--) {
            suf[layer][i] = op(v[i], suf[layer][i + 1]);
        }
    }

    void buildBetween(int layer, int lBound, int rBound, int betweenOffs) {
        int bSzLog = (layers[layer] + 1) >> 1;
        int bCntLog = layers[layer] >> 1;
        int bSz = 1 << bSzLog;
        int bCnt = (rBound - lBound + bSz - 1) >> bSzLog;

        for (int i = 0; i < bCnt; i++) {
            Item ans{};
            for (int j = i; j < bCnt; j++) {
                Item add = suf[layer][lBound + (j << bSzLog)];
                ans = (i == j) ? add : op(ans, add);
                between[layer - 1][betweenOffs + lBound + (i << bCntLog) + j] = ans;
            }
        }
    }

    void buildBetweenZero() {
        int bSzLog = (lg + 1) >> 1;
        for (int i = 0; i < indexSz; i++) {
            v[n + i] = suf[0][i << bSzLog];
        }
        build(1, n, n + indexSz, (1 << lg) - n);
    }

    void build(int layer, int lBound, int rBound, int betweenOffs) {
        if (layer >= (int)layers.size()) return;
        int bSz = 1 << ((layers[layer] + 1) >> 1);
        for (int l = lBound; l < rBound; l += bSz) {
            int r = min(l + bSz, rBound);
            buildBlock(layer, l, r);
            build(layer + 1, l, r, betweenOffs);
        }
        if (layer == 0) {
            buildBetweenZero();
        } else {
            buildBetween(layer, lBound, rBound, betweenOffs);
        }
    }

    Item queryInternal(int l, int r, int betweenOffs, int base) const {
        if (l == r) return v[l];
        if (l + 1 == r) return op(v[l], v[r]);

        int layer = onLayer[clz[(l - base) ^ (r - base)]];
        int bSzLog = (layers[layer] + 1) >> 1;
        int bCntLog = layers[layer] >> 1;
        int lBound = (((l - base) >> layers[layer]) << layers[layer]) + base;
        int lBlock = ((l - lBound) >> bSzLog) + 1;
        int rBlock = ((r - lBound) >> bSzLog) - 1;

        Item ans = suf[layer][l];
        if (lBlock <= rBlock) {
            Item add = (layer == 0)
                ? queryInternal(n + lBlock, n + rBlock, (1 << lg) - n, n)
                : between[layer - 1][betweenOffs + lBound + (lBlock << bCntLog) + rBlock];
            ans = op(ans, add);
        }
        ans = op(ans, pref[layer][r]);
        return ans;
    }

public:
    SqrtTree(const vector<Item>& a) : n((int)a.size()), v(a) {
        lg = 0;
        while ((1 << lg) < n) lg++;
        clz.assign(1 << lg, 0);
        for (int i = 1; i < (1 << lg); i++) {
            clz[i] = clz[i >> 1] + 1;
        }
        onLayer.assign(lg + 1, 0);
        int tlg = lg;
        while (tlg > 1) {
            onLayer[tlg] = (int)layers.size();
            layers.push_back(tlg);
            tlg = (tlg + 1) >> 1;
        }
        for (int i = lg - 1; i >= 0; i--) {
            onLayer[i] = max(onLayer[i], onLayer[i + 1]);
        }

        int betweenLayers = max(0, (int)layers.size() - 1);
        int bSzLog = (lg + 1) >> 1;
        int bSz = 1 << bSzLog;
        indexSz = (n + bSz - 1) >> bSzLog;
        v.resize(n + indexSz);

        pref.assign(layers.size(), vector<Item>(n + indexSz));
        suf.assign(layers.size(), vector<Item>(n + indexSz));
        between.assign(betweenLayers, vector<Item>((1 << lg) + bSz));

        build(0, 0, n, 0);
    }

    // Truy vấn trên đoạn [l, r] (0-indexed) trong O(1)
    Item query(int l, int r) const {
        return queryInternal(l, r, 0, 0);
    }
};
```

### Phiên bản Python (Minh họa cấu trúc Sqrt Tree truy vấn $O(1)$)

```python
class SqrtTree:
    """Sqrt Tree cho phép toán kết hợp op(a, b) với truy vấn O(1)."""

    def __init__(self, arr, op):
        self.op = op
        self.n = len(arr)
        self.lg = 0
        while (1 << self.lg) < max(1, self.n):
            self.lg += 1

        self.clz = [0] * (1 << self.lg)
        for i in range(1, 1 << self.lg):
            self.clz[i] = self.clz[i >> 1] + 1

        self.layers = []
        self.on_layer = [0] * (self.lg + 1)
        tlg = self.lg
        while tlg > 1:
            self.on_layer[tlg] = len(self.layers)
            self.layers.append(tlg)
            tlg = (tlg + 1) >> 1
        for i in range(self.lg - 1, -1, -1):
            self.on_layer[i] = max(self.on_layer[i], self.on_layer[i + 1])

        b_sz_log = (self.lg + 1) >> 1
        b_sz = 1 << b_sz_log
        self.index_sz = (self.n + b_sz - 1) >> b_sz_log
        self.v = list(arr) + [None] * self.index_sz

        L = len(self.layers)
        self.pref = [[None] * (self.n + self.index_sz) for _ in range(L)]
        self.suf = [[None] * (self.n + self.index_sz) for _ in range(L)]
        self.between = [[None] * ((1 << self.lg) + b_sz) for _ in range(max(0, L - 1))]

        if L > 0:
            self._build(0, 0, self.n, 0)

    def _build_block(self, layer, l, r):
        self.pref[layer][l] = self.v[l]
        for i in range(l + 1, r):
            self.pref[layer][i] = self.op(self.pref[layer][i - 1], self.v[i])
        self.suf[layer][r - 1] = self.v[r - 1]
        for i in range(r - 2, l - 1, -1):
            self.suf[layer][i] = self.op(self.v[i], self.suf[layer][i + 1])

    def _build_between(self, layer, l_bound, r_bound, between_offs):
        b_sz_log = (self.layers[layer] + 1) >> 1
        b_cnt_log = self.layers[layer] >> 1
        b_cnt = (r_bound - l_bound + (1 << b_sz_log) - 1) >> b_sz_log
        for i in range(b_cnt):
            ans = None
            for j in range(i, b_cnt):
                add = self.suf[layer][l_bound + (j << b_sz_log)]
                ans = add if i == j else self.op(ans, add)
                self.between[layer - 1][between_offs + l_bound + (i << b_cnt_log) + j] = ans

    def _build(self, layer, l_bound, r_bound, between_offs):
        if layer >= len(self.layers):
            return
        b_sz = 1 << ((self.layers[layer] + 1) >> 1)
        for l in range(l_bound, r_bound, b_sz):
            r = min(l + b_sz, r_bound)
            self._build_block(layer, l, r)
            self._build(layer + 1, l, r, between_offs)
        if layer == 0:
            b_sz_log = (self.lg + 1) >> 1
            for i in range(self.index_sz):
                self.v[self.n + i] = self.suf[0][i << b_sz_log]
            self._build(1, self.n, self.n + self.index_sz, (1 << self.lg) - self.n)
        else:
            self._build_between(layer, l_bound, r_bound, between_offs)

    def _query(self, l, r, between_offs, base):
        if l == r:
            return self.v[l]
        if l + 1 == r:
            return self.op(self.v[l], self.v[r])
        layer = self.on_layer[self.clz[(l - base) ^ (r - base)]]
        b_sz_log = (self.layers[layer] + 1) >> 1
        b_cnt_log = self.layers[layer] >> 1
        l_bound = (((l - base) >> self.layers[layer]) << self.layers[layer]) + base
        l_block = ((l - l_bound) >> b_sz_log) + 1
        r_block = ((r - l_bound) >> b_sz_log) - 1

        ans = self.suf[layer][l]
        if l_block <= r_block:
            if layer == 0:
                add = self._query(self.n + l_block, self.n + r_block, (1 << self.lg) - self.n, self.n)
            else:
                add = self.between[layer - 1][between_offs + l_bound + (l_block << b_cnt_log) + r_block]
            ans = self.op(ans, add)
        return self.op(ans, self.pref[layer][r])

    def query(self, l, r):
        return self._query(l, r, 0, 0)
```

---

## So sánh với các cấu trúc dữ liệu khác

| Cấu trúc | Tiền xử lý | Truy vấn | Cập nhật điểm | Yêu cầu phép toán |
|---|---|---|---|---|
| Sparse Table | $O(n \log n)$ | $O(1)$ | Không hỗ trợ | Kết hợp + Lũy đẳng |
| Segment Tree | $O(n)$ | $O(\log n)$ | $O(\log n)$ | Kết hợp |
| **Sqrt Tree** | $O(n \log \log n)$ | **$O(1)$** | $O(\sqrt{n})$ | **Kết hợp bất kỳ** |
| Disjoint Sparse Table | $O(n \log n)$ | $O(1)$ | Không hỗ trợ | Kết hợp bất kỳ |

---

## Bài tập luyện tập

- [CodeChef - SEGPROD (Product on the segment by modulo)](https://www.codechef.com/NOV17/problems/SEGPROD)
- [SPOJ - RMQSQ](https://www.spoj.com/problems/RMQSQ/)
- [CSES - Static Range Minimum Queries](https://cses.fi/problemset/task/1647)

---

## Tài liệu tham khảo

- [CP-Algorithms — Sqrt Tree](https://cp-algorithms.com/data_structures/sqrt-tree.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
