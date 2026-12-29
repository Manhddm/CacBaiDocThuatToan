# Sinh Tất Cả Tổ Hợp Chập $K$ (Generating all $K$-Combinations)

Cho hai số nguyên $n$ và $k$ ($0 \le k \le n$). Ta cần sinh ra tất cả $\binom{n}{k}$ tổ hợp chập $k$ từ tập $\{1, 2, \dots, n\}$ theo hai yêu cầu kinh điển:
1. **Theo thứ tự từ điển tăng dần** (tìm tổ hợp kế tiếp `next_combination`).
2. **Theo thứ tự Mã Gray cho tổ hợp** sao cho hai tổ hợp liên tiếp **chỉ khác nhau đúng 1 phần tử** (một phần tử ra, một phần tử vào)!

---

## 1. Sinh tổ hợp kế tiếp theo thứ tự từ điển

Một tổ hợp chập $k$ được lưu dưới dạng mảng tăng dần $a[0] < a[1] < \dots < a[k - 1]$ (với $1 \le a[i] \le n$).
- Tổ hợp nhỏ nhất đầu tiên: $[1, 2, \dots, k]$.
- Tổ hợp lớn nhất cuối cùng: $[n - k + 1, n - k + 2, \dots, n]$.

### Quy tắc tìm tổ hợp kế tiếp
1. Duyệt ngược $i$ từ $k - 1$ về $0$ để tìm vị trí **phải nhất** chưa đạt giá trị tối đa của nó, tức $a[i] < n - k + i + 1$.
2. Nếu không tìm thấy $i$ nào $\implies$ đã là tổ hợp cuối cùng!
3. Tăng $a[i] \leftarrow a[i] + 1$.
4. Đặt lại toàn bộ các phần tử bên phải thành dãy liên tiếp nhỏ nhất có thể:
   $$a[j] = a[j - 1] + 1 \quad \forall j = i + 1, \dots, k - 1$$

Thời gian **khấu hao** cho mỗi lần gọi `next_combination` là **$O(1)$** (tổng thời gian sinh cả $\binom{n}{k}$ tổ hợp là $O\big(k \binom{n}{k}\big)$ nếu in ra, hoặc chỉ $O\big(\binom{n}{k}\big)$ phép gán)!

---

## 2. Sinh tổ hợp theo thứ tự Mã Gray (Hai tổ hợp kề nhau chỉ đổi đúng 1 phần tử)

Gọi $G(n, k)$ là danh sách các bitmask độ dài $n$ có đúng $k$ bit `1` sao cho hai bitmask liên tiếp chỉ khác nhau ở đúng $2$ vị trí bit (1 bit đổi từ `1` sang `0` và 1 bit đổi từ `0` sang `1`).

Công thức xây dựng đệ quy (tương tự Tam giác Pascal $\binom{n}{k} = \binom{n-1}{k} + \binom{n-1}{k-1}$):
- Nửa đầu: thêm bit `'0'` vào trước mọi phần tử của $G(n - 1, k)$.
- Nửa sau: thêm bit `'1'` vào trước mọi phần tử của **danh sách đảo ngược** $\overline{G(n - 1, k - 1)}$!

$$G(n, k) = \big(0 \cdot G(n - 1, k)\big) \ \Vert\ \big(1 \cdot \overline{G(n - 1, k - 1)}\big)$$

Nhờ phép đảo ngược nửa sau, phần tử cuối của $0 \cdot G(n-1, k)$ và phần tử đầu của $1 \cdot \overline{G(n-1, k-1)}$ chỉ khác nhau đúng 1 phần tử (đổi một phần tử cũ thành phần tử mới $n$)!

---

## Cài đặt

### Phiên bản C++ (Từ điển `next_combination` & Tổ hợp Mã Gray)

```cpp
#include <bits/stdc++.h>
using namespace std;

// 1. Sinh tổ hợp chập k kế tiếp của {1..n} theo thứ tự từ điển
bool next_combination(vector<int>& a, int n) {
    int k = (int)a.size();
    for (int i = k - 1; i >= 0; i--) {
        if (a[i] < n - k + i + 1) {
            a[i]++;
            for (int j = i + 1; j < k; j++) {
                a[j] = a[j - 1] + 1;
            }
            return true;
        }
    }
    return false;
}

// 2. Sinh toàn bộ tổ hợp chập k dạng bitmask theo thứ tự Gray Code
void gen_gray_combinations(int n, int k, int idx, bool rev, int mask, vector<int>& res) {
    if (k > n || k < 0) return;
    if (n == 0) {
        res.push_back(mask);
        return;
    }
    if (!rev) {
        // 0 * G(n-1, k) rồi 1 * rev(G(n-1, k-1))
        gen_gray_combinations(n - 1, k, idx + 1, false, mask, res);
        gen_gray_combinations(n - 1, k - 1, idx + 1, true, mask | (1 << idx), res);
    } else {
        // Đảo ngược hoàn toàn thứ tự
        gen_gray_combinations(n - 1, k - 1, idx + 1, false, mask | (1 << idx), res);
        gen_gray_combinations(n - 1, k, idx + 1, true, mask, res);
    }
}
```

### Phiên bản Python

```python
def next_combination(a: list[int], n: int) -> bool:
    """Biến đổi tại chỗ a thành tổ hợp chập k kế tiếp của {1..n}."""
    k = len(a)
    for i in range(k - 1, -1, -1):
        if a[i] < n - k + i + 1:
            a[i] += 1
            for j in range(i + 1, k):
                a[j] = a[j - 1] + 1
            return True
    return False

def gray_combinations(n: int, k: int) -> list[int]:
    """Sinh tất cả bitmask n-bit có k bit 1 theo thứ tự Gray Code."""
    if k < 0 or k > n:
        return []
    if n == 0:
        return [0]
    first = gray_combinations(n - 1, k)
    second = [m | (1 << (n - 1)) for m in reversed(gray_combinations(n - 1, k - 1))]
    return first + second
```

---

## Bài tập luyện tập

- [CSES - Creating Strings](https://cses.fi/problemset/task/1622)
- [Codeforces - C. Combinations / Gosper's Hack](https://codeforces.com/problemset/problem/1097/B)
- [SPOJ - NEXTCOM](https://www.spoj.com/problems/NEXTCOM/)

---

## Tài liệu tham khảo

- [CP-Algorithms — Generating all K-combinations](https://cp-algorithms.com/combinatorics/generating_combinations.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
