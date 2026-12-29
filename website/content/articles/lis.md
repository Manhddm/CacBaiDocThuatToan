# Dãy Con Tăng Dài Nhất (Longest Increasing Subsequence — LIS)

Cho mảng $a[0 \dots n-1]$. Một **dãy con** (*subsequence*) thu được bằng cách xóa đi một số (có thể không xóa) phần tử mà vẫn giữ nguyên thứ tự tương đối ban đầu. Bài toán **LIS** yêu cầu tìm độ dài lớn nhất (và truy vết cụ thể) một dãy con **tăng nghiêm ngặt**:
$$a[i_1] < a[i_2] < \dots < a[i_k], \qquad 0 \le i_1 < i_2 < \dots < i_k < n$$

---

## Phương pháp 1: Quy hoạch động cơ bản — $O(n^2)$

Gọi $d[i]$ là độ dài của dãy con tăng dài nhất **kết thúc tại vị trí $i$**:
$$d[i] = 1 + \max_{\substack{0 \le j < i \\ a[j] < a[i]}} d[j]$$
(nếu không có $j$ nào thỏa mãn thì $d[i] = 1$). Kết quả là $\max_{0 \le i < n} d[i]$.

- **Thời gian**: $O(n^2)$ · **Bộ nhớ**: $O(n)$.

---

## Phương pháp 2: Quy hoạch động kết hợp Tìm kiếm nhị phân — $O(n \log n)$

Đây là một trong những kỹ thuật **hoán đổi hàm mục tiêu và tham số trạng thái** kinh điển nhất của DP:

Định nghĩa mảng $d[l]$ ($l = 0, 1, \dots, n$) là **giá trị nhỏ nhất có thể của phần tử kết thúc** của một dãy con tăng có độ dài đúng bằng $l$ (khởi tạo $d[0] = -\infty$, $d[1 \dots n] = +\infty$).

### Tính chất đơn điệu then chốt
Mảng $d$ **luôn tăng nghiêm ngặt**: $d[0] < d[1] < d[2] < \dots < d[n]$!
- Khi xét phần tử tiếp theo $a[i]$, ta muốn tìm độ dài $l$ lớn nhất sao cho $d[l - 1] < a[i] < d[l]$ để cải thiện $d[l] \leftarrow a[i]$.
- Vì mảng $d$ đã được sắp xếp tăng dần, vị trí $l$ chính là **`lower_bound(d.begin(), d.end(), a[i])`** (cho dãy tăng nghiêm ngặt `<`) hoặc **`upper_bound`** (cho dãy **không giảm** $\le$)!

### Truy vết dãy con LIS thực sự trong $O(n \log n)$
Lưu thêm hai mảng:
- `pos[l]`: chỉ số trong mảng gốc $a$ của phần tử đang tạo nên giá trị $d[l]$.
- `prev[i]`: chỉ số phần tử đứng ngay trước $a[i]$ trong dãy con tăng tối ưu kết thúc tại $i$ (bằng `pos[l - 1]`).
Cuối cùng lần ngược từ `pos[best_len]` theo `prev[]`!

---

## Phương pháp 3: Dùng Fenwick Tree / Segment Tree — $O(n \log n)$

Sau khi nén tọa độ mảng $a$ về $[1, n]$, ta tính trực tiếp $dp[i] = 1 + \max_{v < a[i]} \text{BIT}[v]$ rồi cập nhật $\text{BIT}[a[i]] \leftarrow \max(\text{BIT}[a[i]], dp[i])$.

**Ưu điểm lớn của cách này**: dễ dàng giải luôn các biến thể khó như:
- **Đếm số lượng dãy con tăng dài nhất** (mỗi nút Segment Tree lưu cặp `(độ dài max, số cách đạt độ dài đó)`).
- **Tìm dãy con tăng có tổng trọng số lớn nhất**.

---

## Định lý Dilworth (Ứng dụng bất ngờ của LIS)

> **Định lý Dilworth**: Số lượng **ít nhất** các dãy con **không tăng** ($\ge$) cần thiết để phân hoạch toàn bộ mảng $a$ **đúng bằng độ dài LIS tăng nghiêm ngặt ($<$)** của mảng $a$!

(Và ngược lại: số dãy con giảm nghiêm ngặt tối thiểu phủ toàn mảng đúng bằng độ dài dãy con không giảm dài nhất).

---

## Cài đặt

### Phiên bản C++ ($O(n \log n)$ kèm truy vết chính xác)

```cpp
#include <bits/stdc++.h>
using namespace std;

// Trả về danh sách các phần tử của một LIS (tăng nghiêm ngặt) trong O(n log n)
vector<int> lis_with_reconstruction(const vector<int>& a) {
    int n = (int)a.size();
    if (n == 0) return {};

    vector<int> tails;      // tails[l] = giá trị nhỏ nhất kết thúc dãy tăng độ dài l + 1
    vector<int> tail_idx;   // Chỉ số gốc tương ứng với tails[l]
    vector<int> prev_idx(n, -1);

    for (int i = 0; i < n; i++) {
        // Đổi lower_bound -> upper_bound nếu cần dãy KHÔNG GIẢM (<=)
        auto it = lower_bound(tails.begin(), tails.end(), a[i]);
        int l = (int)(it - tails.begin());
        if (it == tails.end()) {
            tails.push_back(a[i]);
            tail_idx.push_back(i);
        } else {
            *it = a[i];
            tail_idx[l] = i;
        }
        if (l > 0) prev_idx[i] = tail_idx[l - 1];
    }

    vector<int> seq;
    for (int cur = tail_idx.back(); cur != -1; cur = prev_idx[cur]) {
        seq.push_back(a[cur]);
    }
    reverse(seq.begin(), seq.end());
    return seq;
}
```

### Phiên bản Python

```python
from bisect import bisect_left

def lis_with_reconstruction(a: list[int]) -> list[int]:
    n = len(a)
    if n == 0:
        return []

    tails = []
    tail_idx = []
    prev_idx = [-1] * n

    for i, x in enumerate(a):
        # Dùng bisect_right nếu cần dãy không giảm (<=)
        l = bisect_left(tails, x)
        if l == len(tails):
            tails.append(x)
            tail_idx.append(i)
        else:
            tails[l] = x
            tail_idx[l] = i
        if l > 0:
            prev_idx[i] = tail_idx[l - 1]

    seq = []
    cur = tail_idx[-1]
    while cur != -1:
        seq.append(a[cur])
        cur = prev_idx[cur]
    seq.reverse()
    return seq
```

---

## Độ phức tạp

- **Thời gian**: $O(n \log n)$.
- **Bộ nhớ**: $O(n)$.

---

## Bài tập luyện tập

- [CSES - Increasing Subsequence](https://cses.fi/problemset/task/1145)
- [Library Checker - Longest Increasing Subsequence](https://judge.yosupo.jp/problem/longest_increasing_subsequence)
- [Codeforces - B. Bubble Sort Graph](https://codeforces.com/problemset/problem/340/D)
- [Codeforces - E. LIS of Sequence](https://codeforces.com/problemset/problem/486/E)
- [SPOJ - ELIS](https://www.spoj.com/problems/ELIS/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Longest increasing subsequence](https://cp-algorithms.com/sequences/longest_increasing_subsequence.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
