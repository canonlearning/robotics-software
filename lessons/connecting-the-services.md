# Connecting the services

A robot's services are separate programs, so every piece of data has to be
carried from the program that makes it to the programs that use it. We
build that connection by hand, starting from the plainest way and adding
one part each time it fails. The parts together are called middleware.

Our example is the lidar's scan on the course's robot: 360 distances, one
for each degree around the robot, sent 10 times a second. The first
distance, straight ahead, is 1.877 m.

## Bytes through a socket

A **socket** is a connection between two programs that carries bytes. The
two programs can be on one computer or on two. The sender packs the 360
distances as numbers of 4 bytes each, which is 1,440 bytes, and writes
them to the socket. The receiver asks the socket for up to 4,096 bytes and
unpacks what it is given.

```python
# The sender
message = struct.pack("<360f", *scan)
connection.sendall(message)

# The receiver
data = connection.recv(4096)
numbers = struct.unpack(f"<{len(data) // 4}f", data)
```

While the receiver reads as soon as bytes arrive, each read is one scan.
Then we make it busy for 0.25 s between reads.

```
$ python3 socket_receive.py busy
1440 bytes, 360 numbers, first three: 1.88, 1.88, 1.88
2880 bytes, 720 numbers, first three: 1.88, 1.88, 1.88
2880 bytes, 720 numbers, first three: 1.88, 1.88, 1.88
4096 bytes, 1024 numbers, first three: 1.88, 1.88, 1.88
3104 bytes, 776 numbers, first three: 0.726, 0.729, 0.727
4096 bytes, 1024 numbers, first three: 1.88, 1.88, 1.88
```

::visual{name="socket"}

The socket carries one stream of bytes and does not record where one scan
ended and the next began. The two programs have to agree on that, which is
called **framing**: every message has the same length, or the sender
writes the length before each one. With the receiver changed to read until
it has 1,440 bytes, every read is one scan again, however busy it is.

## What the bytes mean

The receiver unpacked 4 bytes for each distance because we wrote both
programs. Suppose another person writes a receiver, and reads each
distance as 8 bytes.

```
$ python3 socket_receive.py doubles
1440 bytes, 180 numbers, first three: 1.01, 1.09, 1.06
```

There is no error. The receiver has 180 numbers. The first is 1.01 m,
where the wall is at 1.877 m, and 40 of the 180 are distances this lidar
could have measured.

Nothing in the bytes says that a distance is 4 bytes. The two programs
need one written description of the message that both are built from, a
**message definition**, and turning a message into bytes by its definition
is **serialization**. This is the definition of a scan in ROS 2, the
software our robot is built on, with its comments shortened.

```
std_msgs/Header header     # when it was taken, and by which sensor
float32 angle_min          # angle of the first distance, in radians
float32 angle_max
float32 angle_increment    # angle between two distances
float32 time_increment
float32 scan_time
float32 range_min          # shortest distance the sensor measures
float32 range_max
float32[] ranges           # the distances, in meters
float32[] intensities      # empty on our robot
```

Serialized, our scan is 1,504 bytes: the 1,440 of the distances, and 64
more that say when it was taken, by which sensor, and at what angles.

A socket does not check that both sides were built from the same
definition. LCM, the middleware MIT wrote for its self-driving car, does.
It puts an 8-byte hash of the definition at the start of every message,
and a receiver built from a different definition refuses the message.

## Three readers

Three services read the scan: localization, the planner, and the
controller. With sockets, each of them is given the address of the lidar's
program. On the whole robot every program is given the address of every
program it reads from, and the addresses are kept up by hand.

So a program is not given addresses. The sender **publishes** each message
to a name, a **topic**, and a reader **subscribes** to that name. A
subscriber then has to find the publisher, and there are three ways.

::visual{name="finding"}

Discovery needs nothing set up, but it sends packets of its own. We
started ROS 2 programs that send no data and counted the packets they
exchanged in their first 20 seconds, with two kinds of middleware under
ROS 2.

| Programs | DDS | Zenoh |
|---|---|---|
| 2 | 156 | 100 |
| 4 | 610 | 194 |
| 8 | $\red{2{,}489}$ | 406 |
| 16 | 9,665 | 1,047 |

**DDS** is a standard for middleware that uses discovery. A program
announces itself to the whole network, and then every pair of programs
exchanges its list of topics, so twice the programs is about 4 times the
packets. **Zenoh** is a newer middleware. As ROS 2 sets it up, every
program is given the address of one router and finds the others through
it.

Our robot is 8 programs. Two robots on one network are 16, which find
each other whether or not they have anything to say to each other. ROS 2
separates them with a **domain**, a number that each program is started
with: programs with different numbers do not find each other. And where
a network blocks the announcements, as some Wi-Fi networks do, two
programs never find each other and neither prints an error.

## A reader that falls behind

A scan arrives every 0.1 s. Suppose a service takes 0.25 s to use one.
Scans arrive faster than it uses them, so they wait in a line, and the
subscriber chooses how long the line can get. This setting is the
**history**: keep every scan, keep the last 10, or keep only the newest.

::visual{name="scan-age"}

The service used 46 or 47 scans in 12 seconds under all three settings.
The history decides which scans those are. With the last 10 kept, the age
levels off at 1.0 s, which is 10 scans at 0.1 s apart. With only the
newest kept, it stays under 0.1 s. With every scan kept, the scan it used
at 12 s was $\red{7.3}$ s old, and its age grows by 0.6 s every second for
as long as the robot runs, along with the memory that holds the line. Our
robot drives at 0.2 m/s, so by 12 s it had moved 1.5 m since the scan it
was using.

## A network that loses packets

Between two computers, packets are lost. A second setting, the
**reliability**, says what to do about it. A **best effort** connection
sends each message once. A **reliable** connection sends a lost message
again, and the messages behind it wait.

We dropped 20% of the packets between two programs, as a bad Wi-Fi link
can, and sent scans for 12 seconds.

| | Scans used, of about 120 | Scans more than 0.1 s old | Oldest |
|---|---|---|---|
| Best effort | 93 | 0 | Under 0.01 s |
| Reliable | 106 | 59 | 0.91 s |

Best effort lost nearly a quarter of the scans, and every scan it
delivered was new. Reliable delivered more, and more than half of them
arrived after the scan that should have replaced them had been made.

A camera picture is much larger than a scan. At 640 by 480 pixels it is
921,600 bytes, and the middleware cut it into 69 packets. With best
effort, losing any one of them loses the picture. We dropped 5% of the
packets and sent 200 scans, and then 200 pictures.

| 5% of packets dropped | Arrived, of 200 |
|---|---|
| A scan, best effort | 191 |
| A picture, best effort | $\red{3}$ |
| A picture, reliable | 200, the slowest after 424 ms |

So a scan is sent best effort, and the newest is kept, because a scan that
arrives late is out of date. A picture over a poor link cannot be sent
best effort at all. And a map, which is sent once, has to be reliable. It
also has to reach a program that starts after it was sent, which is a
third setting, the **durability**.

ROS 2 and DDS call these delivery settings the **quality of service**, or
QoS. The publisher and the subscriber each choose theirs, and they can
disagree. Here the publisher offers best effort and the subscriber asks
for reliable.

```
[WARN] [scan_listener]: New publisher discovered on topic
'/scan_test', offering incompatible QoS. No messages will be
received from it. Last incompatible policy: RELIABILITY
used 0 scans in 12 s
```

A subscriber cannot ask for more than the publisher offers. Both programs
keep running. Each prints one warning when it starts and nothing after.

## Choosing the middleware

That is five parts: framing, a message definition, topics, a way to find
them, and delivery settings. The software that provides them is
**middleware**. These are the ones a robot's team chooses among.

| | How a subscriber finds a publisher | Message definition | Delivery settings |
|---|---|---|---|
| A socket | An address written by hand | None | Reliable only |
| MQTT | Through a broker, which carries every message | None: bytes | 3 levels |
| Zenoh | Discovery, or a router | None: bytes | Reliable or not, and priorities |
| DDS | Discovery | Required. Its name is checked. | More than 20 |
| LCM | One address agreed ahead | Required. Its hash is checked. | None: best effort |

All of them are fast enough for a scan. On one computer a scan took 0.1
to 0.5 ms through a socket, 0.2 to 1.0 ms through MQTT or Zenoh, and 1.4
to 1.6 ms through DDS, against the 100 ms between two scans.

Our robot uses DDS, under **ROS 2**. ROS 2 does not carry messages
itself. It is a layer over a middleware, and it adds message definitions
that robots share and programs that already exist: every driver for a
lidar of our kind publishes the scan above, and our robot's localization,
planner, and controller are from Nav2. We wrote none of them.

DDS suits this robot because all 8 programs are on one computer.
Discovery passes, nothing is lost, and there is no program in the middle
that can stop. A laptop on Wi-Fi changes that, and ROS 2 added Zenoh and
its router for that case. A team leaves ROS 2 out on a microcontroller,
and between a few programs whose connections never change.

ROS 2 has two more shapes of exchange than a topic. A **request** is a
question with one answer (ROS 2 calls it a service, which is not how we
use that word). An **action** is a long task: it is given a goal,
reports how far along it is, and can be cancelled.

| Name | Shape | Carries |
|---|---|---|
| `/scan` | Topic | A scan, 10 a second, best effort |
| `/cmd_vel` | Topic | A speed for the wheels, 20 a second, reliable |
| `/map` | Topic | The map, once, reliable and kept for late readers |
| `/map_server/load_map` | Request | A file name, answered with a map |
| `/navigate_to_pose` | Action | A goal, then the distance left, then the result |

Each row is an interface, and it now has more in it than the first
lesson's: a name, a message definition, a rate, and delivery settings.
One more line belongs with them, which is what the reader does when
nothing arrives. Our robot's wheels stop when no speed has come for
0.5 s.

> **To go deeper**
> [Designing Data-Intensive Applications](https://dataintensive.net/),
> chapter 4, covers message definitions and what happens when one side
> changes. The [LCM paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf)
> is 6 pages on why the team of a self-driving car wrote its own
> middleware. [ROS on DDS](https://design.ros2.org/articles/ros_on_dds.html)
> and the [2023 report](https://discourse.openrobotics.org/t/ros-2-alternative-middleware-report/33771)
> that added Zenoh give ROS 2's reasons for both.
