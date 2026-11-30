---
title: Thirty centimeters from the goal
answer: The localization service, or one of the three things it is given (the scan, the wheel turns, or the map)
---

In the lesson's run, the pose from the localization service stayed within
10 cm of where the robot was.

On another day the robot drives a smooth path and stops, and the task
service reports that it has arrived. The pose says that the robot is on the
goal. A tape measure says that the robot is 30 cm from the goal. The goal
was entered correctly.

Use the diagram of the robot's services in the lesson.

1. List what could be at fault: each service, and anything a service is
   given.
2. Say which services are not at fault, and why, even though the robot
   stopped in the wrong place.
3. For each one on the list, give a check that shows whether it is at
   fault.

## Solution

### Say which piece of data is wrong

The pose says that the robot is on the goal, and the robot is 30 cm away.
So the pose is wrong by 30 cm. Everything else we know is consistent with
that: the robot drove to the place where the pose reads as the goal.

### Follow the arrows backward

The pose comes from the localization service. That service makes it from
three things: the scan from the lidar, the wheel turns from the wheels, and
the map. A wrong pose can come from a fault in the localization service or
from any of the three things it is given. So there are four suspects.

::visual{name="system-diagram" mark="lidar wheels map localization"}

### Clear the services that used the pose

The planner, the controller, and the task service are not at fault. The
planner made a path from the pose to the goal. The controller kept the pose
on that path. The task service reported an arrival when the pose reached
the goal. Each one did its job with the pose it was given.

The wheels are on both sides. They drove at the speeds they were given, so
that part of their job is cleared. The wheel turns they report are still a
suspect.

### Check each suspect

Each check compares one piece of data with something measured by hand.

| Suspect | Check |
|---|---|
| Map | Measure the room with a tape, and compare it with the map |
| Lidar | Put the robot 1 m from a wall, and read that distance in the scan |
| Wheels | Drive the robot 1 m along a tape, and read the distance from the wheel turns |
| Localization | If the other three pass, the fault is inside this service |

### Compare where the fault showed with where it was

The fault showed in where the robot stopped, which is the work of the
controller and the wheels. The fault was in the pose, which is earlier in
the loop. Data passes from service to service, so a wrong value shows up
later than the place it was made. This is why we started from the wrong
data and followed the arrows backward.
