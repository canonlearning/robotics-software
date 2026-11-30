---
title: Two numbers for the wheels
answer: What each number is, its units, and which direction is positive
---

In the lesson's robot, the controller sends the wheels a speed 20 times a
second. One person writes the controller and another writes the wheels
service. They agree on this interface.

```python
class Wheels:
    def on_speed(self, speed: list[float]) -> None: ...
```

The controller sends `[0.2, 0.0]`.

1. Write down two things that `[0.2, 0.0]` could mean, and say what the
   robot does in each case.
2. List what this interface leaves out.
3. Write a better version.

## Solution

### Read the message two ways

The person who wrote the controller means a forward speed of 0.2 meters a
second and no turning, so the robot should drive straight.

The person who wrote the wheels service reads a speed for the left wheel
and a speed for the right wheel. The left wheel turns and the right wheel
stands still, so the robot turns in a circle around its right wheel.

Each program does what its author meant, and the robot still drives wrong.
The fault is in neither program. It is in the interface.

### List what is missing

The interface leaves out three things.

- **What each number is.** Forward and turning, or left wheel and right
  wheel.
- **The units.** A forward speed of 0.2 could be meters a second or miles
  an hour. A wheel speed could be turns a second, or a fraction of full
  power.
- **Which direction is positive.** A positive turning speed could turn the
  robot left or right.

### Write the better version

```python
@dataclass
class Speed:
    forward: float   # meters a second
    turning: float   # radians a second, positive to the left

class Wheels:
    def on_speed(self, speed: Speed) -> None: ...
```

The lesson's robot sends these two numbers, in these units. Its wheels
service works out the speed of each wheel from them.

### Compare the two versions

Both versions send the same two numbers, 20 times a second, so the robot
does the same work with either. The second is four lines longer. What it
adds is the agreement itself, written where both people will read it. In
the first version the agreement was only in what each person assumed.

The names do not do all of it. A field named `forward` could still be in
miles an hour, so the units are written beside it.
