# Hệ Số Nhị Thức $\binom{n}{k}$ & Định Lý Lucas

**Hệ số nhị thức** $\binom{n}{k}$ (đọc là *"C chập $k$ của $n$"*) là số cách chọn $k$ phần tử không kể thứ tự từ một tập gồm $n$ phần tử phân biệt:
$$\binom{n}{k} = \frac{n!}{k!\,(n - k)!} \qquad (0 \le k \le n)$$

Bài viết này tổng hợp đầy đủ các đẳng thức tổ hợp cốt lõi và **4 phương pháp tính $\binom{n}{k}$** tương ứng với từng giới hạn bài toán trong lập trình thi đấu.

---

## Các đẳng thức quan trọng cần nhớ

1. **Đối xứng**: $\binom{n}{k} = \binom{n}{n - k}$
2. **Công thức Pascal**: $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$
3. **Tổng hàng**: $\sum_{k=0}^{n} \binom{n}{k} = 2^n$
4. **Định lý gậy khúc côn cầu (Hockey-Stick Identity)**:
   $$\sum_{i = k}^{n} \binom{i}{k} = \binom{n + 1}{k + 1}$$
5. **Đẳng thức Vandermonde**:
   $$\sum_{k = 0}^{r} \binom{m}{k}\binom{n}{r - k} = \binom{m + n}{r}$$
6. **Tổng bình phương**: $\sum_{k=0}^{n} \binom{n}{k}^2 = \binom{2n}{n}$

---

## 4 Phương pháp tính $\binom{n}{k}$ theo từng giới hạn

### 1. Tam giác Pascal — $O(n^2)$ tiền xử lý, $O(1)$ truy vấn
- Dùng khi $n \le 5000$, đặc biệt hữu ích khi **modulo $M$ KHÔNG phải số nguyên tố** (không cần nghịch đảo modulo!).

### 2. Tiền xử lý giai thừa & nghịch đảo modulo $p$ ($p$ nguyên tố lớn, $n < p$) — $O(n)$ tiền xử lý, $O(1)$ truy vấn
Đây là cách **phổ biến nhất** trong thi đấu ($p = 10^9 + 7$ hoặc $998244353$, $n \le 10^6$):
1. Tính `fact[i] = i! mod p` cho $i = 0 \dots N$.
2. Tính **đúng 1 lần** nghịch đảo của $N!$: `inv_fact[N] = modpow(fact[N], p - 2)`.
3. Lùi ngược trong $O(N)$: `inv_fact[i - 1] = inv_fact[i] * i % p`!
4. Truy vấn $O(1)$: $\binom{n}{k} \equiv \text{fact}[n] \cdot \text{inv\_fact}[k] \cdot \text{inv\_fact}[n - k] \pmod{p}$.

### 3. Định lý Lucas (Khi $n, k$ rất lớn $\le 10^{18}$ nhưng modulo nguyên tố $p$ nhỏ, $p \le 10^6$)
> **Định lý Lucas**: Viết $n$ và $k$ trong **hệ cơ số $p$**:
> $$n = (n_m \dots n_1 n_0)_p, \qquad k = (k_m \dots k_1 k_0)_p$$
> Khi đó:
> $$\binom{n}{k} \equiv \prod_{i=0}^{m} \binom{n_i}{k_i} \pmod{p}$$
> (quy ước $\binom{a}{b} = 0$ nếu $b > a$).

Độ phức tạp truy vấn: **$O(\log_p n)$** sau khi tiền xử lý giai thừa đến $p - 1$ trong $O(p)$!

### 4. Modulo hợp số bất kỳ $M$ (Định lý số dư Trung Hoa + Lucas mở rộng / Granville)
Phân tích $M = \prod p_i^{e_i}$, tính $\binom{n}{k} \bmod p_i^{e_i}$ (tách riêng số mũ của $p_i$ bằng công thức Legendre rồi tính phần giai thừa bỏ $p_i$), sau đó ghép kết quả bằng **Định lý Số Dư Trung Quốc (CRT)**.

---

## Cài đặt

### Phiên bản C++ (Giai thừa $O(N) / O(1)$ + Định lý Lucas)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Comb {
    long long mod;
    vector<long long> fact, inv_fact;

    Comb(int max_n, long long mod = 1000000007) : mod(mod), fact(max_n + 1), inv_fact(max_n + 1) {
        fact[0] = 1;
        for (int i = 1; i <= max_n; i++) {
            fact[i] = fact[i - 1] * i % mod;
        }
        inv_fact[max_n] = modpow(fact[max_n], mod - 2);
        for (int i = max_n; i >= 1; i--) {
            inv_fact[i - 1] = inv_fact[i] * i % mod;
        }
    }

    long long modpow(long long a, long long e) const {
        long long r = 1;
        a %= mod;
        while (e > 0) {
            if (e & 1) r = r * a % mod;
            a = a * a % mod;
            e >>= 1;
        }
        return r;
    }

    // C(n, k) mod p với n <= max_n < p trong O(1)
    long long nCr(int n, int k) const {
        if (k < 0 || k > n) return 0;
        return fact[n] * inv_fact[k] % mod * inv_fact[n - k] % mod;
    }

    // Định lý Lucas cho n, k <= 10^18 và p = mod <= max_n + 1 trong O(log_p n)
    long long nCr_lucas(long long n, long long k) const {
        if (k < 0 || k > n) return 0;
        long long res = 1;
        while (n > 0 || k > 0) {
            int ni = (int)(n % mod);
            int ki = (int)(k % mod);
            if (ki > ni) return 0;
            res = res * nCr(ni, ki) % mod;
            n /= mod;
            k /= mod;
        }
        return res;
    }
};
```

### Phiên bản Python

```python
class Comb:
    def __init__(self, max_n: int, mod: int = 10**9 + 7):
        self.mod = mod
        self.fact = [1] * (max_n + 1)
        for i in range(1, max_n + 1):
            self.fact[i] = self.fact[i - 1] * i % mod
        self.inv_fact = [1] * (max_n + 1)
        self.inv_fact[max_n] = pow(self.fact[max_n], mod - 2, mod)
        for i in range(max_n, 0, -1):
            self.inv_fact[i - 1] = self.inv_fact[i] * i % mod

    def nCr(self, n: int, k: int) -> int:
        if k < 0 or k > n:
            return 0
        return self.fact[n] * self.inv_fact[k] % self.mod * self.inv_fact[n - k] % self.mod

    def nCr_lucas(self, n: int, k: int) -> int:
        if k < 0 or k > n:
            return 0
        p = self.mod
        res = 1
        while n > 0 or k > 0:
            ni, ki = n % p, k % p
            if ki > ni:
                return 0
            res = res * self.nCr(ni, ki) % p
            n //= p
            k //= p
        return res
```

---

## Bài tập luyện tập

- [CSES - Binomial Coefficients](https://cses.fi/problemset/task/1079)
- [Codeforces - C. Gerald and Giant Chess](https://codeforces.com/problemset/problem/559/C)
- [Codeforces - C. Beautiful Numbers](https://codeforces.com/problemset/problem/300/C)
- [SPOJ - ADABEHIVE / LUCAS](https://www.spoj.com/problems/MAIN111/)
- [Library Checker - Binomial Coefficient (Prime Mod)](https://judge.yosupo.jp/problem/binomial_coefficient_prime_mod)

---

## Tài liệu tham khảo

- [CP-Algorithms — Binomial Coefficients](https://cp-algorithms.com/combinatorics/binomial-coefficients.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
