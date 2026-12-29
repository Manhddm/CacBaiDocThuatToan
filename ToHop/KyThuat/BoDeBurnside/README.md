# Bổ Đề Burnside & Định Lý Đếm Pólya

Khi đếm số cách tô màu một đối tượng có **tính đối xứng** — ví dụ tô $n$ hạt của một chiếc vòng cổ bằng $k$ màu sao cho hai vòng cổ **xoay** trùng nhau chỉ tính là một — ta không thể chỉ lấy $k^n / n$ vì các cấu hình có chu kỳ khác nhau bị đếm lặp với số lần khác nhau!

**Bổ đề Burnside** (*Burnside's Lemma*, còn gọi là *Bổ đề Cauchy–Frobenius*) và **Định lý Pólya** cung cấp công thức đại số tuyệt đẹp giải quyết trọn vẹn mọi bài toán đếm dưới tác động của nhóm đối xứng!

---

## Phát biểu Bổ đề Burnside

Cho một tập hữu hạn các cấu hình $X$ và một nhóm hữu hạn $G$ các phép biến đổi đối xứng tác động lên $X$. Hai cấu hình $x, y \in X$ được coi là **tương đương** (cùng một lớp quỹ đạo — *orbit*) nếu tồn tại phép biến đổi $g \in G$ sao cho $g(x) = y$.

Với mỗi phép biến đổi $g \in G$, gọi $\text{Fix}(g) = |\{x \in X : g(x) = x\}|$ là **số lượng cấu hình bất biến** dưới phép biến đổi $g$.

> **Bổ đề Burnside**: Số lượng cấu hình phân biệt (số lớp tương đương $|X / G|$) bằng **trung bình cộng của số điểm bất biến trên tất cả các phép biến đổi trong nhóm $G$**:
> $$|X / G| = \frac{1}{|G|} \sum_{g \in G} \text{Fix}(g)$$

---

## Định lý Đếm Pólya (Trường hợp tô $k$ màu)

Nếu mỗi phép biến đổi $g \in G$ là một **hoán vị** các vị trí của đối tượng, và ta tô màu mỗi vị trí bằng một trong $k$ màu:
- Một phép tô màu bất biến dưới $g$ **khi và chỉ khi** mọi vị trí thuộc cùng một **chu trình rời nhau** của hoán vị $g$ đều được tô **cùng một màu**!
- Gọi $c(g)$ là **số chu trình** của hoán vị $g$. Khi đó $\text{Fix}(g) = k^{c(g)}$, suy ra **Định lý Pólya**:
$$|X / G| = \frac{1}{|G|} \sum_{g \in G} k^{c(g)}$$

---

## Hai ví dụ kinh điển

### 1. Đếm vòng cổ (Necklace) — Chỉ xét phép xoay
Có $n$ hạt đặt trên đường tròn, tô bằng $k$ màu. Nhóm đối xứng là nhóm cyclic $C_n$ gồm $n$ phép xoay đi $r = 0, 1, \dots, n - 1$ bước.
- Phép xoay đi $r$ bước tách $n$ vị trí thành đúng **$\gcd(n, r)$ chu trình**!
- Theo Định lý Pólya:
$$\text{Necklaces}(n, k) = \frac{1}{n} \sum_{r = 0}^{n - 1} k^{\gcd(n, r)} = \frac{1}{n} \sum_{d \mid n} \varphi\!\left(\frac{n}{d}\right) k^d$$
(gộp các $r$ có cùng $\gcd(n, r) = d$ bằng hàm phi Euler $\varphi$, giúp tính ngay cả khi $n \le 10^9$ trong $O(\sqrt{n})$!).

### 2. Đếm vòng tay (Bracelet) — Xét cả phép xoay lẫn phép lật (phản xạ)
Nhóm đối xứng là nhóm nhị diện $D_n$ kích thước $|D_n| = 2n$, gồm $n$ phép xoay và $n$ phép lật:
- Nếu $n$ **lẻ**: mỗi phép lật đi qua $1$ đỉnh và trung điểm cạnh đối diện $\implies$ có $\frac{n + 1}{2}$ chu trình.
- Nếu $n$ **chẵn**: có $\frac{n}{2}$ phép lật đi qua $2$ đỉnh đối diện (có $\frac{n}{2} + 1$ chu trình) và $\frac{n}{2}$ phép lật không qua đỉnh nào (có $\frac{n}{2}$ chu trình).

$$\text{Bracelets}(n, k) = \frac{1}{2n}\left(\sum_{r=0}^{n-1} k^{\gcd(n, r)} + \begin{cases} n \cdot k^{(n+1)/2} & \text{nếu } n \text{ lẻ} \\ \frac{n}{2}\left(k^{n/2 + 1} + k^{n/2}\right) & \text{nếu } n \text{ chẵn} \end{cases}\right)$$

---

## Cài đặt

### Phiên bản C++ (Đếm vòng cổ & vòng tay modulo $10^9 + 7$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

long long modpow(long long a, long long e) {
    long long r = 1;
    a %= MOD;
    while (e > 0) {
        if (e & 1) r = r * a % MOD;
        a = a * a % MOD;
        e >>= 1;
    }
    return r;
}

// 1. Đếm vòng cổ (chỉ xoay) — O(n log n)
long long count_necklaces(int n, long long k) {
    long long sum = 0;
    for (int r = 0; r < n; r++) {
        sum = (sum + modpow(k, std::gcd(n, r))) % MOD;
    }
    return sum * modpow(n, MOD - 2) % MOD;
}

// 2. Đếm vòng tay (cả xoay lẫn lật) — O(n log n)
long long count_bracelets(int n, long long k) {
    long long sum = 0;
    for (int r = 0; r < n; r++) {
        sum = (sum + modpow(k, std::gcd(n, r))) % MOD;
    }
    if (n % 2 == 1) {
        sum = (sum + n * modpow(k, (n + 1) / 2)) % MOD;
    } else {
        long long half = n / 2;
        sum = (sum + half * (modpow(k, half + 1) + modpow(k, half) % MOD)) % MOD;
    }
    return sum * modpow(2LL * n, MOD - 2) % MOD;
}
```

### Phiên bản Python (Dùng hàm $\varphi$ cho $n$ lớn đến $10^{12}$)

```python
MOD = 10**9 + 7

def euler_phi(n: int) -> int:
    res = n
    p = 2
    while p * p <= n:
        if n % p == 0:
            while n % p == 0:
                n //= p
            res -= res // p
        p += 1
    if n > 1:
        res -= res // n
    return res

def count_necklaces_fast(n: int, k: int, mod: int = MOD) -> int:
    """Đếm vòng cổ n hạt, k màu trong O(sqrt(n) log n) bằng hàm phi Euler."""
    total = 0
    d = 1
    while d * d <= n:
        if n % d == 0:
            total = (total + euler_phi(n // d) * pow(k, d, mod)) % mod
            if d * d != n:
                other = n // d
                total = (total + euler_phi(n // other) * pow(k, other, mod)) % mod
        d += 1
    return total * pow(n, mod - 2, mod) % mod
```

---

## Bài tập luyện tập

- [CSES - Counting Necklaces](https://cses.fi/problemset/task/2209)
- [CSES - Counting Grids (Xoay lưới $n \times n$)](https://cses.fi/problemset/task/2210)
- [SPOJ - TRANSP (Transposing is Fun)](https://www.spoj.com/problems/TRANSP/)
- [UVA 10601 - Cubes](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1542)

---

## Tài liệu tham khảo

- [CP-Algorithms — Burnside's lemma / Pólya enumeration theorem](https://cp-algorithms.com/combinatorics/burnside.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
