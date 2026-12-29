# Tối Ưu Knuth (Knuth's Optimization)

**Tối ưu Knuth** (hay *Knuth–Yao Speedup*) là kỹ thuật tối ưu hóa cho **Quy hoạch động trên đoạn (Range / Interval DP)** giúp giảm độ phức tạp từ **$O(n^3)$** xuống còn **$O(n^2)$**!

---

## Dạng công thức áp dụng

Xét bài toán DP trên đoạn $[i, j]$ ($0 \le i \le j < n$) có công thức truy hồi:
$$dp[i][j] = \min_{i \le k < j} \Big( dp[i][k] + dp[k + 1][j] + C(i, j) \Big)$$
(Ví dụ kinh điển: **Cây tìm kiếm nhị phân tối ưu (Optimal BST)**, **Cắt thanh gỗ / Hợp nhất đống đá** với chi phí $C(i, j) = \sum_{t=i}^{j} a_t$).

Gọi $\text{opt}[i][j]$ là chỉ số $k$ tối ưu nhỏ nhất đạt được $\min$ khi tính $dp[i][j]$.

---

## Điều kiện áp dụng (Bất đẳng thức Tứ giác & Tính đơn điệu)

Tối ưu Knuth áp dụng được khi hàm chi phí $C(i, j)$ thỏa mãn đồng thời **hai điều kiện** với mọi $a \le b \le c \le d$:

1. **Bất đẳng thức Tứ giác (Quadrangle Inequality)**:
   $$C(a, c) + C(b, d) \le C(a, d) + C(b, c)$$
2. **Đơn điệu trên tập đoạn bao hàm (Monotonicity on the lattice of intervals)**:
   $$C(b, c) \le C(a, d)$$

### Định lý Knuth–Yao (1971 / 1980)
Khi hai điều kiện trên thỏa mãn, điểm chia tối ưu $\text{opt}[i][j]$ bị **kẹp chặt** giữa hai đoạn con nhỏ hơn ngay sát nó:
$$\text{opt}[i][j - 1] \le \text{opt}[i][j] \le \text{opt}[i + 1][j]$$

---

## Chứng minh độ phức tạp giảm từ $O(n^3)$ xuống $O(n^2)$

Duyệt các đoạn theo **độ dài tăng dần** $len = j - i$ từ $1$ đến $n - 1$. Với một độ dài cố định $d = j - i$, ta xét tất cả các đoạn $[0, d], [1, d+1], \dots, [n-1-d, n-1]$.

Tổng số lần lặp vòng `for (k = opt[i][j-1] .. opt[i+1][j])` trên toàn bộ độ dài $d$ tạo thành một **tổng vi phân (telescoping sum)**:
$$\sum_{i = 0}^{n - 1 - d} \Big( \text{opt}[i + 1][i + d] - \text{opt}[i][i + d - 1] + 1 \Big) = \text{opt}[n - d][n - 1] - \text{opt}[0][d - 1] + (n - d) \le 2n$$

Mỗi độ dài $d$ chỉ tốn **$O(n)$** phép toán! Vì có $n$ độ dài khác nhau $d = 1 \dots n-1$, tổng thời gian toàn thuật toán chỉ còn đúng **$O(n^2)$**!

---

## Cài đặt (Ví dụ: Hợp nhất $n$ đống đá / Cắt thanh gỗ tối ưu)

### Phiên bản C++ ($O(n^2)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 4e18;

// Chi phí hợp nhất hai đống liền kề [i..k] và [k+1..j] bằng tổng khối lượng đoạn [i..j]
long long knuth_range_dp(const vector<long long>& a) {
    int n = (int)a.size();
    vector<long long> pref(n + 1, 0);
    for (int i = 0; i < n; i++) pref[i + 1] = pref[i] + a[i];

    auto C = [&](int i, int j) {
        return pref[j + 1] - pref[i];
    };

    vector<vector<long long>> dp(n, vector<long long>(n, 0));
    vector<vector<int>> opt(n, vector<int>(n, 0));

    // Cơ sở: đoạn độ dài 1 (i == j)
    for (int i = 0; i < n; i++) {
        dp[i][i] = 0;
        opt[i][i] = i;
    }

    // Duyệt theo độ dài tăng dần
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            long long best = INF;
            int best_k = opt[i][j - 1];
            long long cost_ij = C(i, j);

            int low = opt[i][j - 1];
            int high = min(j - 1, opt[i + 1][j]);
            for (int k = low; k <= high; k++) {
                long long cand = dp[i][k] + dp[k + 1][j] + cost_ij;
                if (cand < best) {
                    best = cand;
                    best_k = k;
                }
            }
            dp[i][j] = best;
            opt[i][j] = best_k;
        }
    }
    return dp[0][n - 1];
}
```

### Phiên bản Python

```python
def knuth_range_dp(a: list[int]) -> int:
    n = len(a)
    pref = [0] * (n + 1)
    for i, x in enumerate(a):
        pref[i + 1] = pref[i] + x

    INF = 10**18
    dp = [[0] * n for _ in range(n)]
    opt = [[i] * n for i in range(n)]

    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            cost_ij = pref[j + 1] - pref[i]
            low = opt[i][j - 1]
            high = min(j - 1, opt[i + 1][j])
            best = INF
            best_k = low
            for k in range(low, high + 1):
                cand = dp[i][k] + dp[k + 1][j] + cost_ij
                if cand < best:
                    best = cand
                    best_k = k
            dp[i][j] = best
            opt[i][j] = best_k

    return dp[0][n - 1]
```

---

## Lưu ý thực chiến

- Luôn đảm bảo `high = min(j - 1, opt[i + 1][j])` để tránh truy cập ngoài mảng khi `opt[i + 1][j] == j`.
- Khi thi đấu, nếu nghi ngờ một bài Range DP thỏa mãn tối ưu Knuth nhưng chưa kịp chứng minh chặt, hãy viết nhanh bản $O(n^3)$ trên test nhỏ ($n \le 50$) để kiểm tra xem $\text{opt}[i][j-1] \le \text{opt}[i][j] \le \text{opt}[i+1][j]$ có đúng trên mọi đoạn hay không!

---

## Độ phức tạp

- **Thời gian**: $O(n^2)$ (giảm từ $O(n^3)$).
- **Bộ nhớ**: $O(n^2)$.

---

## Bài tập luyện tập

- [CSES - Knuth Division](https://cses.fi/problemset/task/2088)
- [SPOJ - BRKSTRNG (Breaking String)](https://www.spoj.com/problems/BRKSTRNG/)
- [UVA 10304 - Optimal Binary Search Tree](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1245)
- [Codeforces Gym - Order-Preserving Codes](https://codeforces.com/problemset/problem/321/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Knuth's Optimization](https://cp-algorithms.com/dynamic_programming/knuth-optimization.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
