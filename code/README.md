# The robot

The course's robot and everything it runs on, in one container: ROS 2
Jazzy, Nav2, slam_toolbox, and MuJoCo. A laptop needs only Docker. It was
built and run on an Apple Silicon Mac. It has not been tried on Windows, on
an Intel processor, or with 8 GB of memory.

## Running it

In this folder:

- `docker compose up -d --build` builds the container and starts it. The
  first build downloads about 2 GB.
- `docker compose exec robot bash` opens a terminal in it. Each command
  below needs a terminal of its own.
- `ros2 launch robot/robot.launch.py` starts the simulator and the
  navigation services.
- `python3 robot/goal.py 3.8 0.0` sends the robot across the room. It
  prints "Arrived." about 40 seconds later.
- `docker compose down` stops the container.

The wheels stop when no speed command has come for 0.5 seconds. To run the
simulator by itself with that limit turned off:
`python3 robot/sim.py --ros-args -p command_timeout:=1000.0`.

There is no window to watch yet. The run is seen through its topics
(`ros2 topic echo /true_pose`).

## What is here

| File | Holds |
|---|---|
| `Dockerfile`, `compose.yaml` | The container |
| `basics/drive_time.cpp` | A small C++ program for the class "The basics" |
| `connecting/socket_send.py`, `socket_receive.py` | A scan sent through a socket, and what each read returns |
| `connecting/scan_talker.py`, `scan_listener.py` | A scan sent as a ROS 2 topic, with the delivery settings as arguments |
| `connecting/bench.py` | Times a message over a socket, MQTT, Zenoh, and ROS 2 |
| `connecting/second_commander.py` | A second publisher on `/cmd_vel`, for the problem "Two programs send the wheels a speed" |
| `connecting/idle_node.py` | A ROS 2 node that sends nothing, for counting discovery packets |
| `connecting/save_scan.py`, `scan.txt` | One scan saved from the simulator, which the others send |
| `robot/room.xml` | The robot and its room, for MuJoCo |
| `robot/sim.py` | The simulator service: takes a speed command, gives the lidar scan and the wheel odometry |
| `robot/map.pgm`, `robot/map.yaml` | The map of the room, made with slam_toolbox |
| `robot/nav2.yaml` | The settings for the navigation services |
| `robot/robot.launch.py` | Starts the simulator and the navigation services |
| `robot/goal.py` | Sends the robot to a point |

## The robot

It has the size of a TurtleBot3 Burger: two driven wheels 0.160 m apart, a
caster, and a lidar that measures 360 distances 10 times a second. The room
is 5 m by 4 m, with one inner wall and three obstacles. The robot starts in
one corner, and the map's origin is that starting point.

Not built yet: the camera's images, the 3D view, and recording a run.
