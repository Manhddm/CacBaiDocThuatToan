# Thao Tác Bit (Bit Manipulation)

Trong máy tính, mọi số nguyên đều được biểu diễn ở hệ nhị phân (các bit `0` và `1`). Việc khai thác trực tiếp các phép toán trên bit giúp biểu diễn tập hợp gọn nhẹ (**bitmask**), rút ngắn mã nguồn và tối ưu tốc độ thực thi hàng chục lần so với các cấu trúc thông thường.

---

## Các toán tử bit cơ bản

Với hai số nguyên $a, b$:

| Toán tử | Ký hiệu | Ý nghĩa |
|---|---|---|
| AND | `a & b` | Bit kết quả là `1` nếu **cả hai** bit tương ứng đều là `1` |
| OR | `a \| b` | Bit kết quả là `1` nếu **ít nhất một** trong hai bit là `1` |
| XOR | `a ^ b` | Bit kết quả là `1` nếu hai bit **khác nhau** |
| NOT | `~a` | Đảo toàn bộ các bit (`0` thành `1`, `1` thành `0`) |
| Dịch trái | `a << k` | Dịch bit sang trái $k$ vị trí (tương đương $a \cdot 2^k$ nếu không tràn) |
| Dịch phải | `a >> k` | Dịch bit sang phải $k$ vị trí (tương đương $\lfloor a / 2^k \rfloor$ với số không âm) |

### Quy ước số bù hai (Two's Complement)
Với số nguyên có dấu $n$, máy tính lưu $-n$ dưới dạng:
$$-n = (\sim n) + 1$$

Từ công thức này suy ra thủ thuật kinh điển `n & (-n)`: nó giữ lại **duy nhất bit `1` thấp nhất** (Least Significant Set Bit — LSB) của $n$! Đây chính là nền tảng của **Fenwick Tree (BIT)**.

---

## Biểu diễn tập hợp bằng Bitmask

Một số nguyên không dấu $64$-bit có thể biểu diễn bất kỳ tập con nào của $\{0, 1, \dots, 63\}$, trong đó bit thứ $i$ bằng $1$ nghĩa là phần tử $i$ có mặt trong tập.

| Thao tác tập hợp | Biểu thức bit |
|---|---|
| Kiểm tra bit thứ $x$ có bật không | `(mask >> x) & 1` hoặc `(mask & (1LL << x)) != 0` |
| Bật bit thứ $x$ (thêm phần tử $x$) | `mask \|= (1LL << x)` |
| Tắt bit thứ $x$ (xóa phần tử $x$) | `mask &= ~(1LL << x)` |
| Đảo bit thứ $x$ | `mask ^= (1LL << x)` |
| Hợp hai tập $A \cup B$ | `A \| B` |
| Giao hai tập $A \cap B$ | `A & B` |
| Hiệu hai tập $A \setminus B$ | `A & (~B)` |
| Hiệu đối xứng $A \triangle B$ | `A ^ B` |
| Tập bù trong vũ trụ $n$ phần tử | `((1LL << n) - 1) ^ A` |

> **Cảnh báo tràn số trong C++**: Luôn dùng `1LL << x` (hoặc `1ULL << x`) khi $x \ge 31$, vì `1 << 31` với kiểu `int` 32-bit gây hành vi không xác định (*undefined behavior*).

---

## Các thủ thuật bit kinh điển

### 1. Kiểm tra lũy thừa của $2$
Một số nguyên dương $n$ là lũy thừa của $2$ khi và chỉ khi nó có đúng một bit `1`. Khi trừ đi $1$, bit `1` đó chuyển thành `0` và toàn bộ các bit `0` bên phải chuyển thành `1`:
$$n > 0 \quad \text{và} \quad (n \ \& \ (n - 1)) == 0$$

### 2. Xóa bit `1` thấp nhất (Thuật toán Brian Kernighan)
Phép toán `n &= (n - 1)` xóa đúng bit `1` ngoài cùng bên phải của $n$.
- Ứng dụng: Đếm số bit `1` (popcount) trong thời gian tỷ lệ với **số bit `1`** thay vì số bit tổng!

### 3. Lấy giá trị của bit `1` thấp nhất
$$\text{lowbit}(n) = n \ \& \ (-n)$$
Ví dụ: $n = 12 = (1100)_2 \implies n \ \& \ (-n) = (0100)_2 = 4$.

### 4. Tắt toàn bộ chuỗi bit `1` ở cuối, hoặc bật bit `0` thấp nhất
- Xóa dãy bit `1` liên tiếp ở cuối: `n & (n + 1)`
- Bật bit `0` thấp nhất thành `1`: `n | (n + 1)`

### 5. Sinh tập con tiếp theo có cùng số bit `1` (Gosper's Hack)
Nếu muốn duyệt tất cả các bitmask độ dài $n$ có đúng $k$ bit `1` (ví dụ trong DP bitmask theo số phần tử):
```cpp
int mask = (1 << k) - 1;
while (mask < (1 << n)) {
    // Xử lý mask
    int c = mask & -mask;
    int r = mask + c;
    mask = (((r ^ mask) >> 2) / c) | r;
}
```
Thủ thuật này chỉ tốn $O(1)$ cho mỗi mask, duyệt đúng $\binom{n}{k}$ trạng thái mà không lãng phí thao tác nào!

---

## Các hàm dựng sẵn tốc độ phần cứng (GCC/Clang Built-ins & C++20 `<bit>`)

Trong C++ (GCC/Clang), các lệnh dưới đây biên dịch thẳng thành **1 lệnh CPU duy nhất** ($O(1)$):

| Hàm GCC (32-bit / 64-bit) | C++20 `<bit>` | Chức năng |
|---|---|---|
| `__builtin_popcount(x)` / `popcountll(x)` | `std::popcount(x)` | Đếm số bit `1` |
| `__builtin_ctz(x)` / `ctzll(x)` | `std::countr_zero(x)` | Đếm số bit `0` ở cuối (vị trí bit `1` thấp nhất; $x \ne 0$) |
| `__builtin_clz(x)` / `clzll(x)` | `std::countl_zero(x)` | Đếm số bit `0` ở đầu ($x \ne 0$) |
| `31 - __builtin_clz(x)` | `std::bit_width(x) - 1` | Vị trí bit `1` cao nhất ($\lfloor \log_2 x \rfloor$) |
| `__builtin_parity(x)` | — | Tính chẵn lẻ số bit `1` (`popcount(x) % 2`) |

---

## Cài đặt tổng hợp

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

bool is_power_of_two(unsigned long long n) {
    return n > 0 && (n & (n - 1)) == 0;
}

int count_set_bits_kernighan(unsigned long long n) {
    int cnt = 0;
    while (n) {
        n &= (n - 1);
        cnt++;
    }
    return cnt;
}

// Duyệt toàn bộ bitmask có đúng k bit 1 trong phạm vi n bit (Gosper's Hack)
vector<int> k_bit_masks(int n, int k) {
    vector<int> res;
    if (k == 0) return {0};
    int mask = (1 << k) - 1;
    int limit = 1 << n;
    while (mask < limit) {
        res.push_back(mask);
        int c = mask & -mask;
        int r = mask + c;
        mask = (((r ^ mask) >> 2) / c) | r;
    }
    return res;
}
```

### Phiên bản Python

```python
def is_power_of_two(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0

def lowbit(n: int) -> int:
    return n & -n

def count_set_bits(n: int) -> int:
    # Python 3.10+ hỗ trợ n.bit_count() chạy ở tầng C cực nhanh
    return n.bit_count()

def k_bit_masks(n: int, k: int) -> list[int]:
    if k == 0:
        return [0]
    res = []
    mask = (1 << k) - 1
    limit = 1 << n
    while mask < limit:
        res.append(mask)
        c = mask & -mask
        r = mask + c
        mask = (((r ^ mask) >> 2) // c) | r
    return res
```

---

## Bài tập luyện tập

- [Codeforces - B. Petr and a Combination Lock](https://codeforces.com/problemset/problem/1097/B)
- [Codeforces - A. Raising Bacteria](https://codeforces.com/problemset/problem/579/A)
- [Codeforces - B. Fedor and New Game](https://codeforces.com/problemset/problem/467/B)
- [Codeforces - C. Powers Of Two](https://codeforces.com/problemset/problem/1095/C)
- [CSES - Bit Strings](https://cses.fi/problemset/task/1617)

---

## Tài liệu tham khảo

- [CP-Algorithms — Bit manipulation](https://cp-algorithms.com/algebra/bit-manipulation.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
