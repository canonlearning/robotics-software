---
title: The clean merge that broke the robot
answer: No conflict, and the wheels are sent 30 meters a second
---

A robot's wheels take a speed in centimeters a second. This is `robot.py`
on `main`.

```python
MAX_SPEED = 50  # centimeters a second


def send_to_wheels(speed):
    print("wheels:", speed, "cm/s")


def drive():
    send_to_wheels(MAX_SPEED)


drive()
```

Two people make a branch from this commit on the same morning.

- A teammate, on `meters`, changes the wheels to take meters a second.
  Line 1 becomes `MAX_SPEED = 0.5  # meters a second`, and line 5 prints
  `"m/s"`.
- We, on `patrol`, add a slow patrol at the end of the file.

```python
def patrol():
    send_to_wheels(30)


patrol()
```

Each branch runs correctly by itself. `meters` is merged into `main`
first, and then we merge `patrol`.

1. Say whether git reports a merge conflict, and why.
2. Write what `python3 robot.py` prints after the merge.
3. Say what would have caught this before the robot moved.

## Solution

### Compare the lines each branch changed

The teammate changed lines 1 and 5. We added lines after line 12. No line
was changed by both, so git joins the two and reports no conflict.

::visual{name="git" case="clean-merge"}

### Read the merged file

The merged file has the teammate's lines 1 and 5 and our patrol. When we
wrote `30` it was centimeters a second. The wheels now read it as meters a
second, which is 60 times the top speed.

### Say what git checked

Git compares lines of text. A conflict means that two branches changed
the same lines, and no conflict means only that they did not. The two
changes here disagree about what a number means, and that is not written
on any line that both of them touched.

### Catch it

Run the program after every merge and before pushing. One run shows this
fault.

The unit can also be put where the two changes collide. If the function
had been named `send_cm_per_second`, the teammate would have renamed it,
and our call to the old name would have stopped the program with an error
on its first run.

### Run it

```
mkdir merge-demo && cd merge-demo && git init -b main
# write robot.py, the first file above
git add robot.py && git commit -m "Drive at the top speed"
git switch -c meters
# change lines 1 and 5
git commit -am "Give the wheels meters a second"
git switch main && git switch -c patrol
# add the patrol at the end of robot.py
git commit -am "Add a slow patrol"
git switch main && git merge meters && git merge patrol
python3 robot.py
```
