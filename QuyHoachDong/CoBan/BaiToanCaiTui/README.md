# Bài Toán Cái Túi (Knapsack Problem)

**Bài toán Cái túi (Knapsack Problem)** là lớp bài toán tối ưu tổ hợp kinh điển nhất của Quy hoạch động: cho $n$ đồ vật, vật thứ $i$ có trọng lượng $w_i$ và giá trị $v_i$, cùng một chiếc túi có sức chứa tối đa $W$. Hãy chọn các đồ vật bỏ vào túi sao cho tổng trọng lượng không vượt quá $W$ và **tổng giá trị thu được là lớn nhất**.

---

## 1. Cái túi 0-1 (0-1 Knapsack — Mỗi vật chọn tối đa 1 lần)

Gọi $dp[i][c]$ là tổng giá trị lớn nhất khi xét $i$ vật đầu tiên với sức chứa $c$:
$$dp[i][c] = \max\Big( dp[i-1][c],\ dp[i-1][c - w_i] + v_i \Big)$$

### Tối ưu bộ nhớ xuống mảng 1 chiều $O(W)$
Nhận xét: hàng $i$ chỉ phụ thuộc vào hàng $i - 1$ ở các chỉ số nhỏ hơn hoặc bằng $c$. Do đó nếu ta **duyệt ngược $c$ từ $W$ về $w_i$**, ta có thể ghi đè trực tiếp trên đúng một mảng 1 chiều `dp[0..W]` mà không sợ chọn lặp cùng một vật!
- **Thời gian**: $O(nW)$ · **Bộ nhớ**: $O(W)$.

---

## 2. Cái túi không giới hạn (Unbounded / Complete Knapsack)

Mỗi loại vật phẩm có thể được chọn **vô số lần**.
- Công thức chuyển: $dp[c] = \max\big(dp[c],\ dp[c - w_i] + v_i\big)$.
- Chỉ cần đổi chiều vòng lặp sang **duyệt xuôi $c$ từ $w_i$ lên $W$**! Khi đó giá trị `dp[c - w_i]` đã có thể chứa chính vật thứ $i$ trước đó.
- **Thời gian**: $O(nW)$ · **Bộ nhớ**: $O(W)$.

---

## 3. Cái túi giới hạn số lượng (Bounded Knapsack — Mỗi vật có tối đa $k_i$ chiếc)

Vật thứ $i$ có tối đa $k_i$ chiếc. Nếu tách thành $k_i$ vật rời rạc rồi chạy 0-1 Knapsack, ta mất $O(W \sum k_i)$.

### Tối ưu 1: Gom nhóm nhị phân (Binary Grouping) — $O(W \sum \log k_i)$
Bất kỳ số nguyên $x \in [0, k_i]$ nào đều có thể biểu diễn dưới dạng tổng một tập con của các gói kích thước:
$$1,\ 2,\ 4,\ 8,\ \dots,\ 2^{t-1},\ \text{và phần dư } r = k_i - (2^t - 1)$$
Thay vì $k_i$ vật đơn lẻ, ta chỉ tạo ra $\lceil \log_2(k_i + 1) \rceil$ "siêu vật" (mỗi siêu vật kích thước $m$ có trọng lượng $m \cdot w_i$ và giá trị $m \cdot v_i$) rồi chạy **0-1 Knapsack** chuẩn!

### Tối ưu 2: Hàng đợi đơn điệu (Monotonic Queue) — $O(nW)$
Chia các sức chứa $c$ theo số dư $r = c \bmod w_i$. Trên mỗi lớp dư $c = q \cdot w_i + r$, công thức chuyển trở thành tìm $\max$ trên cửa sổ trượt độ dài $k_i$ của hàm $dp[q' w_i + r] - q' v_i$, xử lý bằng **Minimum/Maximum Queue (`deque`)** trong $O(1)$ khấu hao $\implies$ tổng thời gian **$O(nW)$**!

---

## 4. Khi sức chứa $W$ rất lớn ($W \le 10^9$) nhưng tổng giá trị $V = \sum v_i$ nhỏ ($V \le 10^5$)

**Đảo vai trò trạng thái và giá trị!**
Định nghĩa $dp[val]$ = **trọng lượng nhỏ nhất** để đạt được tổng giá trị đúng bằng $val$.
- Khởi tạo $dp[0] = 0$, $dp[val] = +\infty$ với $val > 0$.
- Cập nhật ngược: $dp[val] = \min\big(dp[val],\ dp[val - v_i] + w_i\big)$.
- Đáp án là giá trị $val$ lớn nhất thỏa mãn $dp[val] \le W$.
- **Độ phức tạp**: $O(n \cdot \sum v_i)$ — độc lập hoàn toàn với $W$!

---

## 5. Tổng tập con bằng `std::bitset` (Subset Sum) — $O(nW / 64)$

Khi chỉ cần hỏi *"có tồn tại tập con có tổng đúng bằng $c$ không?"* (bài toán Subset Sum), ta dùng một `bitset<MAXW>` với `dp[0] = 1`. Mỗi vật trọng lượng $w$ chỉ cần đúng **1 phép dịch bit**:
```cpp
dp |= (dp << w);
```
Tăng tốc gấp **$64\times$** nhờ song song hóa mức bit!

---

## Cài đặt

### Phiên bản C++ (0-1, Unbounded, và Bounded Knapsack gom nhóm nhị phân)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. 0-1 Knapsack: O(nW) thời gian, O(W) bộ nhớ
long long knapsack_01(int W, const vector<int>& w, const vector<long long>& v) {
    vector<long long> dp(W + 1, 0);
    int n = (int)w.size();
    for (int i = 0; i < n; i++) {
        for (int c = W; c >= w[i]; c--) {
            dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
        }
    }
    return dp[W];
}

// 2. Unbounded Knapsack: O(nW)
long long knapsack_unbounded(int W, const vector<int>& w, const vector<long long>& v) {
    vector<long long> dp(W + 1, 0);
    int n = (int)w.size();
    for (int i = 0; i < n; i++) {
        for (int c = w[i]; c <= W; c++) {
            dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
        }
    }
    return dp[W];
}

// 3. Bounded Knapsack (Binary Grouping): O(W * sum(log k_i))
long long knapsack_bounded(int W, const vector<int>& w, const vector<long long>& v, const vector<int>& cnt) {
    vector<long long> dp(W + 1, 0);
    int n = (int)w.size();
    for (int i = 0; i < n; i++) {
        int rem = cnt[i];
        for (int p = 1; rem > 0; p <<= 1) {
            int take = min(p, rem);
            rem -= take;
            long long gw = 1LL * take * w[i];
            long long gv = take * v[i];
            if (gw > W) continue;
            for (int c = W; c >= gw; c--) {
                dp[c] = max(dp[c], dp[c - gw] + gv);
            }
        }
    }
    return dp[W];
}
```

### Phiên bản Python

```python
def knapsack_01(W: int, weights: list[int], values: list[int]) -> int:
    dp = [0] * (W + 1)
    for w, v in zip(weights, values):
        for c in range(W, w - 1, -1):
            cand = dp[c - w] + v
            if cand > dp[c]:
                dp[c] = cand
    return dp[W]

def knapsack_bounded(W: int, weights: list[int], values: list[int], counts: list[int]) -> int:
    dp = [0] * (W + 1)
    for w, v, k in zip(weights, values, counts):
        p = 1
        while k > 0:
            take = min(p, k)
            k -= take
            p <<= 1
            gw = take * w
            gv = take * v
            if gw > W:
                continue
            for c in range(W, gw - 1, -1):
                cand = dp[c - gw] + gv
                if cand > dp[c]:
                    dp[c] = cand
    return dp[W]

def subset_sum_bitset(weights: list[int]) -> int:
    """Dùng Python int như bitset độ dài tùy ý: bit s bằng 1 <=> tạo được tổng s."""
    mask = 1
    for w in weights:
        mask |= (mask << w)
    return mask
```

---

## Bài tập luyện tập

- [AtCoder - DP Contest D: Knapsack 1](https://atcoder.jp/contests/dp/tasks/dp_d)
- [AtCoder - DP Contest E: Knapsack 2 (Đảo trạng thái giá trị)](https://atcoder.jp/contests/dp/tasks/dp_e)
- [CSES - Book Shop](https://cses.fi/problemset/task/1158)
- [CSES - Money Sums (Subset Sum)](https://cses.fi/problemset/task/1745)
- [Codeforces - E. Knapsack (Bounded / Optimization)](https://codeforces.com/problemset/problem/95/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Knapsack Problem](https://cp-algorithms.com/dynamic_programming/knapsack.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
