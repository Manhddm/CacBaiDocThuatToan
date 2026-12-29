# Các Phép Toán Trên Đa Thức & Chuỗi Lũy Thừa

Khi đã có công cụ nhân nhanh hai đa thức trong $O(n \log n)$ bằng **FFT / NTT**, ta có thể xây dựng cả một bộ đại số mạnh mẽ trên **đa thức** và **chuỗi lũy thừa hình thức** (*Formal Power Series — FPS*) như: nghịch đảo đa thức, chia lấy thương và dư, khai căn, lấy $\ln$, $\exp$, lũy thừa đa thức $A(x)^k$, và tính giá trị đa điểm (*multipoint evaluation*) — tất cả đều trong **$O(n \log n)$** hoặc **$O(n \log^2 n)$**!

Xuyên suốt bài này, ta làm việc trên vành chuỗi lũy thừa $\mathbb{F}_p[[x]]$ (thường $p = 998244353$ để dùng NTT) và tính toán theo modulo $x^n$ (chỉ giữ lại $n$ hệ số đầu $x^0, x^1, \dots, x^{n-1}$).

---

## 1. Nghịch đảo đa thức $A(x)^{-1} \bmod x^n$

Cho đa thức $A(x)$ với hệ số tự do $a_0 \ne 0$. Ta cần tìm $B(x)$ bậc $< n$ sao cho:
$$A(x) B(x) \equiv 1 \pmod{x^n}$$

### Phương pháp Newton (nhân đôi độ chính xác)

Giả sử ta đã tìm được $B_k(x)$ thỏa mãn:
$$A(x) B_k(x) \equiv 1 \pmod{x^k}$$

Suy ra $1 - A(x) B_k(x) \equiv 0 \pmod{x^k}$. Bình phương hai vế, bậc chính xác lập tức **tăng gấp đôi** lên $2k$:
$$\big(1 - A(x) B_k(x)\big)^2 \equiv 0 \pmod{x^{2k}}$$
$$1 - 2 A(x) B_k(x) + A(x)^2 B_k(x)^2 \equiv 0 \pmod{x^{2k}}$$

Nhân hai vế với $A(x)^{-1}$:
$$B_{2k}(x) \equiv B_k(x) \big(2 - A(x) B_k(x)\big) \pmod{x^{2k}}$$

- Trường hợp cơ sở ($k = 1$): $B_1(x) = a_0^{-1} \bmod p$.
- Ở mỗi bước nhân đôi $k \to 2k$, ta tốn một phép nhân đa thức cỡ $2k$:
$$T(n) = T(n/2) + O(n \log n) = O(n \log n)$$

---

## 2. Chia đa thức có dư trong $O(n \log n)$

Cho hai đa thức $A(x)$ bậc $n$ và $B(x)$ bậc $m$ ($n \ge m$). Ta muốn tìm thương $Q(x)$ bậc $n - m$ và số dư $R(x)$ bậc $< m$ sao cho:
$$A(x) = B(x) Q(x) + R(x)$$

### Thủ thuật đảo ngược hệ số ($A^R$)

Với đa thức $P(x)$ bậc $d$, định nghĩa đa thức đảo hệ số $P^R(x) = x^d P(1/x)$. Thay $x \leftarrow 1/x$ vào đẳng thức trên rồi nhân hai vế với $x^n$:
$$A^R(x) = B^R(x) Q^R(x) + x^{n - m + 1} R^R(x)$$

Lấy modulo $x^{n - m + 1}$, toàn bộ phần dư biến mất hoàn toàn!
$$Q^R(x) \equiv A^R(x) \cdot \big(B^R(x)\big)^{-1} \pmod{x^{n - m + 1}}$$

Từ đó:
1. Tính $(B^R)^{-1} \bmod x^{n-m+1}$ bằng phương pháp Newton trong $O(n \log n)$.
2. Nhân với $A^R$ để thu được $Q^R$, đảo ngược lại hệ số để có thương $Q(x)$.
3. Tính số dư $R(x) = A(x) - B(x) Q(x)$ trong $O(n \log n)$.

---

## 3. Đạo hàm, Tích phân, Logarit ($\ln$) và Mũ ($\exp$)

### Đạo hàm & Tích phân hình thức ($O(n)$)
$$A'(x) = \sum_{i=1}^{n-1} i \cdot a_i x^{i-1}, \qquad \int A(x)\,dx = \sum_{i=0}^{n-2} \frac{a_i}{i + 1} x^{i+1}$$

### Logarit đa thức $\ln A(x) \bmod x^n$ (với $a_0 = 1$)
Lấy đạo hàm rồi tích phân hai vế:
$$\ln A(x) \equiv \int \frac{A'(x)}{A(x)}\,dx \pmod{x^n}$$

Ta chỉ cần 1 phép nghịch đảo $A(x)^{-1} \bmod x^n$, nhân với $A'(x)$ rồi lấy tích phân — tổng thời gian **$O(n \log n)$**!

### Hàm mũ đa thức $\exp A(x) \bmod x^n$ (với $a_0 = 0$)
Ta cần tìm $B(x) = e^{A(x)}$ sao cho $\ln B(x) - A(x) \equiv 0 \pmod{x^n}$. Áp dụng phương pháp Newton cho phương trình $F(B) = \ln B - A = 0$ (có $F'(B) = 1/B$):
$$B_{2k}(x) \equiv B_k(x) \big(1 - \ln B_k(x) + A(x)\big) \pmod{x^{2k}}$$
với $B_1(x) = 1$. Độ phức tạp tổng: **$O(n \log n)$**.

### Lũy thừa đa thức $A(x)^k \bmod x^n$
Nếu $a_0 = 1$:
$$A(x)^k \equiv \exp\!\big(k \cdot \ln A(x)\big) \pmod{x^n}$$
chạy trong **$O(n \log n)$** bất kể $k$ lớn đến đâu (thậm chí $k = 10^{18}$)! Nếu $a_0 \ne 1$ hoặc $a_0 = 0$, ta rút thừa số $c x^d$ đầu tiên khác $0$ ra ngoài trước khi áp dụng công thức.

---

## 4. Cài đặt Polynomial (NTT + `inv`, `divmod`, `ln`, `exp`)

### Phiên bản C++ (mod $998244353$)

```cpp
#include <bits/stdc++.h>
using namespace std;

constexpr int MOD = 998244353;
constexpr int ROOT = 3;

long long modpow(long long a, long long e) {
    long long r = 1;
    while (e > 0) {
        if (e & 1) r = r * a % MOD;
        a = a * a % MOD;
        e >>= 1;
    }
    return r;
}

void ntt(vector<int>& a, bool invert) {
    int n = (int)a.size();
    for (int i = 1, j = 0; i < n; i++) {
        int bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) swap(a[i], a[j]);
    }
    for (int len = 2; len <= n; len <<= 1) {
        long long wlen = modpow(ROOT, (MOD - 1) / len);
        if (invert) wlen = modpow(wlen, MOD - 2);
        for (int i = 0; i < n; i += len) {
            long long w = 1;
            for (int j = 0; j < len / 2; j++) {
                int u = a[i + j];
                int v = (int)(a[i + j + len / 2] * w % MOD);
                a[i + j] = (u + v < MOD) ? (u + v) : (u + v - MOD);
                a[i + j + len / 2] = (u - v >= 0) ? (u - v) : (u - v + MOD);
                w = w * wlen % MOD;
            }
        }
    }
    if (invert) {
        long long inv_n = modpow(n, MOD - 2);
        for (int& x : a) x = (int)(x * inv_n % MOD);
    }
}

using Poly = vector<int>;

Poly mul(Poly a, Poly b) {
    if (a.empty() || b.empty()) return {};
    int sz = (int)a.size() + (int)b.size() - 1;
    int n = 1;
    while (n < sz) n <<= 1;
    a.resize(n);
    b.resize(n);
    ntt(a, false);
    ntt(b, false);
    for (int i = 0; i < n; i++) a[i] = (int)(1LL * a[i] * b[i] % MOD);
    ntt(a, true);
    a.resize(sz);
    return a;
}

Poly mod_xk(Poly a, int k) {
    if ((int)a.size() > k) a.resize(k);
    return a;
}

Poly deriv(const Poly& a) {
    if (a.size() <= 1) return {};
    Poly r(a.size() - 1);
    for (size_t i = 1; i < a.size(); i++) r[i - 1] = (int)(1LL * a[i] * i % MOD);
    return r;
}

Poly integr(const Poly& a) {
    Poly r(a.size() + 1, 0);
    for (size_t i = 0; i < a.size(); i++) {
        r[i + 1] = (int)(1LL * a[i] * modpow(i + 1, MOD - 2) % MOD);
    }
    return r;
}

// Nghịch đảo A(x)^{-1} mod x^n
Poly poly_inv(const Poly& a, int n) {
    Poly b = {(int)modpow(a[0], MOD - 2)};
    for (int k = 1; k < n; k <<= 1) {
        int lim = min(2 * k, n);
        Poly a_cut = mod_xk(a, lim);
        Poly prod = mod_xk(mul(a_cut, b), lim);
        for (int& x : prod) x = (MOD - x) % MOD;
        prod[0] = (prod[0] + 2) % MOD;
        b = mod_xk(mul(b, prod), lim);
    }
    b.resize(n, 0);
    return b;
}

// Logarit ln(A(x)) mod x^n (yêu cầu a[0] == 1)
Poly poly_ln(const Poly& a, int n) {
    Poly d = deriv(mod_xk(a, n));
    Poly inv = poly_inv(a, n);
    Poly q = mod_xk(mul(d, inv), n - 1);
    Poly res = integr(q);
    res.resize(n, 0);
    return res;
}

// Mũ exp(A(x)) mod x^n (yêu cầu a[0] == 0)
Poly poly_exp(const Poly& a, int n) {
    Poly b = {1};
    for (int k = 1; k < n; k <<= 1) {
        int lim = min(2 * k, n);
        Poly lnb = poly_ln(b, lim);
        Poly diff(lim, 0);
        for (int i = 0; i < lim; i++) {
            int ai = (i < (int)a.size()) ? a[i] : 0;
            diff[i] = (ai - lnb[i] + MOD) % MOD;
        }
        diff[0] = (diff[0] + 1) % MOD;
        b = mod_xk(mul(b, diff), lim);
    }
    b.resize(n, 0);
    return b;
}
```

### Phiên bản Python (Nghịch đảo & Chia đa thức mod $998244353$)

```python
MOD = 998244353
ROOT = 3

def ntt(a: list[int], invert: bool = False) -> None:
    n = len(a)
    j = 0
    for i in range(1, n):
        bit = n >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            a[i], a[j] = a[j], a[i]
    length = 2
    while length <= n:
        wlen = pow(ROOT, (MOD - 1) // length, MOD)
        if invert:
            wlen = pow(wlen, MOD - 2, MOD)
        half = length >> 1
        for i in range(0, n, length):
            w = 1
            for k in range(half):
                u = a[i + k]
                v = a[i + k + half] * w % MOD
                a[i + k] = (u + v) % MOD
                a[i + k + half] = (u - v) % MOD
                w = w * wlen % MOD
        length <<= 1
    if invert:
        inv_n = pow(n, MOD - 2, MOD)
        for i in range(n):
            a[i] = a[i] * inv_n % MOD

def poly_mul(a: list[int], b: list[int]) -> list[int]:
    if not a or not b:
        return []
    sz = len(a) + len(b) - 1
    n = 1
    while n < sz:
        n <<= 1
    fa = a + [0] * (n - len(a))
    fb = b + [0] * (n - len(b))
    ntt(fa, False)
    ntt(fb, False)
    for i in range(n):
        fa[i] = fa[i] * fb[i] % MOD
    ntt(fa, True)
    return fa[:sz]

def poly_inv(a: list[int], n: int) -> list[int]:
    b = [pow(a[0], MOD - 2, MOD)]
    k = 1
    while k < n:
        lim = min(2 * k, n)
        prod = poly_mul(a[:lim], b)[:lim]
        prod = [(-x) % MOD for x in prod]
        prod[0] = (prod[0] + 2) % MOD
        b = poly_mul(b, prod)[:lim]
        k <<= 1
    return b + [0] * (n - len(b))
```

---

## Bảng tổng hợp độ phức tạp

| Phép toán trên đa thức bậc $n$ | Độ phức tạp |
|---|---|
| Cộng / Trừ / Đạo hàm / Tích phân | $O(n)$ |
| Nhân đa thức (FFT / NTT) | $O(n \log n)$ |
| Nghịch đảo $A^{-1} \bmod x^n$ | $O(n \log n)$ |
| Chia có dư $A / B$ | $O(n \log n)$ |
| $\ln A$, $\exp A$, $A^k$, $\sqrt{A} \bmod x^n$ | $O(n \log n)$ |
| Tính giá trị tại $n$ điểm (Multipoint Evaluation) | $O(n \log^2 n)$ |
| Nội suy đa thức đi qua $n$ điểm | $O(n \log^2 n)$ |

---

## Bài tập luyện tập

- [Library Checker - Inv of Formal Power Series](https://judge.yosupo.jp/problem/inv_of_formal_power_series)
- [Library Checker - Log of Formal Power Series](https://judge.yosupo.jp/problem/log_of_formal_power_series)
- [Library Checker - Exp of Formal Power Series](https://judge.yosupo.jp/problem/exp_of_formal_power_series)
- [Library Checker - Multipoint Evaluation](https://judge.yosupo.jp/problem/multipoint_evaluation)
- [Codeforces - E. The Child and Binary Tree](https://codeforces.com/problemset/problem/438/E)

---

## Tài liệu tham khảo

- [CP-Algorithms — Operations on polynomials and series](https://cp-algorithms.com/algebra/polynomial.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
