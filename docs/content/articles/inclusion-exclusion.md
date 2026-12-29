# Nguyên Lý Bù Trừ (Inclusion–Exclusion Principle)

**Nguyên lý Bù trừ (Inclusion–Exclusion Principle — PIE)** là kỹ thuật đếm cực kỳ quyền năng giúp tính lực lượng của **hợp nhiều tập hợp** (hoặc số phần tử **không** thỏa mãn bất kỳ điều kiện cấm nào) bằng cách lần lượt cộng, trừ giao của các tập con.

---

## Phát biểu công thức

Cho $n$ tập hữu hạn $A_1, A_2, \dots, A_n$:
$$\left|\bigcup_{i=1}^{n} A_i\right| = \sum_{i} |A_i| - \sum_{i < j} |A_i \cap A_j| + \sum_{i < j < k} |A_i \cap A_j \cap A_k| - \dots + (-1)^{n-1} |A_1 \cap \dots \cap A_n|$$

Viết gọn dưới dạng tổng trên mọi tập con khác rỗng $S \subseteq \{1, \dots, n\}$:
$$\left|\bigcup_{i=1}^{n} A_i\right| = \sum_{\emptyset \ne S \subseteq \{1..n\}} (-1)^{|S| - 1} \left|\bigcap_{i \in S} A_i\right|$$

### Dạng phần bù (Hay dùng nhất trong lập trình thi đấu!)
Nếu $U$ là tập vũ trụ và $A_i$ là tập các cấu hình **vi phạm** điều kiện thứ $i$, thì số cấu hình **hợp lệ (không vi phạm bất kỳ điều kiện nào)** là:
$$\left|U \setminus \bigcup_{i=1}^{n} A_i\right| = \sum_{S \subseteq \{1..n\}} (-1)^{|S|} \left|\bigcap_{i \in S} A_i\right|$$
(quy ước giao rỗng là toàn tập $U$).

### Chứng minh ngắn gọn
Xét một phần tử $x$ bất kỳ thuộc đúng $k \ge 1$ tập hợp trong số $A_1, \dots, A_n$. Số lần $x$ được đếm trong vế phải của công thức hợp là:
$$\sum_{j=1}^{k} (-1)^{j - 1} \binom{k}{j} = 1 - \sum_{j=0}^{k} (-1)^j \binom{k}{j} = 1 - (1 - 1)^k = 1$$
Mọi phần tử thuộc ít nhất $1$ tập hợp đều được đếm **chính xác $1$ lần**!

---

## 3 Ứng dụng kinh điển của Nguyên lý Bù trừ

### 1. Đếm số lượng số trong $[1, R]$ nguyên tố cùng nhau với $N$
Phân tích $N$ ra các ước nguyên tố phân biệt $p_1, p_2, \dots, p_k$ (với $N \le 10^9$ chỉ có tối đa $k \le 9$ ước nguyên tố phân biệt!).
- Gọi $A_i$ là tập các bội số của $p_i$ trong $[1, R]$.
- Với mỗi tập con $S$ có tích $P = \prod_{i \in S} p_i$, lực lượng giao là $\left|\bigcap_{i \in S} A_i\right| = \left\lfloor \frac{R}{P} \right\rfloor$.
- Duyệt tất cả $2^k$ bitmask:
$$\text{Ans} = \sum_{S \subseteq \{1..k\}} (-1)^{|S|} \left\lfloor \frac{R}{\prod_{i \in S} p_i} \right\rfloor$$

### 2. Hoán vị mất trật tự (Derangements — $!n$)
Đếm số hoán vị độ dài $n$ sao cho **không có phần tử nào đứng đúng vị trí của nó** ($p_i \ne i\ \forall i$):
- Gọi $A_i$ là tập hoán vị có $p_i = i$. Giao của $k$ tập bất kỳ có kích thước $(n - k)!$.
- Theo công thức bù trừ:
$$!n = \sum_{k=0}^{n} (-1)^k \binom{n}{k} (n - k)! = n! \sum_{k=0}^{n} \frac{(-1)^k}{k!}$$
(hoặc dùng truy hồi $!n = (n - 1)(!(n-1) + !(n-2))$ trong $O(n)$!).

### 3. Nghịch đảo Möbius (Bù trừ trên ước số)
Khi tập $A_p$ là các bộ số chia hết cho $p$, hệ số $(-1)^{|S|}$ chính là **hàm Möbius $\mu(d)$**:
$$\mu(d) = \begin{cases} 1 & \text{nếu } d = 1 \\ (-1)^k & \text{nếu } d = p_1 p_2 \dots p_k \text{ (không chia hết cho bình phương)} \\ 0 & \text{nếu } d \text{ chia hết cho } p^2 \end{cases}$$
Ví dụ: số cặp $(x, y) \in [1, n]^2$ có $\gcd(x, y) = 1$ bằng $\sum_{d = 1}^{n} \mu(d) \left\lfloor \frac{n}{d} \right\rfloor^2$!

---

## Cài đặt

### Phiên bản C++ (Đếm số nguyên tố cùng nhau với $N$ trong $[1, R]$ + Derangements)

```cpp
#include <bits/stdc++.h>
using namespace std;

// Đếm số lượng x ∈ [1, R] sao cho gcd(x, N) == 1 — O(sqrt(N) + 2^omega(N))
long long count_coprime_up_to(long long R, long long N) {
    vector<long long> primes;
    long long tmp = N;
    for (long long p = 2; p * p <= tmp; p++) {
        if (tmp % p == 0) {
            primes.push_back(p);
            while (tmp % p == 0) tmp /= p;
        }
    }
    if (tmp > 1) primes.push_back(tmp);

    int k = (int)primes.size();
    long long ans = 0;
    for (int mask = 0; mask < (1 << k); mask++) {
        long long prod = 1;
        int bits = 0;
        for (int i = 0; i < k; i++) {
            if ((mask >> i) & 1) {
                prod *= primes[i];
                bits++;
            }
        }
        long long cnt = R / prod;
        if (bits % 2 == 0) ans += cnt;
        else ans -= cnt;
    }
    return ans;
}

// Tính bảng Derangements !0 .. !n modulo MOD trong O(n)
vector<long long> derangements(int n, long long mod = 1000000007) {
    vector<long long> d(max(2, n + 1), 0);
    d[0] = 1;
    d[1] = 0;
    for (int i = 2; i <= n; i++) {
        d[i] = (i - 1) * ((d[i - 1] + d[i - 2]) % mod) % mod;
    }
    d.resize(n + 1);
    return d;
}
```

### Phiên bản Python

```python
def count_coprime_up_to(R: int, N: int) -> int:
    primes = []
    tmp = N
    p = 2
    while p * p <= tmp:
        if tmp % p == 0:
            primes.append(p)
            while tmp % p == 0:
                tmp //= p
        p += 1
    if tmp > 1:
        primes.append(tmp)

    k = len(primes)
    ans = 0
    for mask in range(1 << k):
        prod = 1
        bits = 0
        for i in range(k):
            if (mask >> i) & 1:
                prod *= primes[i]
                bits += 1
        cnt = R // prod
        ans += cnt if bits % 2 == 0 else -cnt
    return ans

def derangements(n: int, mod: int = 10**9 + 7) -> list[int]:
    if n == 0:
        return [1]
    d = [0] * (n + 1)
    d[0], d[1] = 1, 0
    for i in range(2, n + 1):
        d[i] = (i - 1) * (d[i - 1] + d[i - 2]) % mod
    return d
```

---

## Bài tập luyện tập

- [CSES - Prime Multiples](https://cses.fi/problemset/task/2185)
- [CSES - Christmas Party (Derangements)](https://cses.fi/problemset/task/1717)
- [CSES - Counting Coprime Pairs (Möbius)](https://cses.fi/problemset/task/2417)
- [Codeforces - E. Devu and Flowers](https://codeforces.com/problemset/problem/451/E)
- [SPOJ - NGM2 (Another Game With Numbers)](https://www.spoj.com/problems/NGM2/)

---

## Tài liệu tham khảo

- [CP-Algorithms — The Inclusion-Exclusion Principle](https://cp-algorithms.com/combinatorics/inclusion-exclusion.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
