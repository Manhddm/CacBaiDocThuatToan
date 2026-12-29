# Ma Trận Con Toàn Số 0 Lớn Nhất (Largest Zero Submatrix)

Cho một ma trận nhị phân $A$ kích thước $n \times m$ gồm các số `0` và `1`. Hãy tìm **diện tích lớn nhất của một hình chữ nhật con** nằm trong $A$ mà **tất cả các ô bên trong đều bằng `0`**.

Thuật toán kết hợp **Quy hoạch động độ cao cột** và **Ngăn xếp đơn điệu (Monotonic Stack)** giải quyết bài toán này trong thời gian tối ưu tuyến tính theo số ô của ma trận: **$O(n \cdot m)$**!

---

## Ý tưởng thuật toán — $O(n \cdot m)$

Duyệt lần lượt từng hàng $i$ từ $0$ đến $n - 1$, coi hàng $i$ là **đáy dưới** của hình chữ nhật con.

### Bước 1: Quy hoạch động chiều cao cột toàn số 0 (`h[j]`)
Với mỗi cột $j \in [0, m - 1]$, gọi $h[j]$ là số lượng ô `0` liên tiếp tính từ ô $(i, j)$ đi thẳng lên phía trên (hay lưu vị trí hàng gần nhất $d[j]$ chứa số `1`, khi đó chiều cao là $i - d[j]$):
$$h[j] = \begin{cases} 0 & \text{nếu } A[i][j] = 1 \\ h_{\text{cũ}}[j] + 1 & \text{nếu } A[i][j] = 0 \end{cases}$$

Lúc này bài toán trên hàng $i$ quy về bài toán kinh điển: **Hình chữ nhật lớn nhất trong biểu đồ cột (Largest Rectangle in Histogram)** gồm $m$ cột có chiều cao $h[0], h[1], \dots, h[m - 1]$!

### Bước 2: Dùng Ngăn xếp đơn điệu giải Histogram trong $O(m)$
Với mỗi cột $j$, nếu hình chữ nhật nhận chính chiều cao $h[j]$ làm cạnh đứng, ta cần mở rộng sang trái và sang phải tối đa đến vị trí đầu tiên có chiều cao **nhỏ hơn hẳn** $h[j]$:
- `L[j]`: chỉ số cột lớn nhất $< j$ có $h[L[j]] < h[j]$ (hoặc $-1$ nếu không có).
- `R[j]`: chỉ số cột nhỏ nhất $> j$ có $h[R[j]] < h[j]$ (hoặc $m$ nếu không có).

Diện tích hình chữ nhật lớn nhất tựa trên cột $j$ là:
$$\text{Area}_j = h[j] \cdot \big(R[j] - L[j] - 1\big)$$

Ta tính mảng `L[]` và `R[]` chỉ trong **$O(m)$** bằng **ngăn xếp đơn điệu tăng**: mỗi cột vào ngăn xếp đúng $1$ lần và ra khỏi ngăn xếp tối đa $1$ lần!

---

## Cài đặt

### Phiên bản C++ ($O(n \cdot m)$ thời gian, $O(m)$ bộ nhớ phụ)

```cpp
#include <bits/stdc++.h>
using namespace std;

// Tìm diện tích hình chữ nhật toàn số 0 lớn nhất trong ma trận a[n][m]
int largest_zero_submatrix(const vector<vector<int>>& a) {
    int n = (int)a.size();
    if (n == 0) return 0;
    int m = (int)a[0].size();

    vector<int> h(m, 0), L(m), R(m);
    vector<int> st;
    st.reserve(m);
    int ans = 0;

    for (int i = 0; i < n; i++) {
        // 1. Cập nhật chiều cao cột toàn số 0 kết thúc ở hàng i
        for (int j = 0; j < m; j++) {
            h[j] = (a[i][j] == 0) ? (h[j] + 1) : 0;
        }

        // 2. Tìm biên trái L[j] gần nhất có h < h[j]
        st.clear();
        for (int j = 0; j < m; j++) {
            while (!st.empty() && h[st.back()] >= h[j]) st.pop_back();
            L[j] = st.empty() ? -1 : st.back();
            st.push_back(j);
        }

        // 3. Tìm biên phải R[j] gần nhất có h < h[j]
        st.clear();
        for (int j = m - 1; j >= 0; j--) {
            while (!st.empty() && h[st.back()] >= h[j]) st.pop_back();
            R[j] = st.empty() ? m : st.back();
            st.push_back(j);
        }

        // 4. Cập nhật diện tích lớn nhất
        for (int j = 0; j < m; j++) {
            ans = max(ans, h[j] * (R[j] - L[j] - 1));
        }
    }
    return ans;
}
```

### Phiên bản Python (1 lượt ngăn xếp cho mỗi hàng — gọn & nhanh)

```python
def largest_zero_submatrix(grid: list[list[int]]) -> int:
    if not grid or not grid[0]:
        return 0
    m = len(grid[0])
    h = [0] * (m + 1)  # Thêm cột lính canh chiều cao 0 ở cuối
    ans = 0

    for row in grid:
        for j in range(m):
            h[j] = h[j] + 1 if row[j] == 0 else 0

        stack = []  # Lưu chỉ số các cột có h tăng dần
        for j in range(m + 1):
            while stack and h[stack[-1]] > h[j]:
                height = h[stack.pop()]
                left = stack[-1] if stack else -1
                width = j - left - 1
                area = height * width
                if area > ans:
                    ans = area
            stack.append(j)

    return ans
```

---

## Biến thể hay gặp

1. **Hình vuông toàn số 0 lớn nhất**: Đơn giản hơn nhiều bằng DP trực tiếp:
   $$dp[i][j] = 1 + \min\big(dp[i-1][j],\ dp[i][j-1],\ dp[i-1][j-1]\big) \quad \text{nếu } A[i][j] = 0$$
2. **Đếm TỔNG SỐ hình chữ nhật con toàn số 0**: Trên cùng ngăn xếp đơn điệu ở hàng $i$, duy trì `sum_rect[j] = sum_rect[L[j]] + h[j] * (j - L[j])` — cộng dồn trên mọi ô $(i, j)$ cho ra tổng số hình chữ nhật toàn `0` chỉ trong **$O(n \cdot m)$**!

---

## Độ phức tạp

- **Thời gian**: $O(n \cdot m)$.
- **Bộ nhớ phụ**: $O(m)$ (chỉ lưu 1 hàng độ cao và ngăn xếp).

---

## Bài tập luyện tập

- [SPOJ - HISTOGRA (Largest Rectangle in a Histogram)](https://www.spoj.com/problems/HISTOGRA/)
- [CSES - Advertisement](https://cses.fi/problemset/task/1142)
- [CSES - Maximum Building I](https://cses.fi/problemset/task/1147)
- [Codeforces - C. Matrix / Largest Submatrix](https://codeforces.com/problemset/problem/375/B)

---

## Tài liệu tham khảo

- [CP-Algorithms — Finding the largest zero submatrix](https://cp-algorithms.com/dynamic_programming/zero_matrix.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
