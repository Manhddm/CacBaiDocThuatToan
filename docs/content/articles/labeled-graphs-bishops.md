# Đếm Đồ Thị Có Nhãn & Xếp Quân Tượng (Bishops on a Chessboard)

Bài viết này trình bày hai bài toán đếm tổ hợp kết hợp Quy hoạch động kinh điển trên CP-Algorithms:
1. **Đếm số lượng đồ thị vô hướng có gán nhãn** (tổng quát, liên thông, và có đúng $k$ thành phần liên thông).
2. **Xếp $K$ quân tượng không ăn nhau trên bàn cờ $N \times N$** bằng kỹ thuật tách màu ô bàn cờ.

---

## Phần 1: Đếm Đồ Thị Vô Hướng Có Nhãn

Xét tập gồm $n$ đỉnh có nhãn $\{1, 2, \dots, n\}$ (đơn đồ thị vô hướng — không khuyên, không đa cạnh).

### 1. Tổng số đồ thị có nhãn $G_n$
Có đúng $\binom{n}{2} = \frac{n(n - 1)}{2}$ cặp đỉnh; mỗi cặp có thể có cạnh hoặc không:
$$G_n = 2^{\binom{n}{2}}$$

### 2. Số đồ thị có nhãn LIÊN THÔNG $C_n$ — $O(n^2)$
Để tính $C_n$, ta lấy tổng số đồ thị $G_n$ trừ đi số đồ thị **không liên thông**. Xét thành phần liên thông chứa **đỉnh $1$**: giả sử nó có kích thước $k$ ($1 \le k \le n - 1$).
- Có $\binom{n - 1}{k - 1}$ cách chọn $k - 1$ đỉnh còn lại cùng thành phần với đỉnh $1$.
- Có $C_k$ cách nối $k$ đỉnh đó thành một đồ thị liên thông.
- Có $G_{n - k}$ cách nối tùy ý $n - k$ đỉnh còn lại.

Do đó ta có công thức truy hồi tuyệt đẹp:
$$C_n = G_n - \sum_{k = 1}^{n - 1} \binom{n - 1}{k - 1} C_k \, G_{n - k}$$

### 3. Số đồ thị có nhãn gồm đúng $k$ thành phần liên thông $D(n, k)$ — $O(n^2 k)$
Tương tự, cố định kích thước $s$ của thành phần liên thông chứa đỉnh $1$ ($1 \le s \le n - k + 1$):
$$D(n, k) = \sum_{s = 1}^{n - k + 1} \binom{n - 1}{s - 1} C_s \, D(n - s, k - 1), \qquad D(0, 0) = 1$$

---

## Phần 2: Xếp $K$ Quân Tượng Không Ăn Nhau Trên Bàn Cờ $N \times N$

Cho bàn cờ kích thước $N \times N$. Hãy đếm số cách đặt $K$ quân **tượng (bishop)** lên bàn cờ sao cho **không có hai quân tượng nào ăn nhau** (tức không nằm trên cùng một đường chéo chính hoặc đường chéo phụ).

### Ý tưởng tách bàn cờ thành 2 màu độc lập (Đen & Trắng)
- Một quân tượng đứng ở ô màu **trắng** chỉ có thể ăn các ô màu trắng, **hoàn toàn độc lập** với các quân tượng đứng ở ô màu **đen**!
- Xoay bàn cờ $45^\circ$: các đường chéo cùng màu trở thành các hàng có độ dài tăng dần rồi giảm dần! Nếu ta sắp xếp các đường chéo theo **thứ tự độ dài không giảm**:
  - Đường chéo đen: độ dài $1, 1, 3, 3, 5, 5, \dots$ (có $N$ đường chéo).
  - Đường chéo trắng: độ dài $2, 2, 4, 4, \dots$ (có $N - 1$ đường chéo).
- Khi đã sắp xếp theo độ dài không giảm `len[i]`: mỗi khi đặt $j - 1$ quân tượng trên các đường chéo ngắn hơn trước đó, mỗi quân tượng chắn **đúng $1$ ô** trên đường chéo thứ $i$ hiện tại! Do đó trên đường chéo thứ $i$ còn lại đúng $\text{len}[i] - (j - 1)$ ô hợp lệ để đặt quân tượng thứ $j$!

Công thức DP cực kỳ gọn cho từng màu ($i$ là chỉ số đường chéo, $j$ là số quân tượng đã đặt):
$$dp[i][j] = dp[i - 1][j] + dp[i - 1][j - 1] \cdot \big(\text{len}[i] - j + 1\big)$$

Cuối cùng ghép hai màu lại:
$$\text{Ans}(N, K) = \sum_{j = 0}^{K} dp_{\text{đen}}[N][j] \cdot dp_{\text{trắng}}[N - 1][K - j]$$

Độ phức tạp: **$O(N \cdot K)$**!

---

## Cài đặt

### Phiên bản C++ (Đếm đồ thị liên thông + Xếp quân tượng $O(NK)$)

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

// 1. Đếm số đồ thị vô hướng có nhãn liên thông C[0..n] trong O(n^2)
vector<long long> count_connected_labeled_graphs(int n) {
    vector<vector<long long>> comb(n + 1, vector<long long>(n + 1, 0));
    for (int i = 0; i <= n; i++) {
        comb[i][0] = 1;
        for (int j = 1; j <= i; j++) {
            comb[i][j] = (comb[i - 1][j - 1] + comb[i - 1][j]) % MOD;
        }
    }

    vector<long long> G(n + 1), C(n + 1, 0);
    for (int i = 0; i <= n; i++) {
        G[i] = modpow(2, 1LL * i * (i - 1) / 2);
    }
    C[0] = 0;
    if (n >= 1) C[1] = 1;
    for (int i = 2; i <= n; i++) {
        long long bad = 0;
        for (int k = 1; k < i; k++) {
            long long term = comb[i - 1][k - 1] * C[k] % MOD * G[i - k] % MOD;
            bad = (bad + term) % MOD;
        }
        C[i] = (G[i] - bad + MOD) % MOD;
    }
    return C;
}

// 2. Đếm số cách xếp K quân tượng không ăn nhau trên bàn cờ N x N — O(N * K)
long long count_bishops(int N, int K) {
    if (K > 2 * N - 1) return 0;
    if (K == 0) return 1;

    auto solve_color = [&](const vector<int>& lens) {
        int m = (int)lens.size();
        vector<long long> dp(K + 1, 0);
        dp[0] = 1;
        for (int i = 0; i < m; i++) {
            for (int j = min(K, lens[i]); j >= 1; j--) {
                dp[j] = (dp[j] + dp[j - 1] * (lens[i] - j + 1)) % MOD;
            }
        }
        return dp;
    };

    vector<int> black_lens, white_lens;
    for (int d = 1; d <= 2 * N - 1; d++) {
        int len = (d <= N) ? d : (2 * N - d);
        if (d % 2 == 1) black_lens.push_back(len);
        else white_lens.push_back(len);
    }
    sort(black_lens.begin(), black_lens.end());
    sort(white_lens.begin(), white_lens.end());

    auto dp_b = solve_color(black_lens);
    auto dp_w = solve_color(white_lens);

    long long ans = 0;
    for (int j = 0; j <= K; j++) {
        ans = (ans + dp_b[j] * dp_w[K - j]) % MOD;
    }
    return ans;
}
```

### Phiên bản Python

```python
MOD = 10**9 + 7

def count_connected_labeled_graphs(n: int, mod: int = MOD) -> list[int]:
    comb = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        comb[i][0] = 1
        for j in range(1, i + 1):
            comb[i][j] = (comb[i - 1][j - 1] + comb[i - 1][j]) % mod

    G = [pow(2, i * (i - 1) // 2, mod) for i in range(n + 1)]
    C = [0] * (n + 1)
    if n >= 1:
        C[1] = 1
    for i in range(2, n + 1):
        bad = sum(comb[i - 1][k - 1] * C[k] % mod * G[i - k] % mod for k in range(1, i)) % mod
        C[i] = (G[i] - bad) % mod
    return C

def count_bishops(N: int, K: int, mod: int = MOD) -> int:
    if K > 2 * N - 1:
        return 0
    if K == 0:
        return 1

    def solve_color(lens: list[int]) -> list[int]:
        dp = [0] * (K + 1)
        dp[0] = 1
        for length in sorted(lens):
            for j in range(min(K, length), 0, -1):
                dp[j] = (dp[j] + dp[j - 1] * (length - j + 1)) % mod
        return dp

    black = [d if d <= N else 2 * N - d for d in range(1, 2 * N, 2)]
    white = [d if d <= N else 2 * N - d for d in range(2, 2 * N, 2)]
    dp_b = solve_color(black)
    dp_w = solve_color(white)
    return sum(dp_b[j] * dp_w[K - j] % mod for j in range(K + 1)) % mod
```

---

## Bài tập luyện tập

- [UVA 861 - Little Bishops](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=802)
- [SPOJ - CGRAPH / Counting Connected Graphs](https://www.spoj.com/)
- [AtCoder - ABC213G: Connectivity 2](https://atcoder.jp/contests/abc213/tasks/abc213_g)

---

## Tài liệu tham khảo

- [CP-Algorithms — Counting labeled graphs](https://cp-algorithms.com/combinatorics/counting_labeled_graphs.html)
- [CP-Algorithms — Placing Bishops on a Chessboard](https://cp-algorithms.com/combinatorics/bishops-on-chessboard.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
