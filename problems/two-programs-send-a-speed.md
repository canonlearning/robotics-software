---
title: Two programs send the wheels a speed
answer: No error anywhere. In one run the robot lost a tenth of its speed, and in another it crawled for 18 seconds
---

The course's robot is driving to a goal. Its controller publishes a speed
on `/cmd_vel` 20 times a second, about 0.2 m/s forward. The wheels
service keeps the last speed it received and applies it 50 times a
second.

Eight seconds into the run a second program starts. It was left over
from a test, and it publishes a speed of zero on `/cmd_vel`, also 20
times a second. Both programs keep running.

1. Say what the middleware does about two publishers on one topic.
2. Predict what the robot does.
3. Say how to find the second program on a robot that behaves this way.
4. A robot needs a joystick that can override the controller. Say how to
   build that so that the answer to question 2 is not left to chance.

## Solution

### Ask the middleware

Nothing. A topic is a name, and any program can publish to it. The
wheels service subscribed to the name and receives the messages of both
publishers, 40 a second, with no sign of which program sent which. No
program prints a warning.

### Predict

The wheels use the last speed that arrived before each of their 50 steps
a second. A fair guess is that half of the steps see 0.2 m/s and half
see zero, so the robot drives at about half speed.

### See what the robot did

We recorded the course's robot without the second program, and twice
with it.

::visual{name="two-commanders"}

| | Speed after 8 s | Arrived after |
|---|---|---|
| Without the second program | 0.19 m/s | 37 s |
| With it, one run | 0.17 m/s | 39 s |
| With it, another run | 0.03 m/s for 18 s, then 0.17 m/s | 55 s |

Neither run is half speed, and the two runs differ. In two more runs
that we timed less exactly, the robot crawled for about 10 s and for
about 40 s.

Each program sends every 50 ms. Which of the two messages is the later
one in each 50 ms depends on when each program's timer fires, and
nothing in the system sets that. While the zero is the later one the
robot crawls. While the controller's speed is the later one the robot
drives almost as if the second program were not there.

### Find it

`ros2 topic info /cmd_vel` prints the number of publishers. It should be
1 and it is 2. With `--verbose` it names them.

### Build the override

Two programs must not publish to the topic the wheels read. One program
owns `/cmd_vel`. The controller and the joystick each publish to a topic
of their own, and that one program reads both and passes on the joystick
while the joystick is sending, and the controller otherwise. The rule
for which one wins is then written down in one place. ROS 2 has a
package for this, `twist_mux`.

The same thing happens between robots. Two robots on one network with
the same domain share `/cmd_vel`, and one team's controller drives the
other team's wheels. A domain for each robot, or a name for each robot
in front of every topic, keeps them apart.

### Run it

In the course container, in three terminals:

```
ros2 launch robot/robot.launch.py
python3 robot/goal.py 3.8 0.0
python3 connecting/second_commander.py
```
