# Biến Đổi Fourier Nhanh (Fast Fourier Transform — FFT & NTT)

**Biến đổi Fourier Nhanh (FFT)** là thuật toán kinh điển cho phép **nhân hai đa thức bậc $n$** (hay tính phép tích chập — *convolution* — của hai mảng độ dài $n$) chỉ trong thời gian **$O(n \log n)$**, thay vì $O(n^2)$ của phép nhân trực tiếp.

Cho hai đa thức:
$$A(x) = \sum_{i=0}^{n-1} a_i x^i, \qquad B(x) = \sum_{j=0}^{m-1} b_j x^j$$

Tích $C(x) = A(x) \cdot B(x) = \sum_{k=0}^{n+m-2} c_k x^k$ có các hệ số:
$$c_k = \sum_{i + j = k} a_i b_j$$

---

## Ý tưởng cốt lõi: Chuyển sang biểu diễn điểm-giá trị

Một đa thức bậc $< N$ được xác định duy nhất bởi giá trị của nó tại $N$ điểm phân biệt $x_0, x_1, \dots, x_{N-1}$.
- Ở dạng **hệ số**: nhân hai đa thức tốn $O(N^2)$.
- Ở dạng **giá trị tại điểm**: chỉ cần nhân từng cặp $C(x_k) = A(x_k) \cdot B(x_k)$ trong **$O(N)$**!

Quy trình nhân nhanh gồm 3 bước:
1. **Biến đổi thuận (DFT / FFT)**: Tính giá trị của $A(x)$ và $B(x)$ tại $N$ điểm đặc biệt ($N$ là lũy thừa của $2$ và $N \ge n + m - 1$) trong $O(N \log N)$.
2. **Nhân từng điểm**: $C(x_k) = A(x_k) \cdot B(x_k)$ cho mọi $0 \le k < N$ trong $O(N)$.
3. **Biến đổi ngược (IDFT / IFFT)**: Nội suy ngược lại hệ số của $C(x)$ từ $N$ giá trị $C(x_k)$ trong $O(N \log N)$.

---

## Biến đổi Fourier Rời rạc (DFT) & Căn đơn vị bậc $n$

Để tính giá trị tại $n$ điểm (với $n = 2^k$) trong $O(n \log n)$, ta chọn $n$ điểm là **các căn phức bậc $n$ của đơn vị**:
$$w_n^k = e^{\frac{2\pi i}{n} k} = \cos\!\left(\frac{2\pi k}{n}\right) + i \sin\!\left(\frac{2\pi k}{n}\right), \qquad k = 0, 1, \dots, n-1$$

### Thuật toán Cooley–Tukey (Chia để trị)

Tách đa thức $A(x)$ bậc $n-1$ thành hai đa thức bậc $n/2 - 1$ gồm các hệ số chẵn và lẻ:
$$A(x) = A_0(x^2) + x \cdot A_1(x^2)$$
trong đó:
- $A_0(x) = a_0 + a_2 x + a_4 x^2 + \dots + a_{n-2} x^{n/2 - 1}$
- $A_1(x) = a_1 + a_3 x + a_5 x^2 + \dots + a_{n-1} x^{n/2 - 1}$

Nhờ tính đối xứng $w_n^{k + n/2} = -w_n^k$ và $(w_n^k)^2 = w_{n/2}^k$, với mỗi $k = 0, 1, \dots, \frac{n}{2} - 1$:
$$\begin{aligned}
A(w_n^k) &= A_0(w_{n/2}^k) + w_n^k \cdot A_1(w_{n/2}^k) \\
A(w_n^{k + n/2}) &= A_0(w_{n/2}^k) - w_n^k \cdot A_1(w_{n/2}^k)
\end{aligned}$$

Do đó bài toán cỡ $n$ quy về **2 bài toán con cỡ $n/2$** cộng thêm $O(n)$ phép toán bướm (*butterfly*). Theo định lý Thợ (Master Theorem):
$$T(n) = 2 T(n/2) + O(n) \implies T(n) = O(n \log n)$$

### Biến đổi ngược (Inverse DFT)
Thật kỳ diệu, công thức biến đổi ngược **giống hệt** biến đổi thuận, chỉ thay $w_n$ bằng $w_n^{-1}$ (đảo dấu góc quay) rồi chia mọi phần tử cuối cùng cho $n$:
$$a_k = \frac{1}{n} \sum_{j=0}^{n-1} y_j \cdot w_n^{-jk}$$

---

## Tối ưu lặp tại chỗ bằng Hoán vị đảo bit (Bit-Reversal)

Cài đặt đệ quy cấp phát nhiều mảng phụ khá chậm. Nếu quan sát thứ tự các phần tử ở tầng lá đệ quy, phần tử ở chỉ số $i$ nằm đúng tại vị trí $\text{rev}(i)$ (đảo ngược $\log_2 n$ bit nhị phân của $i$).

Ta hoán đổi trước `a[i]` với `a[rev(i)]` trong $O(n)$, sau đó chạy vòng lặp từ dưới lên với kích thước khối `len = 2, 4, 8, ..., n` hoàn toàn **tại chỗ** (*in-place*) — tốc độ nhanh hơn bản đệ quy từ 3 đến 5 lần!

---

## Cài đặt FFT lặp (Số phức)

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

using cd = complex<double>;
const double PI = acos(-1.0);

void fft(vector<cd>& a, bool invert) {
    int n = (int)a.size();

    // Hoán vị đảo bit (bit-reversal permutation)
    for (int i = 1, j = 0; i < n; i++) {
        int bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) swap(a[i], a[j]);
    }

    // Gộp từ dưới lên (Cooley-Tukey iterative)
    for (int len = 2; len <= n; len <<= 1) {
        double ang = 2 * PI / len * (invert ? -1 : 1);
        cd wlen(cos(ang), sin(ang));
        for (int i = 0; i < n; i += len) {
            cd w(1);
            for (int j = 0; j < len / 2; j++) {
                cd u = a[i + j];
                cd v = a[i + j + len / 2] * w;
                a[i + j] = u + v;
                a[i + j + len / 2] = u - v;
                w *= wlen;
            }
        }
    }

    if (invert) {
        for (cd& x : a) x /= n;
    }
}

vector<long long> multiply(const vector<int>& a, const vector<int>& b) {
    vector<cd> fa(a.begin(), a.end()), fb(b.begin(), b.end());
    int n = 1;
    while (n < (int)(a.size() + b.size())) n <<= 1;
    fa.resize(n);
    fb.resize(n);

    fft(fa, false);
    fft(fb, false);
    for (int i = 0; i < n; i++) fa[i] *= fb[i];
    fft(fa, true);

    vector<long long> result(n);
    for (int i = 0; i < n; i++) {
        result[i] = llround(fa[i].real());
    }
    return result;
}
```

### Phiên bản Python

```python
import cmath
import math

def fft(a: list[complex], invert: bool = False) -> None:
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
        ang = 2 * math.pi / length * (-1 if invert else 1)
        wlen = complex(math.cos(ang), math.sin(ang))
        half = length >> 1
        for i in range(0, n, length):
            w = 1 + 0j
            for k in range(half):
                u = a[i + k]
                v = a[i + k + half] * w
                a[i + k] = u + v
                a[i + k + half] = u - v
                w *= wlen
        length <<= 1

    if invert:
        for i in range(n):
            a[i] /= n

def multiply_poly(a: list[int], b: list[int]) -> list[int]:
    n = 1
    while n < len(a) + len(b):
        n <<= 1
    fa = [complex(x) for x in a] + [0j] * (n - len(a))
    fb = [complex(x) for x in b] + [0j] * (n - len(b))

    fft(fa, False)
    fft(fb, False)
    for i in range(n):
        fa[i] *= fb[i]
    fft(fa, True)

    return [round(x.real) for x in fa[:len(a) + len(b) - 1]]
```

---

## Biến Đổi Số Học (Number Theoretic Transform — NTT)

FFT số thực có nhược điểm là **sai số dấu phẩy động** khi hệ số lớn. Khi bài toán yêu cầu kết quả theo một số nguyên tố dạng $p = c \cdot 2^k + 1$ (nổi tiếng nhất là **$p = 998244353 = 119 \cdot 2^{23} + 1$**, với căn nguyên thủy $g = 3$), ta thay căn phức $w_n$ bằng **căn đơn vị modulo $p$**:
$$\omega_n \equiv g^{(p - 1) / n} \pmod{p}$$

**NTT** chạy hoàn toàn trên **số nguyên chính xác 100%**, không bao giờ bị sai số dấu phẩy động!

### Cài đặt NTT với $\text{MOD} = 998244353$ (C++)

```cpp
constexpr int MOD = 998244353;
constexpr int ROOT = 3; // Căn nguyên thủy của 998244353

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
```

---

## Các ứng dụng kinh điển của FFT / NTT

1. **Nhân hai số nguyên cực lớn** (hàng trăm nghìn chữ số) trong $O(n \log n)$ bằng cách coi mỗi số là đa thức tại $x = 10$ (hoặc $10^4$) rồi dồn nhớ.
2. **Đếm mọi tổng cặp $a_i + b_j$**: đặt $P(x) = \sum x^{a_i}$ và $Q(x) = \sum x^{b_j}$, hệ số của $x^s$ trong $P(x) \cdot Q(x)$ chính là số cặp có tổng bằng $s$.
3. **So khớp chuỗi có ký tự đại diện (`*` / wildcard)** trong $O(n \log n)$.
4. **Tính tích vô hướng mọi phép dịch vòng** của hai mảng (đảo ngược mảng $B$ rồi tính tích chập $A * B^R$).

---

## Bài tập luyện tập

- [SPOJ - POLYMUL (Polynomial Multiplication)](https://www.spoj.com/problems/POLYMUL/)
- [SPOJ - MAXMATCH (Maximum Self-Matching)](https://www.spoj.com/problems/MAXMATCH/)
- [CSES - Apples and Bananas](https://cses.fi/problemset/task/2111)
- [Codeforces - E. Thief in a Shop](https://codeforces.com/problemset/problem/632/E)
- [Codeforces - G. Fuzzy Search](https://codeforces.com/problemset/problem/528/D)
- [Library Checker - Convolution (mod 998244353)](https://judge.yosupo.jp/problem/convolution_mod)

---

## Tài liệu tham khảo

- [CP-Algorithms — Fast Fourier transform](https://cp-algorithms.com/algebra/fft.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
