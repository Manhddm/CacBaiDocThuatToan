# Số Mũ Của Ước Số Trong $n!$ (Công Thức Legendre)

Cho hai số nguyên dương $n$ và $k$. Hãy tìm **số mũ lớn nhất $x$** sao cho $k^x$ chia hết $n!$ (tức $k^x \mid n!$, còn gọi là định giá $p$-adic $\nu_p(n!)$ khi $k = p$ là số nguyên tố).

---

## 1. Trường hợp $k = p$ là số nguyên tố (Công thức Legendre)

Xét tích $n! = 1 \cdot 2 \cdot 3 \cdots n$:
- Cứ mỗi bội số của $p$ (có $\lfloor n / p \rfloor$ số) đóng góp ít nhất $1$ thừa số $p$.
- Cứ mỗi bội số của $p^2$ (có $\lfloor n / p^2 \rfloor$ số) đóng góp thêm $1$ thừa số $p$ nữa.
- Cứ mỗi bội số của $p^3$ (có $\lfloor n / p^3 \rfloor$ số) đóng góp thêm $1$ thừa số $p$ nữa, v.v.

Do đó ta có **Công thức Legendre** nổi tiếng:
$$\nu_p(n!) = \sum_{i = 1}^{\infty} \left\lfloor \frac{n}{p^i} \right\rfloor = \left\lfloor \frac{n}{p} \right\rfloor + \left\lfloor \frac{n}{p^2} \right\rfloor + \left\lfloor \frac{n}{p^3} \right\rfloor + \dots$$

### Dạng tương đương cực đẹp qua tổng chữ số hệ cơ số $p$
Gọi $s_p(n)$ là **tổng các chữ số của $n$ khi viết trong hệ cơ số $p$**. Ta luôn có đẳng thức:
$$\nu_p(n!) = \frac{n - s_p(n)}{p - 1}$$
Đặc biệt khi $p = 2$: $\nu_2(n!) = n - \text{popcount}(n)$!

---

## 2. Trường hợp tổng quát: $k$ là hợp số bất kỳ

Phân tích $k$ ra thừa số nguyên tố:
$$k = p_1^{a_1} \cdot p_2^{a_2} \cdots p_r^{a_r}$$

Để $k^x \mid n!$, với **mọi** thừa số nguyên tố $p_j$ ta phải có $x \cdot a_j \le \nu_{p_j}(n!)$, hay $x \le \left\lfloor \frac{\nu_{p_j}(n!)}{a_j} \right\rfloor$. Do đó:
$$x = \min_{1 \le j \le r} \left\lfloor \frac{\nu_{p_j}(n!)}{a_j} \right\rfloor$$

### Ví dụ kinh điển: Đếm số chữ số `0` tận cùng của $n!$ (trong hệ thập phân)
Số chữ số `0` tận cùng chính là số mũ lớn nhất của $10 = 2 \cdot 5$ trong $n!$. Vì $\nu_2(n!) \ge \nu_5(n!)$, đáp án chính là:
$$\nu_5(n!) = \left\lfloor \frac{n}{5} \right\rfloor + \left\lfloor \frac{n}{25} \right\rfloor + \left\lfloor \frac{n}{125} \right\rfloor + \dots$$

---

## Cài đặt

### Phiên bản C++ (Cả $p$ nguyên tố & $k$ hợp số bất kỳ)

```cpp
#include <bits/stdc++.h>
using namespace std;

// Công thức Legendre: số mũ của số nguyên tố p trong n! — O(log_p n)
long long fact_pow_prime(long long n, long long p) {
    long long res = 0;
    while (n > 0) {
        n /= p;
        res += n;
    }
    return res;
}

// Trường hợp tổng quát: số mũ lớn nhất x sao cho k^x | n! — O(sqrt(k))
long long fact_pow_composite(long long n, long long k) {
    long long ans = LLONG_MAX;
    for (long long p = 2; p * p <= k; p++) {
        if (k % p == 0) {
            int a = 0;
            while (k % p == 0) {
                k /= p;
                a++;
            }
            ans = min(ans, fact_pow_prime(n, p) / a);
        }
    }
    if (k > 1) {
        ans = min(ans, fact_pow_prime(n, k));
    }
    return ans;
}
```

### Phiên bản Python

```python
def fact_pow_prime(n: int, p: int) -> int:
    res = 0
    while n > 0:
        n //= p
        res += n
    return res

def fact_pow_composite(n: int, k: int) -> int:
    ans = float("inf")
    p = 2
    while p * p <= k:
        if k % p == 0:
            a = 0
            while k % p == 0:
                k //= p
                a += 1
            ans = min(ans, fact_pow_prime(n, p) // a)
        p += 1
    if k > 1:
        ans = min(ans, fact_pow_prime(n, k))
    return int(ans)
```

---

## Hệ quả: Định lý Kummer cho hệ số nhị thức $\binom{n}{k}$

> **Định lý Kummer**: Số mũ lớn nhất của số nguyên tố $p$ chia hết $\binom{n}{k}$ bằng **đúng số lần nhớ (carries)** khi thực hiện phép cộng $k + (n - k)$ trong hệ cơ số $p$!
$$\nu_p\!\left(\binom{n}{k}\right) = \nu_p(n!) - \nu_p(k!) - \nu_p((n-k)!) = \frac{s_p(k) + s_p(n-k) - s_p(n)}{p - 1}$$

---

## Độ phức tạp

- Với $p$ nguyên tố: **$O(\log_p n)$**.
- Với $k$ hợp số: **$O(\sqrt{k} + \log k \cdot \log n)$**.

---

## Bài tập luyện tập

- [CSES - Trailing Zeros](https://cses.fi/problemset/task/1618)
- [Codeforces - C. Trailing Loves (or L'oeufs?)](https://codeforces.com/problemset/problem/1114/C)
- [SPOJ - FCTRL (Factorial)](https://www.spoj.com/problems/FCTRL/)
- [UVA 10780 - Again Prime? No Time.](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1721)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding Power of Factorial Divisor](https://cp-algorithms.com/algebra/factorial-divisors.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
