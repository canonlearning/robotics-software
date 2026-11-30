---
title: An arm at a belt
answer: Seven interfaces, in a loop that closes through the belt
---

A robot arm stands beside a moving belt at a recycling plant. Plastic
bottles pass on the belt, and the arm picks them off one at a time and
drops them in a bin. A camera above the belt looks down at the bottles.
Each joint of the arm has a motor, and a sensor that measures the joint's
angle.

The arm's software has six services.

::visual{name="arm-diagram" arrows="none"}

1. The lesson's table has five jobs: sense, estimate, plan, control, and
   decide. Write beside each service the job it does. A service can do
   more than one.
2. Copy the six boxes, and draw each interface as an arrow. Write on each
   arrow what it carries.
3. Find the loop that goes through the camera, and say which part of it
   is not software.

## Solution

### Match the services to the jobs

| Service | Job | What it does |
|---|---|---|
| Camera | Sense | Takes pictures of the belt |
| Bottle finder | Estimate | Finds where each bottle is in a picture |
| Task | Decide | Chooses which bottle to pick next |
| Planner | Plan | Finds a motion that takes the hand to that bottle |
| Controller | Control | Chooses a speed for each joint that follows the motion |
| Joints | Control and sense | Turn the motors, and measure each joint's angle |

All five jobs are here. The joints service does two of them, because the
motors and the angle sensors are in the same part of the arm.

### Ask what each service needs

We find the arrows by asking what each service needs before it can do its
job.

- The bottle finder needs a picture, so an arrow goes to it from the
  camera.
- The task service needs the positions of the bottles, from the bottle
  finder.
- The planner needs the bottle to pick, from the task service. It also
  needs the joint angles, because a motion starts from where the arm is
  now.
- The controller needs the motion, from the planner. It also needs the
  joint angles, because it has to know how far the arm has moved.
- The joints need a speed for each motor, from the controller.

That is seven interfaces.

::visual{name="arm-diagram"}

### Find the loop

The loop goes from the camera to the bottle finder, the task service, the
planner, the controller, and the joints, and then back to the camera. The
last part is not software. The arm takes a bottle off the belt, so the next
picture has one bottle fewer. The belt closes the loop, as the room does
for the lesson's robot.

The drawing has a second, shorter loop: the controller sends speeds to the
joints, and the joints send their angles back. The arm's own motion closes
that one.

### Compare with the lesson's robot

The two robots have the same five jobs and almost the same drawing. The
estimate job is where they differ. The lesson's robot drives around a room,
so it estimates where it is. The arm is bolted to the floor, and its joint
sensors already measure where its hand is, so it estimates where the
bottles are instead.

A drawing with other boxes can be as good as this one (the bottle finder
and the task service as one box). The check is the one we used: each
service gets what it needs. The arrow that is left out most often is the
one from the joints back to the controller. Without it, the controller
sends speeds and never learns whether the arm moved.
