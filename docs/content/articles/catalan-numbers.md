# Số Catalan (Catalan Numbers)

**Dãy số Catalan** $C_0, C_1, C_2, \dots$ là một trong những dãy số tổ hợp xuất hiện nhiều nhất trong toán học và lập trình thi đấu:
$$1,\ 1,\ 2,\ 5,\ 14,\ 42,\ 132,\ 429,\ 1430,\ 4862,\ 16796,\ \dots$$

---

## Công thức truy hồi & Công thức tường minh

### 1. Công thức truy hồi ($O(n^2)$)
$$C_0 = 1, \qquad C_n = \sum_{k = 0}^{n - 1} C_k \, C_{n - 1 - k} \quad (n \ge 1)$$

### 2. Công thức dạng đóng tường minh ($O(1)$ với bảng giai thừa)
$$C_n = \frac{1}{n + 1}\binom{2n}{n} = \binom{2n}{n} - \binom{2n}{n + 1}$$

### 3. Công thức truy hồi tuyến tính ($O(n)$)
$$C_n = \frac{2(2n - 1)}{n + 1} C_{n - 1}$$

---

## Chứng minh công thức $C_n = \binom{2n}{n} - \binom{2n}{n+1}$ bằng Nguyên lý Phản xạ (André's Reflection Principle)

Xét bài toán đếm số đường đi đơn điệu trên lưới từ $(0, 0)$ đến $(n, n)$ chỉ đi sang phải `(1, 0)` hoặc đi lên `(0, 1)` sao cho **không bao giờ vượt lên trên đường chéo $y = x$** (tức không chạm đường thẳng $y = x + 1$):
1. Tổng số đường đi tự do từ $(0, 0)$ đến $(n, n)$ là $\binom{2n}{n}$.
2. Xét một **đường đi xấu** (có ít nhất một điểm chạm đường thẳng $y = x + 1$). Gọi $P$ là **điểm chạm đầu tiên** với $y = x + 1$.
3. **Phản xạ (đối xứng)** toàn bộ phần đường đi từ $(0, 0)$ đến $P$ qua đường thẳng $y = x + 1$: điểm xuất phát $(0, 0)$ biến thành $(-1, 1)$, mỗi bước sang phải thành bước đi lên và ngược lại!
4. Phần đường đi mới từ $(-1, 1)$ đến $(n, n)$ có đúng $n + 1$ bước sang phải và $n - 1$ bước đi lên — tạo thành một **song ánh** hoàn hảo giữa tập các đường đi xấu và tập tất cả $\binom{2n}{n + 1}$ đường đi từ $(-1, 1)$ đến $(n, n)$!

Suy ra số đường đi hợp lệ chính xác bằng:
$$C_n = \binom{2n}{n} - \binom{2n}{n + 1} = \frac{1}{n + 1}\binom{2n}{n}$$

---

## 7 Bài toán kinh điển có đáp án là Số Catalan $C_n$

1. **Dãy ngoặc đúng**: Số dãy ngoặc cân bằng gồm $n$ cặp ngoặc `(` và `)`.
2. **Cây nhị phân đầy đủ**: Số cây nhị phân có gốc khác nhau gồm $n$ đỉnh (hoặc $n + 1$ lá).
3. **Chia đa giác thành tam giác**: Số cách chia một đa giác lồi $(n + 2)$ đỉnh thành $n$ tam giác bằng $n - 1$ đường chéo không cắt nhau.
4. **Đường đi Dyck (Monotonic Lattice Paths)**: Số đường đi từ $(0, 0)$ đến $(n, n)$ không vượt quá đường chéo $y = x$.
5. **Đặt ngoặc cho tích $n + 1$ thừa số**: Số cách đặt dấu ngoặc cho biểu thức $a_0 \cdot a_1 \cdots a_n$ (nhân ma trận).
6. **Hoán vị tránh mẫu $231$** (Stack-sortable permutations): Số hoán vị độ dài $n$ có thể sắp xếp được bằng đúng 1 ngăn xếp.
7. **Nối $2n$ điểm trên đường tròn**: Số cách ghép cặp $2n$ điểm trên đường tròn thành $n$ dây cung **không cắt nhau**.

### Tổng quát hóa: Catalan có tiền tố mở sẵn ($k$ ngoặc mở dư)
Nếu bài toán yêu cầu đếm số cách hoàn thiện dãy ngoặc khi hiện đã có $k$ ngoặc mở chưa đóng và cần thêm $n$ cặp nữa (tổng $n$ bước lên và $n + k$ bước sang phải không vượt biên):
$$C(n, k) = \frac{k + 1}{n + k + 1}\binom{2n + k}{n}$$

---

## Cài đặt

### Phiên bản C++ (Tính $C_n \bmod p$ trong $O(1)$ sau $O(N)$ tiền xử lý)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

long long modpow(long long a, long long e) {
    long long r = 1;
    while (e > 0) {
        if (e & 1) r = r * a % MOD;
        a = a * a % MOD;
        e >>= 1;
    }
    return r;
}

struct Catalan {
    vector<long long> fact, inv_fact;

    Catalan(int max_n) : fact(2 * max_n + 2), inv_fact(2 * max_n + 2) {
        int lim = 2 * max_n + 1;
        fact[0] = 1;
        for (int i = 1; i <= lim; i++) fact[i] = fact[i - 1] * i % MOD;
        inv_fact[lim] = modpow(fact[lim], MOD - 2);
        for (int i = lim; i >= 1; i--) inv_fact[i - 1] = inv_fact[i] * i % MOD;
    }

    long long nCr(int n, int r) const {
        if (r < 0 || r > n) return 0;
        return fact[n] * inv_fact[r] % MOD * inv_fact[n - r] % MOD;
    }

    // Số Catalan thứ n: C_n = C(2n, n) / (n + 1) mod MOD
    long long get(int n) const {
        long long inv_n1 = inv_fact[n + 1] * fact[n] % MOD; // 1/(n+1) mod MOD
        return nCr(2 * n, n) * inv_n1 % MOD;
    }
};
```

### Phiên bản Python

```python
MOD = 10**9 + 7

def catalan_table(max_n: int, mod: int = MOD) -> list[int]:
    """Tính toàn bộ C_0 .. C_{max_n} modulo p trong O(max_n)."""
    inv = [0] * (max_n + 2)
    inv[1] = 1
    for i in range(2, max_n + 2):
        inv[i] = (mod - mod // i) * inv[mod % i] % mod

    C = [0] * (max_n + 1)
    C[0] = 1
    for n in range(1, max_n + 1):
        C[n] = C[n - 1] * 2 * (2 * n - 1) % mod * inv[n + 1] % mod
    return C
```

---

## Bài tập luyện tập

- [CSES - Bracket Sequences I](https://cses.fi/problemset/task/2064)
- [CSES - Bracket Sequences II (Catalan tổng quát)](https://cses.fi/problemset/task/2187)
- [SPOJ - SKYLINE](https://www.spoj.com/problems/SKYLINE/)
- [Codeforces - C. Safe Cracking / Catalan Trees](https://codeforces.com/problemset/problem/9/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Catalan Numbers](https://cp-algorithms.com/combinatorics/catalan-numbers.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
