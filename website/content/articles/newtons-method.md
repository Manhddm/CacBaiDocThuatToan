# Phương Pháp Newton Tìm Nghiệm (Newton's Method)

Cho hàm số khả vi $f(x)$, ta cần tìm nghiệm $x^*$ thỏa mãn phương trình:
$$f(x^*) = 0$$

**Phương pháp Newton** (hay *Newton–Raphson*) là thuật toán lặp tìm nghiệm nổi tiếng nhất trong giải tích số nhờ tốc độ **hội tụ bậc hai (quadratic convergence)** — số chữ số chính xác **tăng gấp đôi sau mỗi bước lặp**!

---

## Ý tưởng hình học & Công thức lặp

Xuất phát từ một ước lượng ban đầu $x_0$ gần nghiệm $x^*$:
1. Vẽ **tiếp tuyến** của đồ thị $y = f(x)$ tại điểm $(x_i, f(x_i))$:
   $$y = f(x_i) + f'(x_i)(x - x_i)$$
2. Chọn $x_{i+1}$ là **giao điểm của tiếp tuyến này với trục hoành** ($y = 0$):

$$x_{i + 1} = x_i - \frac{f(x_i)}{f'(x_i)}$$

### Tốc độ hội tụ bậc hai
Nếu $f'(x^*) \ne 0$ và $x_0$ đủ gần $x^*$, sai số $e_i = |x_i - x^*|$ thỏa mãn:
$$e_{i + 1} \approx \left|\frac{f''(x^*)}{2 f'(x^*)}\right| e_i^2$$
Nghĩa là từ sai số $10^{-1} \to 10^{-2} \to 10^{-4} \to 10^{-8} \to 10^{-16}$ chỉ sau **4–5 bước lặp**!

---

## Ứng dụng 1: Tính căn bậc hai $\sqrt{n}$ cực nhanh (Phương pháp Heron)

Đặt $f(x) = x^2 - n = 0 \implies f'(x) = 2x$. Công thức Newton cho ngay:
$$x_{i + 1} = \frac{1}{2}\left(x_i + \frac{n}{x_i}\right)$$

### Phiên bản số nguyên lớn: Tính $\lfloor \sqrt{n} \rfloor$ chính xác tuyệt đối (BigInt)
Với số nguyên dương $n$, bắt đầu từ ước lượng $x_0 \ge \lfloor \sqrt{n} \rfloor$ (ví dụ $2^{\lceil \text{bits}(n) / 2 \rceil}$):
$$x_{i + 1} = \left\lfloor \frac{x_i + \lfloor n / x_i \rfloor}{2} \right\rfloor$$

- Dãy $x_i$ **giảm nghiêm ngặt** cho đến khi $x_{i + 1} \ge x_i$ — ngay lúc đó $x_i$ **chính xác bằng $\lfloor \sqrt{n} \rfloor$**!
- Độ phức tạp: chỉ $O(\log \log n)$ phép chia (nhanh hơn tìm kiếm nhị phân $O(\log n)$ rất nhiều với số nguyên hàng nghìn chữ số!).

---

## Ứng dụng 2: Tìm nghiệm đa thức & Trường hợp tổng quát

- Với **đa thức** $P(x)$: dùng **sơ đồ Horner** tính đồng thời cả $P(x_i)$ và $P'(x_i)$ trong $O(\deg P)$.
- Khi tìm **tất cả các nghiệm thực** của đa thức bậc $d$: tìm tất cả các nghiệm của đạo hàm $P'(x)$ (bằng đệ quy xuống bậc $d - 1$), chia trục số thành các khoảng đơn điệu rồi dùng tìm kiếm nhị phân / Newton trên từng khoảng!

---

## Cài đặt

### Phiên bản C++ (Tính $\sqrt{n}$ thực, $\lfloor \sqrt{n} \rfloor$ nguyên, và Newton tổng quát)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Tính sqrt(n) trên số thực bằng phương pháp Newton
double sqrt_newton(double n) {
    if (n <= 0) return 0;
    const double eps = 1e-15;
    double x = n;
    for (int iter = 0; iter < 100; iter++) {
        double nx = 0.5 * (x + n / x);
        if (abs(x - nx) < eps) break;
        x = nx;
    }
    return x;
}

// 2. Tính floor(sqrt(n)) chính xác tuyệt đối cho unsigned long long (không sai số double)
unsigned long long isqrt_newton(unsigned long long n) {
    if (n == 0) return 0;
    unsigned long long x = 1ULL << ((64 - __builtin_clzll(n) + 1) / 2);
    while (true) {
        unsigned long long nx = (x + n / x) >> 1;
        if (nx >= x) return x;
        x = nx;
    }
}

// 3. Phương pháp Newton tổng quát cho hàm f(x) và đạo hàm df(x)
template <typename F, typename DF>
double newton_root(double x0, F f, DF df, double eps = 1e-12, int max_iter = 100) {
    double x = x0;
    for (int i = 0; i < max_iter; i++) {
        double fx = f(x);
        double dfx = df(x);
        if (abs(dfx) < 1e-18) break;
        double nx = x - fx / dfx;
        if (abs(nx - x) < eps) return nx;
        x = nx;
    }
    return x;
}
```

### Phiên bản Python (Tính căn bậc hai số nguyên lớn hàng nghìn chữ số)

```python
def isqrt_newton(n: int) -> int:
    """Tính chính xác floor(sqrt(n)) cho số nguyên lớn bất kỳ."""
    if n < 0:
        raise ValueError("n phải không âm")
    if n == 0:
        return 0
    x = 1 << ((n.bit_length() + 1) >> 1)
    while True:
        nx = (x + n // x) >> 1
        if nx >= x:
            return x
        x = nx

def newton_root(x0: float, f, df, eps: float = 1e-12, max_iter: int = 100) -> float:
    x = x0
    for _ in range(max_iter):
        dfx = df(x)
        if abs(dfx) < 1e-18:
            break
        nx = x - f(x) / dfx
        if abs(nx - x) < eps:
            return nx
        x = nx
    return x
```

---

## Bài tập luyện tập

- [UVA 10428 - The Roots (Tìm mọi nghiệm thực của đa thức)](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1369)
- [SPOJ - SQRROOT (Căn bậc hai số lớn)](https://www.spoj.com/problems/SQRROOT/)
- [Codeforces - C. Solve It / Root Finding](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1282)

---

## Tài liệu tham khảo

- [CP-Algorithms — Newton's method for finding roots](https://cp-algorithms.com/num_methods/roots_newton.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
