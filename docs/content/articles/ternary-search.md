# Tìm Kiếm Tam Phân (Ternary Search)

Cho một hàm **đơn đỉnh (unimodal)** $f(x)$ xác định trên đoạn $[l, r]$ — tức là tồn tại duy nhất điểm cực đại $x^*$ sao cho $f$ **tăng nghiêm ngặt** trên $[l, x^*]$ và **giảm nghiêm ngặt** trên $[x^*, r]$ (hoặc ngược lại: giảm rồi tăng để tìm cực tiểu).

**Tìm kiếm tam phân (Ternary Search)** tìm điểm cực trị $x^*$ với sai số $\varepsilon$ chỉ trong **$O(\log((r - l)/\varepsilon))$** lần gọi hàm $f$ — không cần tính đạo hàm!

---

## Ý tưởng thuật toán

Tại mỗi bước trên đoạn $[l, r]$, ta chọn hai điểm chia bên trong $m_1 < m_2$, thường là hai điểm chia ba đoạn:
$$m_1 = l + \frac{r - l}{3}, \qquad m_2 = r - \frac{r - l}{3}$$

So sánh giá trị $f(m_1)$ và $f(m_2)$ (giả sử đang tìm **cực đại**):
- **Nếu $f(m_1) < f(m_2)$**: Cực đại $x^*$ **không thể** nằm trong $[l, m_1]$ (vì nếu nằm ở đó thì hàm phải giảm nghiêm ngặt trên $[m_1, m_2]$, mâu thuẫn với $f(m_1) < f(m_2)$) $\implies$ thu hẹp đoạn về $[m_1, r]$ (`l = m1`).
- **Nếu $f(m_1) > f(m_2)$**: Tương tự, $x^*$ không thể nằm trong $[m_2, r]$ $\implies$ thu hẹp đoạn về $[l, m_2]$ (`r = m2`).
- **Nếu $f(m_1) == f(m_2)$**: $x^*$ nằm chắc chắn trong $[m_1, m_2]$ $\implies$ đặt cả `l = m1` và `r = m2`.

Mỗi bước độ dài đoạn giảm đi ít nhất còn **$\frac{2}{3}$** lần:
- Sau $k$ bước, độ dài đoạn chỉ còn $(r - l) \cdot \left(\frac{2}{3}\right)^k$.
- Với $k = 100$ bước lặp (cố định vòng `for` để tránh vòng lặp vô tận do sai số dấu phẩy động!), độ dài đoạn giảm hơn $10^{17}$ lần — đủ chính xác tuyệt đối cho kiểu `double`!

---

## Tìm kiếm tam phân trên miền NGUYÊN (Discrete Ternary Search)

Khi $x \in \mathbb{Z}$ trên đoạn nguyên $[l, r]$:
- Dừng vòng lặp `while (r - l > 2)` (hoặc `r - l >= 3`), sau đó duyệt tuyến tính kiểm tra tất cả các điểm nguyên còn lại trong $[l, r]$ để tránh kẹt vòng lặp vô hạn khi $r - l \le 2$!
- **Mẹo thực chiến cực hay**: Nếu hàm nguyên $f(x)$ không có đoạn bằng phẳng (hoặc đơn đỉnh chặt), bạn có thể dùng **tìm kiếm nhị phân trên hiệu sai phân** $f(mid) < f(mid + 1)$ — gọn hơn, ít gọi hàm $f$ hơn tìm kiếm tam phân (tốn $2 \log_2 n$ thay vì $2 \log_{3/2} n \approx 3.4 \log_2 n$ lần gọi $f$)!

> **Cảnh báo**: Tìm kiếm tam phân **KHÔNG** hoạt động đúng nếu hàm có các đoạn **bằng phẳng (plateau)** nằm ngoài cực trị (vì khi $f(m_1) = f(m_2)$ trên đoạn bằng phẳng, ta không biết cực trị nằm bên trái hay bên phải!).

---

## Cài đặt

### Phiên bản C++ (Miền số thực & Miền số nguyên)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Tìm kiếm tam phân trên miền SỐ THỰC (tìm CỰC ĐẠI của hàm đơn đỉnh f)
template <typename F>
double ternary_search_max(double l, double r, F f, int iters = 100) {
    for (int i = 0; i < iters; i++) {
        double m1 = l + (r - l) / 3.0;
        double m2 = r - (r - l) / 3.0;
        if (f(m1) < f(m2)) {
            l = m1;
        } else {
            r = m2;
        }
    }
    return (l + r) / 2.0;
}

// 2. Tìm kiếm tam phân trên miền SỐ NGUYÊN (tìm CỰC TIỂU của hàm đơn đỉnh f)
template <typename F>
long long ternary_search_int_min(long long l, long long r, F f) {
    while (r - l > 2) {
        long long m1 = l + (r - l) / 3;
        long long m2 = r - (r - l) / 3;
        if (f(m1) > f(m2)) {
            l = m1;
        } else {
            r = m2;
        }
    }
    long long best_x = l;
    auto best_val = f(l);
    for (long long x = l + 1; x <= r; x++) {
        auto val = f(x);
        if (val < best_val) {
            best_val = val;
            best_x = x;
        }
    }
    return best_x;
}
```

### Phiên bản Python

```python
def ternary_search_max(l: float, r: float, f, iters: int = 100) -> float:
    for _ in range(iters):
        m1 = l + (r - l) / 3.0
        m2 = r - (r - l) / 3.0
        if f(m1) < f(m2):
            l = m1
        else:
            r = m2
    return (l + r) / 2.0

def ternary_search_int_min(l: int, r: int, f) -> int:
    while r - l > 2:
        m1 = l + (r - l) // 3
        m2 = r - (r - l) // 3
        if f(m1) > f(m2):
            l = m1
        else:
            r = m2
    return min(range(l, r + 1), key=f)
```

---

## Tối ưu số lần gọi hàm: Tìm kiếm Tỷ Lệ Vàng (Golden-Section Search)

Nếu chi phí tính $f(x)$ rất đắt, chọn hai điểm chia theo **tỷ lệ vàng** $\varphi = \frac{1 + \sqrt{5}}{2}$ giúp **tái sử dụng một trong hai điểm chia** ở vòng lặp kế tiếp $\implies$ mỗi bước chỉ phải tính **$1$ lần $f(x)$** thay vì $2$ lần!

---

## Bài tập luyện tập

- [Codeforces - C. Weakness and Poorness](https://codeforces.com/problemset/problem/578/C)
- [Codeforces - E. Restorer Distance](https://codeforces.com/problemset/problem/1355/E)
- [CodeChef - AMCS03 (Race Time!)](https://www.codechef.com/problems/AMCS03)
- [SPOJ - KOPC12A (K12 - Building Construction)](https://www.spoj.com/problems/KOPC12A/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Ternary Search](https://cp-algorithms.com/num_methods/ternary_search.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
