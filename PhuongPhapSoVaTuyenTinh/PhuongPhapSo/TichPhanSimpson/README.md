# Tính Tích Phân Bằng Công Thức Simpson (Simpson's Integration)

Trong nhiều bài toán hình học tính toán hoặc xác suất (như tính diện tích hợp các hình tròn, diện tích giao hình học cong), ta cần tính giá trị gần đúng của tích phân xác định với độ chính xác cao ($10^{-9}$):
$$I = \int_{a}^{b} f(x)\,dx$$

Thay vì xấp xỉ đồ thị $f(x)$ bằng các hình thang bậc $1$ (sai số $O(h^2)$), **Công thức Simpson** xấp xỉ $f(x)$ trên từng cặp đoạn con bằng một **đường parabol bậc $2$**, đạt sai số cực nhỏ **$O(h^4)$** (thậm chí chính xác tuyệt đối với mọi đa thức bậc $\le 3$!).

---

## 1. Công thức Simpson cơ bản & Công thức Simpson ghép (Composite)

Trên một đoạn $[a, b]$ với trung điểm $m = \frac{a + b}{2}$:
$$\int_{a}^{b} f(x)\,dx \approx \frac{b - a}{6} \left( f(a) + 4 f\!\left(\frac{a + b}{2}\right) + f(b) \right)$$

### Công thức Simpson ghép (chia $[a, b]$ thành $N$ đoạn đều nhau, $N$ **chẵn**)
Đặt bước chia $h = \frac{b - a}{N}$ và các mốc $x_i = a + i \cdot h$ ($i = 0, 1, \dots, N$):
$$\int_{a}^{b} f(x)\,dx \approx \frac{h}{3}\Big( f(x_0) + 4 f(x_1) + 2 f(x_2) + 4 f(x_3) + 2 f(x_4) + \dots + 4 f(x_{N-1}) + f(x_N) \Big)$$

### Đánh giá sai số
Với hàm $f$ có đạo hàm bậc $4$ liên tục trên $[a, b]$, sai số tuyệt đối bị chặn bởi:
$$|E| \le \frac{(b - a) h^4}{180} \max_{x \in [a, b]} \left|f^{(4)}(x)\right|$$
Vì sai số giảm theo **lũy thừa bậc 4** của bước $h$, chỉ cần $N = 1000$ đoạn là đã đạt độ chính xác đến $10^{-12}$ cho các hàm trơn!

---

## 2. Phương pháp Simpson Thích Nghi (Adaptive Simpson's Method — Rất mạnh trong thi đấu!)

Khi hàm $f(x)$ biến thiên rất gắt ở một vài vùng nhỏ (ví dụ điểm giao giữa các đường tròn) nhưng lại trơn mượt ở phần còn lại, chia đều $N$ đoạn sẽ lãng phí hoặc thiếu chính xác.

**Adaptive Simpson** tự động chia nhỏ đoạn $[l, r]$ chỉ ở những nơi cần thiết:
1. Gọi $S(l, r)$ là giá trị Simpson trên đoạn $[l, r]$ và $m = \frac{l + r}{2}$.
2. Tính $S_{\text{left}} = S(l, m)$ và $S_{\text{right}} = S(m, r)$.
3. Theo đánh giá sai số Richardson, nếu:
   $$\big| S_{\text{left}} + S_{\text{right}} - S(l, r) \big| \le 15\,\varepsilon$$
   thì chấp nhận ngay kết quả hiệu chỉnh siêu chính xác:
   $$S_{\text{left}} + S_{\text{right}} + \frac{S_{\text{left}} + S_{\text{right}} - S(l, r)}{15}$$
4. Ngược lại, đệ quy chia đôi tính `adaptive(l, m, eps / 2)` + `adaptive(m, r, eps / 2)`.

> **Mẹo chống dừng sớm**: Nếu hàm $f$ có điểm đứt gãy hoặc bằng $0$ ở $l, m, r$ nhưng khác $0$ ở chỗ khác, nên chia sơ bộ $[a, b]$ thành các đoạn theo các điểm đặc biệt (như hoành độ biên/giao điểm của các hình tròn) hoặc ép độ sâu tối thiểu `min_depth = 4` trước khi cho phép dừng!

---

## Cài đặt

### Phiên bản C++ (Composite Simpson & Adaptive Simpson)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Công thức Simpson ghép (N phải là số chẵn)
template <typename F>
double simpson_composite(double a, double b, int N, F f) {
    if (N % 2 == 1) N++;
    double h = (b - a) / N;
    double s = f(a) + f(b);
    for (int i = 1; i < N; i++) {
        double x = a + i * h;
        s += f(x) * ((i % 2 == 1) ? 4.0 : 2.0);
    }
    return s * h / 3.0;
}

// 2. Adaptive Simpson (tự động chia nhỏ vùng biến thiên mạnh)
template <typename F>
double simpson_adaptive(double a, double b, F f, double eps = 1e-10) {
    auto simp = [&](double l, double r, double fl, double fm, double fr) {
        return (r - l) * (fl + 4.0 * fm + fr) / 6.0;
    };

    function<double(double, double, double, double, double, double, double, int)> rec =
        [&](double l, double r, double fl, double fm, double fr, double whole, double tol, int depth) -> double {
        double mid = 0.5 * (l + r);
        double lm = 0.5 * (l + mid);
        double rm = 0.5 * (mid + r);
        double flm = f(lm), frm = f(rm);
        double left = simp(l, mid, fl, flm, fm);
        double right = simp(mid, r, fm, frm, fr);
        double delta = left + right - whole;

        if (depth <= 0 && fabs(delta) <= 15.0 * tol) {
            return left + right + delta / 15.0;
        }
        return rec(l, mid, fl, flm, fm, left, tol * 0.5, depth - 1)
             + rec(mid, r, fm, frm, fr, right, tol * 0.5, depth - 1);
    };

    double fa = f(a), fb = f(b), fm = f(0.5 * (a + b));
    return rec(a, b, fa, fm, fb, simp(a, b, fa, fm, fb), eps, 4);
}
```

### Phiên bản Python

```python
def simpson_composite(a: float, b: float, n: int, f) -> float:
    if n % 2 == 1:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += f(a + i * h) * (4.0 if i % 2 == 1 else 2.0)
    return s * h / 3.0

def simpson_adaptive(a: float, b: float, f, eps: float = 1e-10) -> float:
    def simp(l, r, fl, fm, fr):
        return (r - l) * (fl + 4.0 * fm + fr) / 6.0

    def rec(l, r, fl, fm, fr, whole, tol, min_depth):
        mid = 0.5 * (l + r)
        flm = f(0.5 * (l + mid))
        frm = f(0.5 * (mid + r))
        left = simp(l, mid, fl, flm, fm)
        right = simp(mid, r, fm, frm, fr)
        delta = left + right - whole
        if min_depth <= 0 and abs(delta) <= 15.0 * tol:
            return left + right + delta / 15.0
        return (
            rec(l, mid, fl, flm, fm, left, tol * 0.5, min_depth - 1)
            + rec(mid, r, fm, frm, fr, right, tol * 0.5, min_depth - 1)
        )

    fa, fb, fm = f(a), f(b), f(0.5 * (a + b))
    return rec(a, b, fa, fm, fb, simp(a, b, fa, fm, fb), eps, 4)
```

---

## Bài tập luyện tập

- [SPOJ - CIRU (Area of Union of Circles — Adaptive Simpson)](https://www.spoj.com/problems/CIRU/)
- [UVA 12528 - Environment Protection](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=3973)
- [Codeforces - G. Geometric Integration / Circle Union](https://codeforces.com/problemset/problem/600/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Integration by Simpson's formula](https://cp-algorithms.com/num_methods/simpson-integration.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
