# What is a robot

A **robot** is a collection of services, each with different jobs. One
reads a sensor, one estimates where the robot is, one plans, one drives the
motors. Each **service** is a program of its own.

Building a robot's software means making three kinds of decisions: *what
the services are*, *what passes between them*, and *how each one is
implemented*.
None of the three has one right answer. A choice that suits one robot is
often wrong for another.

## The same jobs in every robot

Robots look nothing alike, but their software has the same few jobs to do.
Compare two open source software stacks:
[PX4](https://docs.px4.io/main/en/concept/architecture.html), which flies
drones, and
[Autoware](https://docs.autoware.org/main/design/autoware-architecture-v1/),
which drives cars.

| Job | PX4 | Autoware |
|---|---|---|
| Sense | A gyroscope, an accelerometer, a barometer, GPS | Lidars, cameras, radar, GPS |
| Estimate where it is | Its tilt and its height | Its place in a lane, on a detailed map |
| Plan | Waypoints through open air | A trajectory through traffic |
| Control | The speed of four propellers | Steering, throttle, and brake |
| Decide what to do | Take off, hold, return home, land | Keep the lane, change lanes, stop |

The differences come from the robot's body and from where it works.

A drone is unstable, and it flies in open air. It tips over unless its tilt
is corrected many times a second, so PX4 estimates tilt before anything
else, and reads its motion sensor about 1000 times a second to do it. Open
air has little in it to hit, so a plan can be a short list of waypoints.

A car is stable, and it drives in traffic. It stays upright with no help,
so Autoware spends its effort on the road instead: it estimates which lane
the car is in, and a large part of the stack finds the other cars and
people nearby. A plan has to fit between them.

The two stacks also divide the jobs differently. In PX4, deciding is a
service of its own, the
[commander](https://docs.px4.io/main/en/modules/modules_system.html#commander),
which switches between flight modes and takes over when something fails.
In Autoware, deciding is part of
[planning](https://docs.autoware.org/main/design/autoware-architecture-v1/components/planning/),
along with choosing the route.

The jobs are the same in every robot. How each job is done, and how the
jobs are divided into services, depends on the robot.

## What passes between the services

A service takes data in and sends data out. The agreement between two
services about that data is an **interface**: what the data is, what form
it has, and how often it comes.

A good interface carries everything the receiver needs and nothing else.
Here are two versions of the service that estimates where a robot is.

```python
# Good: the data says when and where it was measured, and in what units.
@dataclass
class Scan:
    stamp: float          # when it was measured, in seconds
    frame: str            # which sensor measured it
    ranges: list[float]   # meters, one per degree

class Localization:
    def on_scan(self, scan: Scan) -> None: ...
    def pose(self) -> Pose | None: ...   # None until it knows

# Leaky: bare numbers in, and its insides open to every other service.
class Localization:
    def on_scan(self, ranges: list[float]) -> None: ...
    particles: list[Particle]
```

With the first version, the service can be replaced by any other that has
the same two lines. With the second, a service that reads `particles` works
only with this one way of estimating, and nobody can change it.

A leak is sometimes worth its cost. A controller that reads the planner's
grid of obstacles directly does not have to build its own, which saves time
on a small computer. But then changing the planner means changing the
controller too.

## The services of one robot

The recording below is a small wheeled robot driving itself across a room
to a goal. It shows one robot's services while they run.

::visual{name="recorded-run"}

The robot reaches the goal in 40 seconds, after driving 7.0 m. Nobody
steers it, and no single program drives it. It has six services.

| Service | Its job |
|---|---|
| Lidar | Measures the distances around the robot |
| Localization | Estimates where the robot is on the map |
| Planner | Finds a path on the map from the robot to the goal |
| Controller | Chooses a speed that keeps the robot on the path |
| Wheels | Turn the two wheels to match the speed they are given |
| Task | Takes the goal and has the planner and the controller carry it out |

We draw each service as a box and each interface as an arrow. The gray box
is the map of the room, which the robot is given before it starts.

::visual{name="system-diagram"}

Each service runs at its own rate. In the 40 seconds of the run the lidar
sent $\red{10}$ scans a second, the controller sent $\brass{20}$ speeds a
second, and the planner made $\teal{1}$ path a second. The robot did not
follow one path. It followed 40, each made from where it was at that
moment.

The arrows make a loop, and the software does not close it. The room does:
the wheels move the robot, so the next scan measures different distances.
The two dashed arrows are that part of the loop.

The diagram shows two of the three decisions. The boxes are what the
services are, and the arrows are what passes between them. The third is not
in the picture: how each one is implemented. A different planner, or a different
estimator, would leave every box and every arrow where it is.
