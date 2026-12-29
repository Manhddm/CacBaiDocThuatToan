# Bài Toán Chia Kẹo Euler (Stars and Bars)

**Stars and Bars** (ở Việt Nam quen gọi là **Bài toán chia kẹo Euler**) là một định lý tổ hợp cơ bản giúp đếm số nghiệm nguyên không âm (hoặc nguyên dương) của phương trình tuyến tính:
$$x_1 + x_2 + \dots + x_k = n$$
tương đương với số cách chia $n$ chiếc kẹo **giống hệt nhau** vào $k$ chiếc hộp **phân biệt**.

---

## Hai công thức cơ bản

### 1. Nghiệm nguyên không âm ($x_i \ge 0$, hộp có thể rỗng)
Đặt $n$ ngôi sao (`*`, đại diện cho $n$ chiếc kẹo) và $k - 1$ thanh chắn (`|`, để ngăn thành $k$ hộp) trên một hàng ngang gồm $n + k - 1$ vị trí. Ví dụ với $n = 5, k = 3$:
$$\star\star \mid \star\star\star \mid \quad \longleftrightarrow \quad (x_1, x_2, x_3) = (2, 3, 0)$$

Mỗi cách chọn vị trí cho $k - 1$ thanh chắn trong tổng số $n + k - 1$ vị trí tương ứng duy nhất với một nghiệm không âm! Do đó số nghiệm là:
$$\binom{n + k - 1}{k - 1} = \binom{n + k - 1}{n}$$

### 2. Nghiệm nguyên dương ($x_i \ge 1$, mỗi hộp có ít nhất 1 kẹo)
Đặt $y_i = x_i - 1 \ge 0$, phương trình trở thành $y_1 + \dots + y_k = n - k$. Hoặc hình dung: giữa $n$ ngôi sao có $n - 1$ khe trống, ta chọn $k - 1$ khe để đặt thanh chắn:
$$\binom{n - 1}{k - 1} \qquad (n \ge k)$$

---

## Các biến thể thường gặp trong lập trình thi đấu

### 1. Cận dưới tùy ý: $x_i \ge a_i$
Đặt $y_i = x_i - a_i \ge 0$ và $S = n - \sum_{i=1}^{k} a_i$.
- Nếu $S < 0$: kết quả bằng $0$.
- Nếu $S \ge 0$: kết quả bằng $\binom{S + k - 1}{k - 1}$.

### 2. Bất đẳng thức tổng: $x_1 + x_2 + \dots + x_k \le n$ ($x_i \ge 0$)
Thêm một **ẩn bù** $x_{k+1} = n - \sum_{i=1}^{k} x_i \ge 0$ để chuyển thành đẳng thức $x_1 + \dots + x_k + x_{k+1} = n$ gồm $k + 1$ ẩn:
$$\binom{n + k}{k}$$

### 3. Có cả cận trên: $0 \le x_i \le b_i$ (Kết hợp Nguyên lý Bù trừ!)
Gọi $A_i$ là tập các nghiệm vi phạm điều kiện $i$ (tức $x_i \ge b_i + 1$). Với mỗi tập con $S \subseteq \{1, \dots, k\}$ các biến bị vi phạm:
$$\left|\bigcap_{i \in S} A_i\right| = \binom{n - \sum_{i \in S} (b_i + 1) + k - 1}{k - 1}$$
Áp dụng Nguyên lý Bù trừ trên $2^k$ tập con $S$ (khi $k \le 20$):
$$\text{Ans} = \sum_{S \subseteq \{1..k\}} (-1)^{|S|} \binom{n - \sum_{i \in S}(b_i + 1) + k - 1}{k - 1}$$

---

## Cài đặt

### Phiên bản C++ (Stars and Bars + Cận trên bằng Bù trừ)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

long long modpow(long long a, long long e) {
    long long r = 1;
    a %= MOD;
    while (e > 0) {
        if (e & 1) r = r * a % MOD;
        a = a * a % MOD;
        e >>= 1;
    }
    return r;
}

// Tính C(N, K) mod MOD khi K nhỏ (K <= 10^6), N có thể lên tới 10^18
long long nCr_large_n(long long N, int K) {
    if (K < 0 || N < K) return 0;
    long long num = 1, den = 1;
    for (int i = 0; i < K; i++) {
        num = num * ((N - i) % MOD) % MOD;
        den = den * (i + 1) % MOD;
    }
    return num * modpow(den, MOD - 2) % MOD;
}

// Đếm số nghiệm x_1 + ... + x_k = S với 0 <= x_i <= limit[i] (k <= 20, S <= 10^14)
long long count_bounded_solutions(long long S, const vector<long long>& limit) {
    int k = (int)limit.size();
    long long ans = 0;
    for (int mask = 0; mask < (1 << k); mask++) {
        long long rem = S;
        int bits = 0;
        for (int i = 0; i < k; i++) {
            if ((mask >> i) & 1) {
                rem -= (limit[i] + 1);
                bits++;
            }
        }
        if (rem < 0) continue;
        long long ways = nCr_large_n(rem + k - 1, k - 1);
        if (bits % 2 == 0) ans = (ans + ways) % MOD;
        else ans = (ans - ways + MOD) % MOD;
    }
    return ans;
}
```

### Phiên bản Python

```python
MOD = 10**9 + 7

def nCr_large_n(n: int, k: int, mod: int = MOD) -> int:
    if k < 0 or n < k:
        return 0
    num = 1
    den = 1
    for i in range(k):
        num = num * ((n - i) % mod) % mod
        den = den * (i + 1) % mod
    return num * pow(den, mod - 2, mod) % mod

def stars_and_bars(n: int, k: int, positive: bool = False, mod: int = MOD) -> int:
    if positive:
        return nCr_large_n(n - 1, k - 1, mod)
    return nCr_large_n(n + k - 1, k - 1, mod)
```

---

## Bài tập luyện tập

- [CSES - Distributing Apples](https://cses.fi/problemset/task/1716)
- [Codeforces - E. Devu and Flowers (Stars and Bars + PIE)](https://codeforces.com/problemset/problem/451/E)
- [Codeforces - C. Two Arrays](https://codeforces.com/problemset/problem/1288/C)
- [SPOJ - MARBLES](https://www.spoj.com/problems/MARBLES/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Stars and bars](https://cp-algorithms.com/combinatorics/stars_and_bars.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
