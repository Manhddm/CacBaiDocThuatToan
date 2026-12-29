# Nhập Môn Quy Hoạch Động (Introduction to Dynamic Programming)

**Quy hoạch động (Dynamic Programming — DP)** là một trong những kỹ thuật thiết kế thuật toán quan trọng và mạnh mẽ nhất trong khoa học máy tính lẫn lập trình thi đấu.

Ý tưởng cốt lõi của DP rất trực quan: thay vì giải lặp đi lặp lại cùng một bài toán con nhiều lần như đệ quy ngây thơ (tốn thời gian hàm mũ), ta **lưu kết quả của từng bài toán con** lại để tái sử dụng, giảm độ phức tạp xuống đa thức!

---

## Hai điều kiện để bài toán giải được bằng Quy hoạch động

1. **Cấu trúc con tối ưu (Optimal Substructure)**: Lời giải tối ưu của bài toán lớn có thể xây dựng trực tiếp từ lời giải tối ưu của các bài toán con nhỏ hơn.
2. **Bài toán con gối nhau (Overlapping Subproblems)**: Trong quá trình đệ quy, cùng một trạng thái bài toán con bị gọi lại rất nhiều lần.

### 4 bước thiết kế một lời giải DP chuẩn mực
1. **Định nghĩa trạng thái (State)**: Chọn tập tham số tối thiểu mô tả đầy đủ một bài toán con (ví dụ $dp[i]$ là chi phí nhỏ nhất để đi tới bậc thang thứ $i$).
2. **Công thức truy hồi (Transition)**: Biểu diễn $dp[\text{state}]$ theo các trạng thái nhỏ hơn đã biết.
3. **Trạng thái cơ sở (Base Cases)**: Xác định giá trị khởi tạo ban đầu (ví dụ $dp[0] = 0$).
4. **Thứ tự tính toán (Evaluation Order)**: Đảm bảo mọi trạng thái phụ thuộc đều đã được tính trước trạng thái hiện tại (tức đồ thị phụ thuộc phải là một **DAG**!).

---

## Hai cách cài đặt: Top-Down (Đệ quy có nhớ) vs. Bottom-Up (Lập bảng)

Xét bài toán kinh điển **Đổi tiền (Coin Change)**: cho $k$ mệnh giá đồng xu $c_1, \dots, c_k$, tìm số đồng xu ít nhất để tạo thành tổng $S$:
$$dp[x] = 1 + \min_{c_j \le x} dp[x - c_j], \qquad dp[0] = 0$$

### 1. Top-Down (Memoization — Đệ quy có nhớ)
- Viết hàm đệ quy tự nhiên theo công thức toán học và lưu kết quả vào mảng `memo[]`.
- **Ưu điểm**: Chỉ tính các trạng thái thực sự truy cập tới; không cần tự suy nghĩ thứ tự vòng lặp.
- **Nhược điểm**: Có chi phí gọi hàm đệ quy và nguy cơ tràn ngăn xếp (*stack overflow*).

### 2. Bottom-Up (Tabulation — Khử đệ quy)
- Dùng vòng lặp điền dần bảng `dp[]` từ bài toán cơ sở lên bài toán lớn.
- **Ưu điểm**: Tốc độ nhanh hơn, không lo tràn stack, và **dễ dàng tối ưu bộ nhớ** (rolling array — chỉ giữ 1 hoặc 2 hàng trước đó!).

### Hai kiểu chuyển trạng thái trong Bottom-Up
- **Pull DP (Kéo)**: Tính `dp[i]` bằng cách nhìn lại các trạng thái trước đó `dp[j]`.
- **Push DP (Đẩy)**: Từ `dp[i]` đã biết, cập nhật sang các trạng thái tương lai `dp[i + c]`. (Rất hữu ích trong DP xác suất, DP đếm trên DAG, và DP trạng thái bitmask!).

---

## Cài đặt minh họa (Coin Change + Truy vết lời giải)

### Phiên bản C++ (Cả Top-Down và Bottom-Up có truy vết)

```cpp
#include <bits/stdc++.h>
using namespace std;

const int INF = 1e9;

// 1. Top-Down (Memoization)
int solve_topdown(int x, const vector<int>& coins, vector<int>& memo) {
    if (x == 0) return 0;
    if (x < 0) return INF;
    if (memo[x] != -1) return memo[x];

    int best = INF;
    for (int c : coins) {
        best = min(best, solve_topdown(x - c, coins, memo) + 1);
    }
    return memo[x] = best;
}

// 2. Bottom-Up (Tabulation) + Truy vết danh sách đồng xu đã chọn
pair<int, vector<int>> solve_bottomup(int S, const vector<int>& coins) {
    vector<int> dp(S + 1, INF), choice(S + 1, -1);
    dp[0] = 0;

    for (int x = 1; x <= S; x++) {
        for (int c : coins) {
            if (x >= c && dp[x - c] + 1 < dp[x]) {
                dp[x] = dp[x - c] + 1;
                choice[x] = c;
            }
        }
    }

    if (dp[S] >= INF) return {-1, {}};

    vector<int> used;
    for (int cur = S; cur > 0; cur -= choice[cur]) {
        used.push_back(choice[cur]);
    }
    return {dp[S], used};
}
```

### Phiên bản Python

```python
from functools import lru_cache

def coin_change_bottomup(S: int, coins: list[int]) -> tuple[int, list[int]]:
    INF = 10**9
    dp = [INF] * (S + 1)
    choice = [-1] * (S + 1)
    dp[0] = 0

    for x in range(1, S + 1):
        for c in coins:
            if x >= c and dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
                choice[x] = c

    if dp[S] >= INF:
        return -1, []

    used = []
    cur = S
    while cur > 0:
        used.append(choice[cur])
        cur -= choice[cur]
    return dp[S], used

def coin_change_topdown(S: int, coins: tuple[int, ...]) -> int:
    INF = 10**9

    @lru_cache(maxsize=None)
    def f(x: int) -> int:
        if x == 0:
            return 0
        if x < 0:
            return INF
        return min((f(x - c) + 1 for c in coins), default=INF)

    ans = f(S)
    return -1 if ans >= INF else ans
```

---

## Các nhóm Quy hoạch động phổ biến trong lập trình thi đấu

| Nhóm DP | Đặc trưng trạng thái | Bài toán tiêu biểu |
|---|---|---|
| DP tuyến tính & lưới | `dp[i]` hoặc `dp[r][c]` | Coin Change, Grid Paths, Edit Distance |
| DP cái túi (Knapsack) | `dp[i][w]` | 0-1 Knapsack, Subset Sum |
| DP đoạn (Range / Interval DP) | `dp[l][r]` | Nhân chuỗi ma trận, Xóa xâu đối xứng |
| DP trên cây (Tree DP) | `dp[u][state]` | Tập độc lập lớn nhất trên cây, Rerooting DP |
| DP trạng thái (Bitmask DP) | `dp[mask][u]` | Người du lịch (TSP), Phân hoạch tập hợp |
| DP chữ số (Digit DP) | `dp[pos][tight][sum]` | Đếm số trong $[L, R]$ thỏa điều kiện chữ số |

---

## Bài tập luyện tập

- [AtCoder - Educational DP Contest (Bộ 26 bài kinh điển A–Z)](https://atcoder.jp/contests/dp/tasks)
- [CSES - Dice Combinations](https://cses.fi/problemset/task/1633)
- [CSES - Minimizing Coins](https://cses.fi/problemset/task/1634)
- [CSES - Coin Combinations I & II](https://cses.fi/problemset/task/1635)
- [CSES - Grid Paths](https://cses.fi/problemset/task/1638)

---

## Tài liệu tham khảo

- [CP-Algorithms — Introduction to Dynamic Programming](https://cp-algorithms.com/dynamic_programming/intro-to-dp.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
