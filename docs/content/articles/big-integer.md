# Số Học Độ Chính Xác Tùy Ý (Arbitrary-Precision Arithmetic / BigInt)

**Số học độ chính xác tùy ý** (còn gọi là *BigInt* hay *Bignum*) là kỹ thuật biểu diễn và tính toán trên các số nguyên có kích thước vượt xa giới hạn của kiểu dữ liệu phần cứng (`64-bit` tối đa $\approx 9.2 \times 10^{18}$, hay `__int128` tối đa $\approx 1.7 \times 10^{38}$).

Trong Python hay Java (`BigInteger`), kiểu số nguyên lớn được tích hợp sẵn, nhưng trong C++ (ngôn ngữ phổ biến nhất trong lập trình thi đấu), ta cần tự cài đặt khi bài toán yêu cầu tính toán chính xác trên các số có hàng trăm đến hàng trăm nghìn chữ số.

---

## Biểu diễn số lớn theo cơ số lớn $B = 10^9$

Thay vì lưu từng chữ số thập phân (cơ số $10$), ta lưu số nguyên không âm $A$ dưới dạng một mảng `vector<int>` gồm các "khối" (*limbs*) trong cơ số **$B = 10^9$**, theo thứ tự **từ hàng thấp đến hàng cao** (*little-endian*):
$$A = \sum_{i=0}^{k-1} a_i \cdot B^i, \quad 0 \le a_i < 10^9$$

### Tại sao chọn $B = 10^9$?
- **Tiết kiệm bộ nhớ và tăng tốc gấp $9\times$ đến $81\times$**: phép cộng nhanh gấp 9 lần, phép nhân $O(n^2)$ nhanh gấp $9^2 = 81$ lần so với lưu từng chữ số cơ số $10$!
- **Không tràn số khi cộng**: $a_i + b_i + 1 < 2 \cdot 10^9 < 2^{31} - 1$ (vừa khít kiểu `int` 32-bit).
- **Không tràn số khi nhân**: $a_i \cdot b_j < 10^{18} < 2^{63} - 1$ (vừa khít kiểu `long long` 64-bit).
- **Đọc / in thập phân cực nhanh**: mỗi phần tử $a_i$ tương ứng đúng 9 chữ số thập phân (đệm thêm các số `0` ở đầu trừ khối cao nhất).

Quy ước chuẩn hóa (*trim*): luôn xóa các phần tử `0` thừa ở cuối mảng `a` (tương ứng các số `0` vô nghĩa ở đầu số); số `0` được biểu diễn bằng mảng rỗng (hoặc `{0}`).

---

## Các phép toán cơ bản

### 1. Cộng hai số lớn: $A + B$
Duyệt song song từng khối từ $i = 0$ trở đi với biến nhớ `carry`:
$$s = a_i + b_i + \text{carry}, \quad c_i = s \bmod B, \quad \text{carry} = \lfloor s / B \rfloor$$
Độ phức tạp: $O(\max(|A|, |B|))$.

### 2. Trừ hai số lớn ($A \ge B$): $A - B$
Duyệt từ thấp lên cao với biến mượn `carry`:
- Đặt $d = a_i - b_i - \text{carry}$.
- Nếu $d < 0$: cộng thêm $B$ và đặt `carry = 1`; ngược lại `carry = 0`.
- Cuối cùng cắt bỏ các số `0` thừa ở cuối mảng.

Độ phức tạp: $O(|A|)$.

### 3. Nhân số lớn với số nhỏ ($b < B$)
Duyệt từng khối $i$: nhân `a[i] * 1LL * b + carry`, tách phần dư $\bmod B$ và phần nhớ `/ B`.
Độ phức tạp: $O(|A|)$.

### 4. Nhân hai số lớn: $A \times B$
Với độ dài $n = |A|$ và $m = |B|$:
- **Nhân cổ điển** ($O(nm)$): với mỗi cặp $(i, j)$, cộng `a[i] * b[j]` vào vị trí `c[i + j]` và dồn phần nhớ ngay trong vòng lặp trong.
- **Nhân nhanh cho số rất lớn** ($> 10^4$ chữ số): dùng **thuật toán Karatsuba** ($O(n^{\log_2 3}) \approx O(n^{1.585})$) hoặc **Biến đổi Fourier Nhanh — FFT** ($O(n \log n)$).

### 5. Chia số lớn cho số nhỏ ($b < B$)
Duyệt ngược từ khối cao nhất xuống khối $0$ với biến dư `rem`:
$$\text{cur} = a_i + \text{rem} \cdot B, \quad q_i = \lfloor \text{cur} / b \rfloor, \quad \text{rem} = \text{cur} \bmod b$$
Độ phức tạp: $O(|A|)$.

### 6. Chia hai số lớn ($A / B$)
Thuật toán chia dài (Knuth Algorithm D hoặc chia từng khối kèm tìm kiếm nhị phân thương $q_i \in [0, B-1]$):
- Duyệt từng khối từ cao xuống thấp, đẩy chữ số mới vào số dư hiện tại `rem`.
- Tìm kiếm nhị phân thương chữ số $d \in [0, B-1]$ lớn nhất sao cho $B \cdot d \le \text{rem}$.
- Trừ $B \cdot d$ khỏi `rem`.

Độ phức tạp: $O(|A| \cdot |B| \cdot \log B)$ (hoặc $O(|A| \cdot |B|)$ nếu ước lượng thương theo 2 khối cao nhất như thuật toán Knuth).

---

## Cài đặt BigInt chuẩn (C++)

```cpp
#include <bits/stdc++.h>
using namespace std;

struct BigInt {
    static constexpr int BASE = 1000000000; // 10^9
    static constexpr int BASE_DIGITS = 9;

    vector<int> a; // little-endian
    int sign;      // 1 hoặc -1

    BigInt(long long v = 0) { *this = v; }

    BigInt(const string& s) { read(s); }

    void trim() {
        while (!a.empty() && a.back() == 0) a.pop_back();
        if (a.empty()) sign = 1;
    }

    bool isZero() const { return a.empty(); }

    BigInt& operator=(long long v) {
        sign = 1;
        a.clear();
        if (v < 0) {
            sign = -1;
            v = -v;
        }
        while (v > 0) {
            a.push_back(v % BASE);
            v /= BASE;
        }
        return *this;
    }

    void read(const string& s) {
        sign = 1;
        a.clear();
        int pos = 0;
        while (pos < (int)s.size() && (s[pos] == '-' || s[pos] == '+')) {
            if (s[pos] == '-') sign = -sign;
            pos++;
        }
        for (int i = (int)s.size() - 1; i >= pos; i -= BASE_DIGITS) {
            int x = 0;
            for (int j = max(pos, i - BASE_DIGITS + 1); j <= i; j++) {
                x = x * 10 + (s[j] - '0');
            }
            a.push_back(x);
        }
        trim();
    }

    string to_string() const {
        if (isZero()) return "0";
        ostringstream oss;
        if (sign == -1) oss << '-';
        oss << a.back();
        for (int i = (int)a.size() - 2; i >= 0; i--) {
            oss << setw(BASE_DIGITS) << setfill('0') << a[i];
        }
        return oss.str();
    }

    // So sánh giá trị tuyệt đối
    static int cmpAbs(const BigInt& x, const BigInt& y) {
        if (x.a.size() != y.a.size()) return x.a.size() < y.a.size() ? -1 : 1;
        for (int i = (int)x.a.size() - 1; i >= 0; i--) {
            if (x.a[i] != y.a[i]) return x.a[i] < y.a[i] ? -1 : 1;
        }
        return 0;
    }

    static BigInt addAbs(const BigInt& x, const BigInt& y) {
        BigInt res;
        res.a.resize(max(x.a.size(), y.a.size()));
        int carry = 0;
        for (size_t i = 0; i < res.a.size() || carry; i++) {
            if (i == res.a.size()) res.a.push_back(0);
            long long cur = carry + (i < x.a.size() ? x.a[i] : 0) + (i < y.a.size() ? y.a[i] : 0);
            carry = (cur >= BASE);
            if (carry) cur -= BASE;
            res.a[i] = (int)cur;
        }
        return res;
    }

    // Giả thiết |x| >= |y|
    static BigInt subAbs(const BigInt& x, const BigInt& y) {
        BigInt res = x;
        int carry = 0;
        for (size_t i = 0; i < y.a.size() || carry; i++) {
            long long cur = (long long)res.a[i] - carry - (i < y.a.size() ? y.a[i] : 0);
            carry = (cur < 0);
            if (carry) cur += BASE;
            res.a[i] = (int)cur;
        }
        res.trim();
        return res;
    }

    BigInt operator+(const BigInt& v) const {
        if (sign == v.sign) {
            BigInt res = addAbs(*this, v);
            res.sign = sign;
            return res;
        }
        int cmp = cmpAbs(*this, v);
        if (cmp == 0) return BigInt(0);
        if (cmp > 0) {
            BigInt res = subAbs(*this, v);
            res.sign = sign;
            return res;
        }
        BigInt res = subAbs(v, *this);
        res.sign = v.sign;
        return res;
    }

    BigInt operator-(const BigInt& v) const {
        BigInt neg = v;
        if (!neg.isZero()) neg.sign = -neg.sign;
        return *this + neg;
    }

    BigInt operator*(const BigInt& v) const {
        BigInt res;
        if (isZero() || v.isZero()) return res;
        res.sign = sign * v.sign;
        res.a.assign(a.size() + v.a.size(), 0);
        for (size_t i = 0; i < a.size(); i++) {
            long long carry = 0;
            for (size_t j = 0; j < v.a.size() || carry; j++) {
                long long cur = res.a[i + j] + carry + (j < v.a.size() ? 1LL * a[i] * v.a[j] : 0);
                res.a[i + j] = (int)(cur % BASE);
                carry = cur / BASE;
            }
        }
        res.trim();
        return res;
    }

    // Chia cho số nhỏ (v > 0, v < BASE) và trả về (thương, số dư)
    pair<BigInt, int> divmodInt(int v) const {
        BigInt q = *this;
        long long rem = 0;
        for (int i = (int)q.a.size() - 1; i >= 0; i--) {
            long long cur = q.a[i] + rem * BASE;
            q.a[i] = (int)(cur / v);
            rem = cur % v;
        }
        q.trim();
        return {q, (int)rem};
    }
};
```

### Lưu ý khi dùng Python

Python tích hợp sẵn kiểu `int` độ chính xác tùy ý (dùng Karatsuba và Toom–Cook ở tầng C):

```python
import sys
# Với số trên 4300 chữ số (Python 3.11+), tăng giới hạn chuyển đổi chuỗi <-> int:
sys.set_int_max_str_digits(100000)

a = int("123456789012345678901234567890")
b = int("987654321098765432109876543210")
print(a * b)
print(divmod(b, a))
```

---

## Khi nào KHÔNG nên dùng BigInt?

- Nếu bài toán chỉ yêu cầu kết quả **theo một modulo cố định** (như $10^9 + 7$ hoặc $998244353$): dùng số học modulo trực tiếp.
- Nếu bài toán chỉ có cộng/trừ/nhân số lớn và muốn biết kết quả có bằng nhau không: dùng **Hệ Thặng Dư Trung Hoa (CRT)** hoặc kiểm tra theo nhiều modulo nguyên tố.
- Nếu kết quả chỉ đến $\approx 10^{38}$: trong C++ (GCC 64-bit), dùng `__int128_t` nhanh hơn BigInt hàng chục lần!

---

## Bài tập luyện tập

- [SPOJ - MUL (Fast Multiplication)](https://www.spoj.com/problems/MUL/)
- [SPOJ - FCTRL2 (Small factorials)](https://www.spoj.com/problems/FCTRL2/)
- [Codeforces - A. Comparing Two Long Integers](https://codeforces.com/problemset/problem/616/A)
- [UVA 10106 - Product](https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=1047)

---

## Tài liệu tham khảo

- [CP-Algorithms — Arbitrary-Precision Arithmetic](https://cp-algorithms.com/algebra/big-integer.html)

---

*Bản dịch bởi CacBaiDocThuatToan, tuân thủ giấy phép [CC BY-SA 4.0](https://github.com/cp-algorithms/cp-algorithms/blob/main/LICENSE).*
