# QHĐ Trạng Thái Viền (Dynamic Programming on Broken Profile)

**Quy hoạch động trạng thái viền** (*Broken Profile DP*, hay *Profile DP*) là kỹ thuật giải các bài toán **đếm cách lát gạch (tiling)** hoặc tối ưu cấu hình trên lưới $N \times M$ trong đó một chiều rất nhỏ (ví dụ $N \le 12$) còn chiều kia có thể rất lớn ($M \le 1000$, thậm chí $M \le 10^{18}$ khi kết hợp lũy thừa ma trận!).

---

## Bài toán kinh điển: Lát gạch Domino ("Parquet")

Cho bảng lưới kích thước $N \times M$. Hãy đếm số cách lát kín toàn bộ bảng bằng các quân domino kích thước $1 \times 2$ (đặt ngang hoặc dọc) không chồng lên nhau.

---

## Cách 1: Chuyển trạng thái theo từng cột — $O(M \cdot 3^N)$

Xét từng cột $j$ từ $0$ đến $M - 1$. Gọi **viền (profile)** `mask` độ dài $N$ bit là trạng thái của cột $j$:
- Bit thứ $i$ bằng `1`: ô $(i, j)$ **đã bị phủ** bởi một viên domino nằm ngang thò sang từ cột $j - 1$.
- Bit thứ $i$ bằng `0`: ô $(i, j)$ **còn trống** và cần được lấp kín ở cột $j$.

Gọi $dp[j][\text{mask}]$ là số cách lát kín hoàn toàn các cột $0, 1, \dots, j-1$ sao cho cột $j$ có trạng thái `mask`.
- Cơ sở: $dp[0][0] = 1$.
- Đáp án: $dp[M][0]$ (sau khi lát xong cột $M - 1$, không có viên domino nào thò ra khỏi biên phải!).
- Từ một `mask` ở cột $j$, ta dùng đệ quy backtrack lấp hết các ô trống `0` của cột $j$:
  - Hoặc đặt domino **ngang** tại ô $(i, j)$ $\implies$ bật bit $i$ của `next_mask` ở cột $j + 1$.
  - Hoặc nếu cả ô $(i, j)$ và $(i + 1, j)$ đều trống $\implies$ đặt domino **dọc** chiếm 2 ô này (không thò sang cột $j + 1$).

---

## Cách 2: Broken Profile (Chuyển từng Ô một!) — $O(N \cdot M \cdot 2^N)$

Thay vì xử lý cả một cột cùng lúc (tốn $O(3^N)$ chuyển trạng thái), kỹ thuật **Broken Profile** duyệt **từng ô $(i, j)$ một** (từ trên xuống dưới trong cột $j$, rồi sang cột $j + 1$).

Lúc này, ranh giới giữa phần đã lát và phần chưa lát tạo thành một **"đường viền gãy" (broken profile)** gồm đúng $N$ ô nằm ngay trước mặt con trỏ $(i, j)$:
- Các ô $(i, j), (i+1, j), \dots, (N-1, j)$ thuộc cột hiện tại $j$, và
- Các ô $(0, j+1), \dots, (i-1, j+1)$ đã được quyết định cho cột kế tiếp $j + 1$.

Tại mỗi ô $(i, j)$ với trạng thái viền `mask` ($2^N$ trạng thái), chỉ có **tối đa 2 lựa chọn chuyển trạng thái $O(1)$**:
1. Nếu bit $i$ đã bật (`mask & (1 << i)`): ô $(i, j)$ đã được phủ sẵn! Ta chỉ việc tắt bit $i$ đi (chuyển sang ô tiếp theo): `next_mask = mask ^ (1 << i)`.
2. Nếu bit $i$ đang bằng `0` (ô $(i, j)$ trống):
   - **Đặt domino ngang** sang $(i, j + 1)$: bật bit $i$ (`next_mask = mask | (1 << i)`).
   - **Đặt domino dọc** xuống $(i + 1, j)$ (nếu $i + 1 < N$ và bit $i + 1$ đang bằng `0`): bật bit $i + 1$ (`next_mask = mask | (1 << (i + 1))`).

Độ phức tạp giảm mạnh xuống chỉ còn **$O(N \cdot M \cdot 2^N)$** và cài đặt không cần bất kỳ hàm đệ quy nào!

---

## Cài đặt

### Phiên bản C++ (Broken Profile DP — $O(N \cdot M \cdot 2^N)$, modulo $10^9 + 7$)

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

// Đếm số cách lát kín lưới n x m bằng domino 1x2 (luôn để n <= m để 2^n nhỏ nhất)
long long count_domino_tilings(int n, int m) {
    if ((1LL * n * m) % 2 != 0) return 0;
    if (n > m) swap(n, m);

    int total_masks = 1 << n;
    vector<long long> dp(total_masks, 0), ndp(total_masks, 0);
    dp[0] = 1;

    for (int col = 0; col < m; col++) {
        for (int row = 0; row < n; row++) {
            fill(ndp.begin(), ndp.end(), 0);
            for (int mask = 0; mask < total_masks; mask++) {
                long long ways = dp[mask];
                if (ways == 0) continue;

                if (mask & (1 << row)) {
                    // Ô (row, col) đã được phủ từ cột trước -> bỏ qua
                    int nmask = mask ^ (1 << row);
                    ndp[nmask] = (ndp[nmask] + ways) % MOD;
                } else {
                    // Lựa chọn 1: Đặt domino nằm ngang (phủ ô (row, col) và (row, col+1))
                    int nmask_h = mask | (1 << row);
                    ndp[nmask_h] = (ndp[nmask_h] + ways) % MOD;

                    // Lựa chọn 2: Đặt domino thẳng đứng (phủ (row, col) và (row+1, col))
                    if (row + 1 < n && !(mask & (1 << (row + 1)))) {
                        int nmask_v = mask | (1 << (row + 1));
                        ndp[nmask_v] = (ndp[nmask_v] + ways) % MOD;
                    }
                }
            }
            dp.swap(ndp);
        }
    }
    return dp[0];
}
```

### Phiên bản Python

```python
MOD = 10**9 + 7

def count_domino_tilings(n: int, m: int) -> int:
    if (n * m) % 2 != 0:
        return 0
    if n > m:
        n, m = m, n

    total = 1 << n
    dp = [0] * total
    dp[0] = 1

    for _ in range(m):
        for row in range(n):
            ndp = [0] * total
            bit = 1 << row
            next_bit = 1 << (row + 1)
            for mask, ways in enumerate(dp):
                if ways == 0:
                    continue
                if mask & bit:
                    nmask = mask ^ bit
                    ndp[nmask] = (ndp[nmask] + ways) % MOD
                else:
                    nmask_h = mask | bit
                    ndp[nmask_h] = (ndp[nmask_h] + ways) % MOD
                    if row + 1 < n and not (mask & next_bit):
                        nmask_v = mask | next_bit
                        ndp[nmask_v] = (ndp[nmask_v] + ways) % MOD
            dp = ndp

    return dp[0]
```

---

## Khi $M$ cực lớn ($M \le 10^{18}$) và $N$ nhỏ ($N \le 7$)

Ta xây dựng **ma trận chuyển cột** $T$ kích thước $2^N \times 2^N$ (trong đó $T[mask_1][mask_2]$ là số cách chuyển từ trạng thái cột `mask1` sang `mask2` sau đúng 1 cột), rồi tính $T^M$ bằng **lũy thừa ma trận** trong $O(8^N \log M)$! Đáp án chính là $(T^M)[0][0]$.

---

## Độ phức tạp

- **Broken Profile DP**: thời gian $O(N \cdot M \cdot 2^N)$, bộ nhớ $O(2^N)$.

---

## Bài tập luyện tập

- [CSES - Counting Tilings](https://cses.fi/problemset/task/2181)
- [SPOJ - M3TILE (L-Tromino / Domino Tiling)](https://www.spoj.com/problems/M3TILE/)
- [UVA 11270 - Tiling Dominoes](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=2245)
- [Codeforces - E. Dominoes / Broken Profile](https://codeforces.com/problemset/problem/1060/F)

---

## Tài liệu tham khảo

- [CP-Algorithms — Dynamic Programming on Broken Profile. Problem "Parquet"](https://cp-algorithms.com/dynamic_programming/profile-dynamics.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
