# Mã Gray (Gray Code)

**Mã Gray** (*Gray code*, hay mã nhị phân phản xạ) là một hệ thống đánh số nhị phân sao cho **hai giá trị liên tiếp chỉ khác nhau đúng 1 bit** (khoảng cách Hamming bằng 1).

Nói cách khác, dãy mã Gray $n$-bit là một hoán vị của tất cả $2^n$ số nguyên từ $0$ đến $2^n - 1$ sao cho mỗi hai phần tử kề nhau (kể cả phần tử cuối và phần tử đầu) chỉ sai khác nhau ở đúng một vị trí bit.

Ví dụ với $n = 3$:
$$000_2 \to 001_2 \to 011_2 \to 010_2 \to 110_2 \to 111_2 \to 101_2 \to 100_2$$
tương ứng dãy thập phân: $0, 1, 3, 2, 6, 7, 5, 4$.

---

## Công thức tính mã Gray thứ $n$

Gọi $G(n)$ là mã Gray ứng với số nguyên không âm $n$:
$$G(n) = n \oplus \left\lfloor \frac{n}{2} \right\rfloor = n \oplus (n \gg 1)$$

### Chứng minh tính đúng đắn

Ta cần chứng minh $G(n)$ và $G(n+1)$ chỉ khác nhau đúng 1 bit với mọi $n \ge 0$.

Xét phép cộng $n + 1$: nếu $n$ kết thúc bằng $k$ bit `1` liên tiếp (tức dạng $\dots 0\underbrace{11\dots 1}_{k}$), thì $n + 1$ có dạng $\dots 1\underbrace{00\dots 0}_{k}$. Do đó:
$$n \oplus (n + 1) = \underbrace{11\dots 1}_{k+1} = 2^{k+1} - 1$$

Tương tự, với $(n \gg 1)$ và $((n + 1) \gg 1)$: chỉ khi $k \ge 1$ thì phần đuôi mới khác nhau ở $k$ bit cuối:
$$(n \gg 1) \oplus ((n + 1) \gg 1) = \underbrace{11\dots 1}_{k} = 2^k - 1$$

Khi lấy XOR của $G(n)$ và $G(n+1)$:
$$G(n) \oplus G(n+1) = \big(n \oplus (n+1)\big) \oplus \big((n \gg 1) \oplus ((n+1) \gg 1)\big) = (2^{k+1} - 1) \oplus (2^k - 1) = 2^k$$

Vì $2^k$ chỉ có **duy nhất một bit `1`** (ở vị trí thứ $k$), $G(n)$ và $G(n+1)$ chắc chắn khác nhau đúng 1 bit!

Ngoài ra, dễ thấy hai số cuối và đầu của dãy $m$-bit là $G(2^m - 1) = 100\dots0_2$ và $G(0) = 000\dots0_2$ cũng chỉ khác nhau đúng 1 bit (tạo thành chu trình Hamilton trên siêu lập phương $Q_m$).

---

## Tính mã Gray ngược (từ $g = G(n)$ tìm lại $n$)

Cho $g = G(n)$, ta muốn khôi phục số nguyên gốc $n$.

Gọi các bit của $n$ là $b_k b_{k-1} \dots b_0$ và các bit của $g$ là $g_k g_{k-1} \dots g_0$. Từ $g = n \oplus (n \gg 1)$ ta có:
- $b_k = g_k$
- $b_{k-1} = g_{k-1} \oplus b_k = g_{k-1} \oplus g_k$
- $b_{k-2} = g_{k-2} \oplus b_{k-1} = g_{k-2} \oplus g_{k-1} \oplus g_k$
- Tổng quát:
$$b_i = \bigoplus_{j = i}^{k} g_j$$

Tức là $n = g \oplus (g \gg 1) \oplus (g \gg 2) \oplus \dots$ cho đến khi dịch hết bit! Thậm chí với số nguyên 32-bit, có thể tính trong chỉ 5 phép toán (kỹ thuật nhân đôi bước dịch):
```cpp
g ^= g >> 16;
g ^= g >> 8;
g ^= g >> 4;
g ^= g >> 2;
g ^= g >> 1;
```

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

// Mã Gray thứ n
unsigned int gray_code(unsigned int n) {
    return n ^ (n >> 1);
}

// Khôi phục n từ mã Gray g (O(log g))
unsigned int inverse_gray_code(unsigned int g) {
    unsigned int n = 0;
    for (; g; g >>= 1) {
        n ^= g;
    }
    return n;
}

// Phiên bản O(log log g) cho số 64-bit
unsigned long long inverse_gray_code_fast(unsigned long long g) {
    g ^= g >> 32;
    g ^= g >> 16;
    g ^= g >> 8;
    g ^= g >> 4;
    g ^= g >> 2;
    g ^= g >> 1;
    return g;
}
```

### Phiên bản Python

```python
def gray_code(n: int) -> int:
    return n ^ (n >> 1)

def inverse_gray_code(g: int) -> int:
    n = 0
    while g:
        n ^= g
        g >>= 1
    return n

def generate_gray_sequence(bits: int) -> list[str]:
    return [format(gray_code(i), f"0{bits}b") for i in range(1 << bits)]
```

---

## Ứng dụng thực tế & lập trình thi đấu

1. **Chu trình Hamilton trên đồ thị siêu lập phương $Q_n$**: Dãy $G(0), G(1), \dots, G(2^n - 1)$ đi qua toàn bộ $2^n$ đỉnh của siêu lập phương $n$ chiều, mỗi bước đi qua đúng 1 cạnh.
2. **Bài toán Tháp Hà Nội**: Nếu đánh số các đĩa từ $0$ đến $n-1$, tại bước thứ $k$ ($1 \le k \le 2^n - 1$), chỉ số đĩa cần di chuyển chính là vị trí bit thay đổi giữa $G(k-1)$ và $G(k)$ — tức số lượng bit $0$ tận cùng của $k$ (`ctz(k)`).
3. **Duyệt tất cả tập con chỉ thay đổi 1 phần tử mỗi bước**: Khi cần tính một hàm tốn kém trên cả $2^n$ tập con nhưng có thể cập nhật nhanh khi thêm/bớt 1 phần tử, duyệt theo thứ tự mã Gray giúp chuyển từ tập con này sang tập con kế tiếp chỉ bằng **đúng 1 thao tác thêm hoặc xóa**.
4. **Cảm biến quay kỹ thuật số & mạch điện tử**: Giảm sai số đọc trạng thái trung gian khi nhiều bit cùng chuyển trạng thái đồng thời.

---

## Độ phức tạp

| Thao tác | Độ phức tạp |
|---|---|
| Tính `gray_code(n)` | $O(1)$ |
| Tính `inverse_gray_code(g)` | $O(\log g)$ (hoặc $O(\log\log g)$ với doubling) |
| Sinh toàn bộ dãy $n$-bit | $O(2^n)$ |

---

## Bài tập luyện tập

- [CSES - Gray Code](https://cses.fi/problemset/task/2205)
- [Codeforces - C. Sagheer and Nubian Market / Gray Code Variants](https://codeforces.com/problemset/problem/1280/C)
- [Codeforces - D. 2-variable Function / Cyclic Binary Permutation (1174F / 1266)](https://codeforces.com/problemset/problem/1174/D)
- [AtCoder - ABC129 / AGC031C - Differ by 1 Bit](https://atcoder.jp/contests/agc031/tasks/agc031_c)

---

## Tài liệu tham khảo

- [CP-Algorithms — Gray code](https://cp-algorithms.com/algebra/gray-code.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
