# Liệt Kê Tập Con Của Bitmask (Enumerating Submasks)

Trong quy hoạch động trạng thái (**Bitmask DP**), một bài toán cực kỳ thường gặp là: cho một mặt nạ bit `m`, cần duyệt qua **tất cả các tập con (submask)** `s` của `m` — tức mọi số `s` chỉ bật các bit nằm trong tập các bit đã bật của `m` ($s \subseteq m$).

Nếu duyệt ngây thơ qua mọi số từ $0$ đến $m$ rồi kiểm tra `(s & m) == s`, ta tốn $O(2^n)$ cho mỗi mask, dẫn đến tổng $O(4^n)$ khi duyệt mọi mask độ dài $n$. Với kỹ thuật bitmask bên dưới, ta chỉ duyệt đúng các tập con hợp lệ và tổng độ phức tạp trên toàn bộ $2^n$ mask giảm ngoạn mục xuống còn **$O(3^n)$**!

---

## Duyệt tất cả submask của một mask $m$

Đoạn mã kinh điển để duyệt mọi submask khác rỗng của $m$ theo **thứ tự giảm dần**:

```cpp
for (int s = m; s > 0; s = (s - 1) & m) {
    // Xử lý tập con s của m
}
```

Nếu muốn bao gồm cả tập rỗng `s = 0`:

```cpp
for (int s = m; ; s = (s - 1) & m) {
    // Xử lý tập con s của m (bao gồm cả s = 0)
    if (s == 0) break;
}
```

### Tại sao `s = (s - 1) & m` lại đúng?

Giả sử ta đang ở một submask $s > 0$ của $m$.
1. Xét phép trừ `s - 1`: nó tắt bit `1` thấp nhất của $s$ (giả sử ở vị trí $p$) thành `0`, và bật **tất cả** các bit thấp hơn $p$ (từ $0$ đến $p - 1$) thành `1`. Các bit cao hơn $p$ giữ nguyên.
2. Tiếp theo, khi lấy phép AND với `m` (`(s - 1) & m`):
   - Các bit cao hơn $p$ vẫn là một tập con của $m$ và giữ nguyên.
   - Bit thứ $p$ trở thành `0`.
   - Mọi bit thấp hơn $p$ thuộc về $m$ đều được bật lên `1`, còn các bit không thuộc $m$ bị xóa về `0`.
3. Do đó, `(s - 1) & m` chính là **submask lớn nhất của $m$ mà nhỏ hơn hẳn $s$**!

Kết quả: vòng lặp đi qua **đúng $2^{|m|}$ tập con** của $m$ theo thứ tự giảm dần nghiêm ngặt, không bỏ sót và không lặp lại trạng thái nào!

---

## Duyệt mọi cặp `(mask, submask)` trong $O(3^n)$

Khi cần duyệt qua mọi mask $m \in [0, 2^n - 1]$ và với mỗi $m$, duyệt qua tất cả các submask $s \subseteq m$:

```cpp
for (int m = 0; m < (1 << n); ++m) {
    for (int s = m; s > 0; s = (s - 1) & m) {
        // Xử lý cặp (m, s)
    }
}
```

### Chứng minh độ phức tạp $O(3^n)$

Có hai cách chứng minh cực kỳ đẹp mắt:

#### Cách 1: Nhị thức Newton
Một mask $m$ có đúng $k$ bit `1` sẽ có $2^k$ tập con $s$. Số lượng mask độ dài $n$ có đúng $k$ bit `1` là $\binom{n}{k}$. Do đó tổng số lần lặp là:
$$\sum_{k=0}^{n} \binom{n}{k} 2^k = (1 + 2)^n = 3^n$$

#### Cách 2: Đếm trạng thái từng bit
Với mỗi vị trí bit $i \in \{0, 1, \dots, n-1\}$, cặp $(m_i, s_i)$ chỉ có đúng **3 khả năng** hợp lệ vì $s \subseteq m$:
1. $m_i = 0, s_i = 0$ (không nằm trong $m$ và không nằm trong $s$).
2. $m_i = 1, s_i = 0$ (nằm trong $m$ nhưng không nằm trong $s$).
3. $m_i = 1, s_i = 1$ (nằm trong cả $m$ và $s$).

Vì có $n$ vị trí bit độc lập, tổng số cặp $(m, s)$ hợp lệ chính xác bằng $3^n$.

Với $n = 15$, $3^{15} \approx 1.43 \times 10^7$ chạy trong vài chục mili-giây, trong khi $4^{15} \approx 10^9$ sẽ bị quá thời gian (TLE)!

---

## Ứng dụng: Quy hoạch động phân hoạch tập hợp

Bài toán mẫu: Cho tập $n$ phần tử ($n \le 16$), mỗi tập con $S$ có một chi phí $\text{cost}[S]$. Hãy chia tập $n$ phần tử thành các nhóm rời nhau sao cho tổng chi phí nhỏ nhất.

Công thức truy hồi:
$$dp[m] = \min_{\substack{s \subseteq m \\ s \ne \emptyset}} \big( dp[m \oplus s] + \text{cost}[s] \big)$$

### Cài đặt C++

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;

long long min_partition_cost(int n, const vector<long long>& cost) {
    int total = 1 << n;
    vector<long long> dp(total, INF);
    dp[0] = 0;

    for (int m = 1; m < total; ++m) {
        // Có thể thêm tối ưu: cố định bit thấp nhất của m luôn thuộc s để giảm 2 lần
        for (int s = m; s > 0; s = (s - 1) & m) {
            dp[m] = min(dp[m], dp[m ^ s] + cost[s]);
        }
    }
    return dp[total - 1];
}
```

### Phiên bản Python

```python
def iterate_submasks(mask: int):
    """Sinh mọi tập con của mask theo thứ tự giảm dần (gồm cả 0)."""
    s = mask
    while True:
        yield s
        if s == 0:
            break
        s = (s - 1) & mask

def min_partition_cost(n: int, cost: list[int]) -> int:
    INF = 10**18
    total = 1 << n
    dp = [INF] * total
    dp[0] = 0

    for m in range(1, total):
        s = m
        while s > 0:
            cand = dp[m ^ s] + cost[s]
            if cand < dp[m]:
                dp[m] = cand
            s = (s - 1) & m
    return dp[total - 1]
```

---

## Mẹo tối ưu tránh đếm trùng cặp bổ sung

Nếu hàm chuyển trạng thái đối xứng giữa $s$ và $m \oplus s$ (tức xét $s$ giống hệt xét $m \oplus s$), bạn có thể chỉ duyệt các tập con $s$ chứa bit thấp nhất của $m$ (hoặc dừng khi $s < (m \oplus s)$) để giảm thời gian chạy xuống một nửa!

---

## Bài tập luyện tập

- [AtCoder - Educational DP Contest U: Grouping](https://atcoder.jp/contests/dp/tasks/dp_u)
- [Codeforces - C. Close Group](https://codeforces.com/problemset/problem/1430/G)
- [Codeforces - E. Compatible Numbers (SOS DP liên quan)](https://codeforces.com/problemset/problem/165/E)
- [CSES - Elevator Rides](https://cses.fi/problemset/task/1653)

---

## Tài liệu tham khảo

- [CP-Algorithms — Submask Enumeration](https://cp-algorithms.com/algebra/all-submasks.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
