---
title: The controller stops
answer: A drives 2.6 m more, into a wall. B stops 11 cm on
---

The lesson's robot is 7 seconds into its run when its controller freezes,
together with the planner and the task service. Nothing sends a speed any
more. The lidar, the localization service, and the wheels keep running.
The last speed the controller sent was 0.2 meters a second forward, turning
slowly to the left.

::visual{name="controller-stops" show="moment"}

The wheels service can be written in two ways.

- **Version A** keeps the wheels at the last speed it was given.
- **Version B** does the same, but it stops the wheels when no speed has
  come for 0.5 seconds.

1. Sketch the room, and mark where the robot ends up with each version.
2. For version B, work out how far the robot drives after the last speed.
3. The controller sends 20 speeds a second. Work out how many speeds in a
   row are missing when version B stops the wheels.

## Solution

### Version A follows the last speed

Version A cannot tell a controller that has frozen from a controller that
wants the same speed again. It keeps the wheels at 0.2 meters a second,
turning slowly to the left. Nothing changes that speed, so the robot
drives on in a wide curve until a wall is in its way.

### Version B stops after half a second

Version B drives at the last speed for 0.5 seconds and then stops the
wheels. In that time the robot covers

$$
0.2\ \text{m/s} \times 0.5\ \text{s} = 0.10\ \text{m}.
$$

### Count the missing speeds

The controller sends 20 speeds a second, so in 0.5 seconds the wheels
service expects

$$
20 \times 0.5 = 10
$$

speeds. Version B stops the wheels when 10 speeds in a row are missing.

### Watch both versions

Both runs were recorded on the course's robot, and they are drawn in one
room.

::visual{name="controller-stops"}

With version A the robot drives 2.6 m more. It reaches the wall at the top
of the picture 13 seconds after the last speed, and it keeps pushing
against the wall. With
version B the robot stops 11 cm after the last speed. This is 1 cm more
than we worked out, because the wheels take a moment to slow down.

### Compare the two versions

The fault is the same in both runs, and it is not in the wheels service.
The wheels service decides what the fault does to the robot. Version B
uses a part of the interface that version A ignores: how often the data
comes. The lesson's definition of an interface includes it for this
reason.

The limit of 0.5 seconds is a choice, and it costs something either way.
A limit of 0.05 seconds would stop the robot each time one speed came
late. A limit of 5 seconds would let the robot drive 1 m with nothing
steering it. The course's robot uses version B with a limit of 0.5
seconds.
