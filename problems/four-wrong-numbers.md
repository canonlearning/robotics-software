---
title: Four lines that give the wrong number
answer: 0, then 0.4, then 18446744073709551615, then a number that nobody chose
---

This program compiles with no error and no warning.

```cpp
#include <iostream>
#include <vector>

struct Wheel { double speed; };

int main() {
  double speed = 0.4;
  double half = 1 / 2 * speed;
  std::cout << "a " << half << "\n";

  std::vector<Wheel> wheels = {{0.4}, {0.4}};
  for (auto wheel : wheels) wheel.speed = 0;
  std::cout << "b " << wheels[0].speed << "\n";

  std::vector<double> scan;
  std::cout << "c " << scan.size() - 1 << "\n";

  double total;
  for (double range : scan) total += range;
  std::cout << "d " << total << "\n";
}
```

Three things here are not in the lesson. A `struct` is a group of named
values. A `std::vector` is a list, and `scan` is an empty one. And
`for (auto wheel : wheels)` goes through a list, as `for wheel in wheels`
does in Python.

Its author expects it to print 0.2, 0, -1, and 0.

1. Write what it prints.
2. Fix each of the four.

## Solution

### a. Two whole numbers divide to a whole number

`1` and `2` are whole numbers, so `1 / 2` is worked out as whole numbers
and is 0. This happens before `speed` is looked at, and 0 times anything
is 0. The fix is `0.5 * speed`, or `speed / 2`.

### b. The loop changes copies

`auto wheel` is a copy of each wheel, by the rule of the lesson: C++
copies unless we ask for the original. The loop sets the speed of two
copies to 0, and the wheels still hold 0.4. The fix is one character:
`auto& wheel`.

### c. A size cannot be negative

`scan.size()` has a type that holds only numbers from 0 up. The scan is
empty, and 0 minus 1 in that type wraps around to the largest number it
holds, 18446744073709551615. A loop that runs up to `scan.size() - 1`
would read far past the end of an empty scan. The fix is to compare with
the size and not with the size minus 1: `i < scan.size()`.

### d. A variable starts with whatever was there

`double total;` gives `total` a place in memory and puts nothing in it.
The scan is empty, so nothing is added, and the program prints what that
memory last held. On our computer that was `6.71929e-322`. Another
computer, or another build, prints another number. The fix is
`double total = 0;`.

### Ask the compiler

`g++` says nothing about these unless asked. With `-Wall -Wextra` it
warns about b (`variable 'wheel' set but not used`), and with `-O2`
added, about d (`'total' is used uninitialized`). It says nothing about a
and c with either. Those two we have to know.

### Run it

```
g++ wrong.cpp -o wrong && ./wrong
g++ -Wall -Wextra -O2 wrong.cpp -o wrong
```
