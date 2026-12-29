# Hệ Tam Phân Cân Bằng (Balanced Ternary)

**Hệ tam phân cân bằng** (*Balanced Ternary*) là một hệ đếm vị trí không chuẩn sử dụng cơ số $3$, nhưng thay vì dùng các chữ số $\{0, 1, 2\}$ như hệ tam phân thông thường, nó sử dụng ba chữ số đối xứng:
$$\{-1,\ 0,\ +1\}$$

Để thuận tiện khi viết gọn thành chuỗi, ta thường ký hiệu:
- `+` hoặc `1` biểu thị $+1$
- `0` biểu thị $0$
- `Z` (hoặc `-`, $\bar{1}$) biểu thị $-1$

Mọi số nguyên (dương, âm hay $0$) đều có **biểu diễn duy nhất** trong hệ tam phân cân bằng mà **không cần dấu trừ riêng ở đầu số**!

---

## Ví dụ biểu diễn

Giá trị của chuỗi $d_k d_{k-1} \dots d_1 d_0$ là:
$$N = \sum_{i=0}^{k} d_i \cdot 3^i, \quad d_i \in \{-1, 0, 1\}$$

Bảng vài số đầu tiên (dùng `Z` cho $-1$):

| Thập phân | Biểu diễn tam phân cân bằng | Giải thích |
|---|---|---|
| $0$ | `0` | $0$ |
| $1$ | `1` | $3^0$ |
| $2$ | `1Z` | $3^1 - 3^0 = 3 - 1$ |
| $3$ | `10` | $3^1$ |
| $4$ | `11` | $3^1 + 3^0$ |
| $5$ | `1ZZ` | $9 - 3 - 1$ |
| $6$ | `1Z0` | $9 - 3$ |
| $7$ | `1Z1` | $9 - 3 + 1$ |
| $8$ | `10Z` | $9 - 1$ |
| $9$ | `100` | $9$ |
| $-2$ | `Z1` | $-3 + 1$ |
| $-5$ | `Z11` | $-9 + 3 + 1$ |

---

## Các tính chất đáng chú ý

1. **Dấu của số**: Số là dương khi và chỉ khi chữ số khác $0$ đầu tiên từ trái sang là `1`; số là âm khi và chỉ khi chữ số khác $0$ đầu tiên là `Z`.
2. **Đổi dấu cực đơn giản**: Để lấy số đối $-N$, chỉ cần đổi mọi chữ số `1` thành `Z` và mọi `Z` thành `1` (giữ nguyên `0`).
3. **Làm tròn tối ưu**: Cắt bỏ các chữ số thập phân (trong tam phân cân bằng) tương đương trực tiếp với **làm tròn đến số nguyên gần nhất**.
4. **Bài toán cân đĩa hai đĩa (Bachet's Weight Problem)**: Với các quả cân có khối lượng $1, 3, 9, 27, \dots, 3^{k-1}$ được phép đặt lên **cả hai đĩa cân**, ta có thể cân chính xác mọi vật có khối lượng nguyên từ $1$ đến $\frac{3^k - 1}{2}$. Mỗi quả cân ứng với chữ số `+1` (đặt bên đĩa đối diện vật), `-1` (đặt cùng bên với vật), hoặc `0` (không dùng).

---

## Thuật toán chuyển từ hệ thập phân sang tam phân cân bằng

### Cách 1: Chuyển sang tam phân thường rồi xử lý chữ số `2`
1. Đổi số nguyên dương $n$ sang hệ cơ số $3$ thông thường (chữ số $0, 1, 2$).
2. Duyệt từ chữ số thấp nhất lên cao nhất (kèm biến nhớ `carry = 0`):
   - Cộng `carry` vào chữ số hiện tại $d$:
     - Nếu $d \in \{0, 1\}$: giữ nguyên, `carry = 0`.
     - Nếu $d = 2$: thay bằng `Z` ($-1$), đặt `carry = 1` (vì $2 = 3 - 1$).
     - Nếu $d = 3$: thay bằng `0`, đặt `carry = 1`.

### Cách 2: Chia trực tiếp cho $3$ (xử lý cả số âm)
Ở mỗi bước lặp khi $n \ne 0$:
- Lấy số dư $r \in \{-1, 0, 1\}$ sao cho $n \equiv r \pmod{3}$:
  - Nếu $n \bmod 3 = 0$: chữ số là `0`, $n \leftarrow n / 3$.
  - Nếu $n \bmod 3 = 1$: chữ số là `1`, $n \leftarrow (n - 1) / 3$.
  - Nếu $n \bmod 3 = 2$ (hay $-1$): chữ số là `Z`, $n \leftarrow (n + 1) / 3$.

Độ phức tạp thời gian: $O(\log_3 |n|)$.

---

## Cài đặt

### Phiên bản C++

```cpp
#include <bits/stdc++.h>
using namespace std;

// Chuyển số nguyên n (có thể âm, 0, hoặc dương) sang tam phân cân bằng
string to_balanced_ternary(long long n) {
    if (n == 0) return "0";
    string res;
    while (n != 0) {
        long long rem = n % 3;
        n /= 3;
        if (rem == 2) {
            rem = -1;
            n += 1;
        } else if (rem == -2) {
            rem = 1;
            n -= 1;
        }
        if (rem == 0) res.push_back('0');
        else if (rem == 1) res.push_back('1');
        else res.push_back('Z');
    }
    reverse(res.begin(), res.end());
    return res;
}

// Chuyển chuỗi tam phân cân bằng về số nguyên thập phân
long long from_balanced_ternary(const string& s) {
    long long val = 0;
    for (char c : s) {
        val *= 3;
        if (c == '1' || c == '+') val += 1;
        else if (c == 'Z' || c == '-') val -= 1;
    }
    return val;
}
```

### Phiên bản Python

```python
def to_balanced_ternary(n: int) -> str:
    if n == 0:
        return "0"
    digits = []
    while n != 0:
        rem = n % 3
        n //= 3
        if rem == 2:
            digits.append("Z")
            n += 1
        elif rem == 1:
            digits.append("1")
        else:
            digits.append("0")
    return "".join(reversed(digits))

def from_balanced_ternary(s: str) -> int:
    val = 0
    for ch in s:
        val *= 3
        if ch in ("1", "+"):
            val += 1
        elif ch in ("Z", "-"):
            val -= 1
    return val
```

---

## Độ phức tạp

- **Thời gian chuyển đổi hai chiều**: $O(\log_3 |n|)$.
- **Bộ nhớ**: $O(\log_3 |n|)$.

---

## Bài tập luyện tập

- [Codeforces - C. Vanya and Scales](https://codeforces.com/problemset/problem/552/C)
- [SPOJ - BTERNARY](https://www.spoj.com/problems/BTERNARY/)
- [TopCoder - PowerOfThree](https://community.topcoder.com/stat?c=problem_statement&pm=12917)

---

## Tài liệu tham khảo

- [CP-Algorithms — Balanced Ternary](https://cp-algorithms.com/algebra/balanced-ternary.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
