# Dãy Ngoặc Cân Bằng (Balanced Bracket Sequences)

Một **dãy ngoặc cân bằng (dãy ngoặc đúng)** độ dài $2n$ là một xâu gồm $n$ dấu ngoặc mở `(` và $n$ dấu ngoặc đóng `)` sao cho:
1. Tại mọi tiền tố của xâu, số lượng `(` luôn **lớn hơn hoặc bằng** số lượng `)` (độ sâu `depth >= 0`).
2. Tổng số `(` và `)` bằng nhau (`depth == 0` ở cuối xâu).

Bài viết này giải quyết 3 bài toán kinh điển trên dãy ngoặc cân bằng:
1. **Tìm dãy ngoặc đúng kế tiếp theo thứ tự từ điển** trong $O(n)$.
2. **Tìm dãy ngoặc đúng thứ $k$ theo thứ tự từ điển** (với 1 loại ngoặc và với $t$ loại ngoặc `()`, `[]`, `{}`).
3. **Tìm thứ tự từ điển của một dãy ngoặc đúng cho trước**.

---

## 1. Tìm dãy ngoặc đúng kế tiếp theo thứ tự từ điển — $O(n)$

Quy ước thứ tự ký tự `'(' < ')'`. Để tìm dãy ngoặc lớn hơn kế tiếp của xâu $s$ độ dài $2n$:
1. Duyệt ngược từ cuối xâu về đầu xâu, đếm số ngoặc mở `open` và ngoặc đóng `close` ở hậu tố.
2. Tìm vị trí **phải nhất** $i$ thỏa mãn đồng thời:
   - $s[i] = \text{'('}$ (ta có thể tăng ký tự này thành `')'`), **và**
   - Sau khi đổi $s[i]$ thành `')'`, độ sâu tại $i$ vẫn không âm (tức `depth_before_i > 0`, hay tương đương `open < close` ở hậu tố!).
3. Nếu không tìm thấy vị trí $i$ nào $\implies$ `s` đã là dãy ngoặc lớn nhất (`()()...()`).
4. Đổi `s[i] = ')'`, giữ nguyên tiền tố `s[0..i-1]`, và điền phần đuôi nhỏ nhất có thể theo thứ tự từ điển: đặt toàn bộ ngoặc mở `(` còn lại lên trước, sau đó đặt toàn bộ ngoặc đóng `)` còn lại ở cuối!

---

## 2. Tìm dãy ngoặc đúng thứ $k$ theo thứ tự từ điển — $O(n^2)$

Dựng bảng quy hoạch động `d[i][j]` = **số lượng dãy ngoặc hợp lệ độ dài $i$ có độ cân bằng hiện tại là $j$** (tức độ sâu `j` cần hạ về `0` sau $i$ ký tự):
$$d[0][0] = 1, \qquad d[i][j] = d[i - 1][j - 1] + d[i - 1][j + 1]$$
(nếu có $t$ loại ngoặc khác nhau — ví dụ `()` và `[]` — thì mỗi cặp ngoặc mở thêm 1 nhân tử $t$ khi đếm, và cần ngăn xếp lưu loại ngoặc đang mở!).

### Xây dựng từng ký tự từ trái sang phải (1 loại ngoặc)
Bắt đầu với `depth = 0`, vị trí $i$ từ $0$ đến $2n - 1$ (còn lại `rem = 2n - 1 - i` ký tự sau $i$):
- Số dãy ngoặc hợp lệ nếu ta đặt `'('` tại vị trí $i$ là `cnt = (depth + 1 <= n) ? d[rem][depth + 1] : 0`.
- Nếu `k < cnt`: ký tự thứ $i$ chắc chắn là `'('`, tăng `depth++`.
- Ngược lại: trừ `k -= cnt`, ký tự thứ $i$ chắc chắn là `')'`, giảm `depth--`.

---

## Cài đặt

### Phiên bản C++ (`next_balanced_sequence` $O(n)$ & `kth_balanced_sequence` $O(n^2)$)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Tìm dãy ngoặc đúng kế tiếp theo thứ tự từ điển — O(n)
bool next_balanced_sequence(string& s) {
    int n = (int)s.size();
    int depth = 0;
    for (int i = n - 1; i >= 0; i--) {
        if (s[i] == '(') depth--;
        else depth++;

        // Lúc này depth = (số ')' - số '(') ở hậu tố s[i..n-1]
        // Vì tổng cân bằng toàn xâu = 0, độ sâu trước i đúng bằng (depth + 1) khi s[i] == '('
        if (s[i] == '(' && depth > 0) {
            depth--; // Đổi s[i] thành ')' làm giảm (close - open) ở hậu tố, tăng độ sâu trước i
            int open_rem = (n - i - 1 - depth) / 2;
            int close_rem = n - i - 1 - open_rem;
            s = s.substr(0, i) + ')' + string(open_rem, '(') + string(close_rem, ')');
            return true;
        }
    }
    return false;
}

// 2. Tìm dãy ngoặc đúng thứ k (0-indexed) gồm n cặp ngoặc — O(n^2)
string kth_balanced_sequence(int n, long long k) {
    // d[len][bal] = số cách hoàn thành len ký tự với độ sâu bắt đầu là bal
    vector<vector<long long>> d(2 * n + 1, vector<long long>(n + 2, 0));
    d[0][0] = 1;
    for (int i = 1; i <= 2 * n; i++) {
        for (int j = 0; j <= n; j++) {
            if (j > 0) d[i][j] += d[i - 1][j - 1];
            d[i][j] += d[i - 1][j + 1];
        }
    }

    if (k >= d[2 * n][0]) return ""; // Không tồn tại
    string ans;
    int depth = 0;
    for (int i = 0; i < 2 * n; i++) {
        int rem = 2 * n - 1 - i;
        long long ways_open = (depth + 1 <= n) ? d[rem][depth + 1] : 0;
        if (k < ways_open) {
            ans.push_back('(');
            depth++;
        } else {
            k -= ways_open;
            ans.push_back(')');
            depth--;
        }
    }
    return ans;
}
```

### Phiên bản Python

```python
def next_balanced_sequence(s: str) -> str | None:
    n = len(s)
    depth = 0
    for i in range(n - 1, -1, -1):
        depth += -1 if s[i] == "(" else 1
        if s[i] == "(" and depth > 0:
            depth -= 1
            open_rem = (n - i - 1 - depth) // 2
            close_rem = n - i - 1 - open_rem
            return s[:i] + ")" + "(" * open_rem + ")" * close_rem
    return None

def kth_balanced_sequence(n: int, k: int) -> str:
    """Tìm dãy ngoặc cân bằng thứ k (0-indexed) gồm n cặp ngoặc."""
    d = [[0] * (n + 2) for _ in range(2 * n + 1)]
    d[0][0] = 1
    for i in range(1, 2 * n + 1):
        for j in range(n + 1):
            if j > 0:
                d[i][j] += d[i - 1][j - 1]
            d[i][j] += d[i - 1][j + 1]

    if k >= d[2 * n][0]:
        return ""
    res = []
    depth = 0
    for i in range(2 * n):
        rem = 2 * n - 1 - i
        ways_open = d[rem][depth + 1] if depth + 1 <= n else 0
        if k < ways_open:
            res.append("(")
            depth += 1
        else:
            k -= ways_open
            res.append(")")
            depth -= 1
    return "".join(res)
```

---

## Bài tập luyện tập

- [CSES - Bracket Sequences I & II](https://cses.fi/problemset/task/2064)
- [Codeforces - C. Regular Bracket Sequence](https://codeforces.com/problemset/problem/26/B)
- [SPOJ - SQRBR (Square Brackets)](https://www.spoj.com/problems/SQRBR/)
- [Codeforces - E. Number of Simple Paths / Bracket DP](https://codeforces.com/problemset/problem/149/D)

---

## Tài liệu tham khảo

- [CP-Algorithms — Balanced bracket sequences](https://cp-algorithms.com/combinatorics/bracket_sequences.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
