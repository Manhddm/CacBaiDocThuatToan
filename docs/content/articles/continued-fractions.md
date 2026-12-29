# Phân Số Liên Tục (Continued Fractions)

**Phân số liên tục** (*Continued Fraction*) là một cách biểu diễn số thực (hữu tỉ hoặc vô tỉ) dưới dạng các phân số lồng nhau:
$$x = a_0 + \cfrac{1}{a_1 + \cfrac{1}{a_2 + \cfrac{1}{a_3 + \ddots}}}$$

Ta viết gọn dãy các hệ số thương nguyên này là:
$$x = [a_0; a_1, a_2, a_3, \dots]$$
trong đó $a_0 \in \mathbb{Z}$ và $a_i \in \mathbb{Z}^+$ với mọi $i \ge 1$.

Phân số liên tục liên hệ mật thiết với **Thuật toán Euclid**, giúp tìm **xấp xỉ hữu tỉ tốt nhất** cho một số thực, giải **phương trình Pell** $x^2 - D y^2 = 1$, và tìm phân số mẫu số nhỏ nhất nằm trong một khoảng cho trước.

---

## Biểu diễn số hữu tỉ & liên hệ với Thuật toán Euclid

Mọi số hữu tỉ $r = \frac{p}{q}$ ($q > 0$) đều có biểu diễn phân số liên tục **hữu hạn**, và các hệ số $a_0, a_1, \dots, a_k$ chính là **các thương nguyên lần lượt xuất hiện trong thuật toán Euclid** khi tính $\gcd(p, q)$!

Ví dụ với $\frac{415}{93}$:
- $415 = 4 \cdot 93 + 43 \implies a_0 = 4$
- $93 = 2 \cdot 43 + 7 \implies a_1 = 2$
- $43 = 6 \cdot 7 + 1 \implies a_2 = 6$
- $7 = 7 \cdot 1 + 0 \implies a_3 = 7$

Do đó:
$$\frac{415}{93} = [4; 2, 6, 7] = 4 + \cfrac{1}{2 + \cfrac{1}{6 + \cfrac{1}{7}}}$$

> **Lưu ý tính duy nhất**: Mọi số hữu tỉ có đúng hai biểu diễn hữu hạn vì $a_k = (a_k - 1) + \frac{1}{1}$, tức $[a_0; \dots, a_k] = [a_0; \dots, a_k - 1, 1]$. Khi chuẩn hóa $a_k \ge 2$ (nếu $k \ge 1$), biểu diễn là duy nhất.

---

## Các giản phân (Convergents)

Cắt cụt phân số liên tục tại vị trí thứ $k$ cho ta phân số rút gọn gọi là **giản phân thứ $k$**:
$$\frac{p_k}{q_k} = [a_0; a_1, \dots, a_k]$$

### Công thức truy hồi cho $(p_k, q_k)$

Khởi tạo $p_{-2} = 0, p_{-1} = 1$ và $q_{-2} = 1, q_{-1} = 0$. Với mọi $k \ge 0$:
$$\begin{aligned}
p_k &= a_k p_{k-1} + p_{k-2} \\
q_k &= a_k q_{k-1} + q_{k-2}
\end{aligned}$$

### Dạng ma trận & Đẳng thức định thức

Viết công thức truy hồi dưới dạng nhân ma trận $2 \times 2$:
$$\begin{pmatrix} p_k & p_{k-1} \\ q_k & q_{k-1} \end{pmatrix} = \begin{pmatrix} a_0 & 1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} a_1 & 1 \\ 1 & 0 \end{pmatrix} \cdots \begin{pmatrix} a_k & 1 \\ 1 & 0 \end{pmatrix}$$

Lấy định thức hai vế, vì $\det\begin{pmatrix} a_i & 1 \\ 1 & 0 \end{pmatrix} = -1$, ta thu được đẳng thức cực kỳ quan trọng:
$$p_k q_{k-1} - p_{k-1} q_k = (-1)^{k-1}$$

Từ đẳng thức này lập tức suy ra:
1. $\gcd(p_k, q_k) = 1$ — mọi giản phân đều tự động **tối giản**!
2. Nếu $\frac{p}{q} = \frac{p_n}{q_n}$ thì $(x, y) = \big((-1)^{n-1} q_{n-1},\, (-1)^n p_{n-1}\big)$ là nghiệm của phương trình Bézout $px + qy = 1$.
3. Các giản phân chẵn tăng dần và tiến tới $x$ từ dưới lên; các giản phân lẻ giảm dần và tiến tới $x$ từ trên xuống:
$$\frac{p_0}{q_0} < \frac{p_2}{q_2} < \dots \le x \le \dots < \frac{p_3}{q_3} < \frac{p_1}{q_1}$$

---

## Tính chất xấp xỉ tốt nhất & Định lý Legendre

Với mọi $k$:
$$\left| x - \frac{p_k}{q_k} \right| < \frac{1}{q_k q_{k+1}} < \frac{1}{q_k^2}$$

Hơn nữa, theo **Định lý Legendre**: nếu một phân số tối giản $\frac{p}{q}$ thỏa mãn $\left|x - \frac{p}{q}\right| < \frac{1}{2q^2}$ thì $\frac{p}{q}$ **chắc chắn là một giản phân** của $x$!

Điều này có nghĩa là phân số liên tục tìm ra mọi xấp xỉ hữu tỉ "tốt nhất có thể" cho một số thực (ví dụ các giản phân của $\pi = [3; 7, 15, 1, 292, \dots]$ cho ngay $\frac{3}{1}, \frac{22}{7}, \frac{333}{106}, \frac{355}{113}$).

---

## Tìm phân số tối giản có mẫu số nhỏ nhất trong khoảng $(L, R)$

Cho hai số hữu tỉ $0 < L < R$. Ta muốn tìm phân số $\frac{p}{q} \in (L, R)$ với $q$ (và $p$) nhỏ nhất.

Khai triển phân số liên tục của $L$ và $R$ (chú ý xét cả hai dạng kết thúc `[..., a_k]` và `[..., a_k - 1, 1]`):
- Giả sử $L = [a_0; a_1, \dots]$ và $R = [b_0; b_1, \dots]$ trùng nhau đến vị trí $i - 1$ và bắt đầu khác nhau ở vị trí $i$ ($a_i \ne b_i$).
- Phân số đơn giản nhất nằm chặt giữa $L$ và $R$ chính là:
$$[a_0; a_1, \dots, a_{i-1}, \min(a_i, b_i) + 1]$$
(nếu một trong hai dãy kết thúc trước tại $i$, xử lý trực tiếp phần tử kế tiếp là $\infty$).

---

## Ứng dụng: Giải phương trình Pell $x^2 - D y^2 = 1$

Với số nguyên dương $D$ không phải số chính phương, khai triển phân số liên tục của $\sqrt{D}$ luôn **tuần hoàn**:
$$\sqrt{D} = [a_0; \overline{a_1, a_2, \dots, a_m}]$$
trong đó $a_m = 2 a_0$. Nghiệm nguyên dương nhỏ nhất $(x_1, y_1)$ của phương trình Pell $x^2 - D y^2 = 1$ chính là giản phân:
- $(p_{m-1}, q_{m-1})$ nếu chu kỳ $m$ chẵn;
- $(p_{2m-1}, q_{2m-1})$ nếu chu kỳ $m$ lẻ.

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

// Chuyển phân số p/q (q > 0) sang biểu diễn phân số liên tục
vector<long long> to_continued_fraction(long long p, long long q) {
    vector<long long> cf;
    while (q != 0) {
        long long a = p / q;
        long long r = p % q;
        if (r < 0) { // xử lý p âm theo phép chia floor
            r += q;
            a -= 1;
        }
        cf.push_back(a);
        p = q;
        q = r;
    }
    return cf;
}

// Tính toàn bộ dãy giản phân (p_k, q_k) từ phân số liên tục
vector<pair<long long, long long>> convergents(const vector<long long>& cf) {
    vector<pair<long long, long long>> res;
    long long p0 = 0, p1 = 1;
    long long q0 = 1, q1 = 0;
    for (long long a : cf) {
        long long p2 = a * p1 + p0;
        long long q2 = a * q1 + q0;
        res.push_back({p2, q2});
        p0 = p1; p1 = p2;
        q0 = q1; q1 = q2;
    }
    return res;
}

// Khai triển phân số liên tục tuần hoàn của sqrt(D) (D không chính phương)
vector<long long> sqrt_continued_fraction(long long D) {
    long long a0 = (long long)floor(sqrt((long double)D));
    if (a0 * a0 == D) return {a0};
    vector<long long> cf = {a0};
    long long m = 0, d = 1, a = a0;
    do {
        m = d * a - m;
        d = (D - m * m) / d;
        a = (a0 + m) / d;
        cf.push_back(a);
    } while (a != 2 * a0);
    return cf;
}
```

### Phiên bản Python (Hỗ trợ số lớn cho Phương trình Pell)

```python
import math

def to_continued_fraction(p: int, q: int) -> list[int]:
    cf = []
    while q != 0:
        a, r = divmod(p, q)
        cf.append(a)
        p, q = q, r
    return cf

def convergents(cf: list[int]) -> list[tuple[int, int]]:
    p0, p1 = 0, 1
    q0, q1 = 1, 0
    res = []
    for a in cf:
        p2 = a * p1 + p0
        q2 = a * q1 + q0
        res.append((p2, q2))
        p0, p1 = p1, p2
        q0, q1 = q1, q2
    return res

def solve_pell(D: int) -> tuple[int, int]:
    """Tìm nghiệm nguyên dương nhỏ nhất (x, y) của x^2 - D*y^2 = 1."""
    a0 = math.isqrt(D)
    if a0 * a0 == D:
        raise ValueError("D không được là số chính phương")
    m, d, a = 0, 1, a0
    p0, p1 = 1, a0
    q0, q1 = 0, 1
    while p1 * p1 - D * q1 * q1 != 1:
        m = d * a - m
        d = (D - m * m) // d
        a = (a0 + m) // d
        p0, p1 = p1, a * p1 + p0
        q0, q1 = q1, a * q1 + q0
    return p1, q1
```

---

## Độ phức tạp

- Chuyển phân số $p/q$ sang phân số liên tục: $O(\log \min(p, q))$ (bằng đúng độ phức tạp thuật toán Euclid).
- Độ dài biểu diễn phân số liên tục của $p/q$: tối đa $O(\log q)$ phần tử.
- Khôi phục toàn bộ giản phân: $O(k)$ với $k$ là số hệ số.

---

## Bài tập luyện tập

- [Codeforces - A. Continued Fractions](https://codeforces.com/problemset/problem/305/B)
- [Codeforces - F. Fraction](https://codeforces.com/problemset/problem/1470/E)
- [Project Euler 66 - Diophantine equation (Pell's Equation)](https://projecteuler.net/problem=66)
- [SPOJ - DIOPHANT / PELL](https://www.spoj.com/problems/FACTCG2/)
- [Library Checker - Stern-Brocot Tree](https://judge.yosupo.jp/problem/stern_brocot_tree)

---

## Tài liệu tham khảo

- [CP-Algorithms — Continued fractions](https://cp-algorithms.com/algebra/continued-fractions.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
