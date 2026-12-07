# Connecting the services

Robotics Software Engineering · Lecture slides

> **Notes** For the lesson "Connecting the services", which is the
> reading. These slides do not repeat it: in place of the course's robot
> and its lidar scan they follow MIT's car in the 2007 DARPA Urban
> Challenge and LCM, the middleware its team wrote, with their own
> drawings. The class takes the team's decisions in order, and the room
> votes on each before seeing what the team did. One class of 75 minutes:
> the car (10 minutes), what the bytes mean (20), finding the sender (20),
> a lost message (15), ROS 2 today (5), and the close (5). The right arrow
> builds a slide up one piece at a time.

---

## The 2007 DARPA Urban Challenge

![Two cars with roof racks of sensors meet at an intersection, with no driver in either](images/urban-challenge.jpg)

Photo: DARPA, on the course of the Urban Challenge, November 3, 2007

> **Notes** Two cars with no driver meet on the course. The blue one is
> Stanford's and the other is Virginia Tech's. Neither is MIT's car: no
> photograph of it that is free to use was found. The photo is from
> [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:UrbanChallenge_StandfordRacingandVictorTango.JPG),
> where it is marked as a work of the United States government. Let the
> room look before saying anything.

---

## A race for cars with no driver

- 90 km through streets, with other traffic
- Some of that traffic was other cars with no driver
- MIT entered a car, and wrote its software in many places at once

> **Notes** From Huang, Olson, and Moore,
> ["LCM: Lightweight Communications and Marshalling"](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf)
> (2010), section V: "a 90 km race course through a suburban environment
> in the presence of both robotic- and human-driven vehicles", and
> "Software development was distributed across many people working from
> different locations". Say nothing about middleware yet.

---

## How many messages a second passed between the car's programs?

1. About 70
2. About 700
3. About 7,000
4. About 70,000

> **Notes** Vote by hands. The room has no way to know, and the vote is
> to make it guess the scale. The answer is C, on the next slide.

---

## What ran in the car

::visual{name="car-programs"}

> **Notes** Four steps. (1) Ten computers. (2) Seventy programs. Seven
> are drawn on each computer, and the paper does not say how they were
> spread. (3) 6,775 messages a second and 16.6 MB a second, which is the
> vote's answer. (4) Almost 100 kinds of message, and the two squares are
> the smallest and the largest: a position is a few numbers and a camera
> picture is several megabytes. [The paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf), section V: "70
> separate modules were simultaneously active, spread across 10 networked
> workstations", "The average bandwidth used by the entire LCM network
> was 16.6 MB/s, with an average transmission rate of 6,775 messages/s",
> and "almost 100 different message types". The paper says module where
> the course says service.

---

> **On paper**
> Work out the size of the average message, in bytes.

> **Notes** Give one minute. The slip to look for is dividing the wrong
> way round, which gives a number far below 1.

---

## The average message

$$
\begin{aligned}
\text{size} &= \frac{16.6\ \text{MB a second}}{6{,}775\ \text{messages a second}} \\[2ex]
  &= \frac{16{,}600{,}000\ \text{bytes}}{6{,}775} \\[2ex]
  &\approx 2{,}450\ \text{bytes}
\end{aligned}
$$

> **Notes** Three lines. A picture is several million bytes, so for the
> average to be 2,450 nearly all of the messages are small. The team wrote
> its own middleware to carry them, and called it LCM. The rest of the
> class is the decisions in it.

---

## One of the definitions, last week and this week

```
struct motor_command_t {
    int64_t utime;
    byte    power;     // last week: 0 to 255
}

struct motor_command_t {
    int64_t utime;
    int8_t  power;     // this week: -128 to 127
}
```

> **Notes** Each kind of message has a written definition like this, and
> on the car many of them "changed frequently as the capabilities and
> requirements of each module evolved" ([the paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf), section V).
> This one is made up, in LCM's own syntax, around the paper's example of
> "a disagreement in the signedness of a motor control message". The
> sender was built last week and the receiver this week. The power is
> rising: 125, 126, 127.

---

## The sender writes 128. What does the motor do?

1. It turns a little faster
2. It stops
3. It goes to full reverse
4. The receiver reports an error

> **Notes** Vote by hands. A is the popular answer. Do not settle it:
> the drawing does.

---

## The same byte, read two ways

::visual{name="signed-byte"}

> **Notes** Four steps. (1) The sender's numbers, and each one as a byte.
> (2) The receiver's reading of the first three bytes: the same numbers.
> (3) At 128 the receiver reads -128, and at 129 it reads -127, because
> it counts the first bit as -128. (4) The motor's power as bars: full
> forward, then full reverse. The vote's answer is C.
> [The paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf): the robot would "suddenly jump to maximum reverse
> power when the value transitions from 0x7f to 0x80".

---

Every byte arrived as it was sent. The two programs were built from two
definitions.

> **Notes** This is the reading's section "What the bytes mean", where
> the course's lidar scan is read as 8 bytes a number in place of 4.

---

## How did the team catch a program built from an old definition?

1. A version number, written by hand in each definition
2. A hash of the definition at the front of every message
3. A central server that checks each program when it starts
4. A rule that everyone rebuilds every morning

> **Notes** Vote by hands. A is what most teams do first, and it fails
> when someone changes a field and forgets the number. The answer is B.

---

## The fingerprint

::visual{name="fingerprint"}

> **Notes** Five steps. (1) The message of the last drawing, with 8 bytes
> in front. (2) The sender's definition and the hash made from it. (3)
> The receiver's definition gives another hash. (4) The receiver reports
> a type error and does not use the message, so the motor never sees the
> 128. (5) What it does not catch: the two definitions now have the same
> names and types and disagree on the unit, and the hashes are equal. Ask
> the room which fault of the first class this is: Mars Climate Orbiter,
> which is the teacher's reading and not in the paper. The hash values
> are made up. [The paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf), section III-B: "prepending each LCM
> message with a 64-bit fingerprint derived from the type definition",
> which is "a hash of the member variable names and types", and "If the
> fingerprint does not match the LCM client's expected fingerprint, a
> type error is reported". The reading's practice problem "One side is
> upgraded" is this on paper.

---

## What the fingerprint takes

$$
\begin{aligned}
\text{bytes a second} &= 8\ \text{bytes} \times 6{,}775\ \text{messages a second} \\[2ex]
  &= 54{,}200\ \text{bytes a second} \\[2ex]
\text{share} &= \frac{54{,}200}{16{,}600{,}000} \approx 0.3\%
\end{aligned}
$$

> **Notes** Three lines. 64 bits are 8 bytes. The check is made on every
> message and takes a third of a percent of the traffic.

---

## Who reads the car's position?

- Nearly every one of the 70 programs reads it
- Other messages have one or two readers
- Programs are started and stopped all day while the car is built

> **Notes** [The paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf),
> section V: some messages, "such as the pose estimates, were subscribed
> to by virtually every module on the network, while others had only one
> or two subscribers". The third point is from section I: modules are
> "started and stopped independently".

---

## How should the position get to its readers?

1. The sender keeps a list of readers and sends to each
2. A hub in the middle receives it and passes it on
3. A hub introduces each reader to the sender, and then they talk directly
4. Send it once to every computer, and let each program ignore what it does not want

> **Notes** Vote by hands. B and C were the usual designs then: the paper
> says "Most of these systems employ a centralized hub, whether it is
> used for message routing or merely for 'match making'". Do not settle
> it yet.

---

> **On paper**
> Suppose 60 of the 70 programs read the position, through a hub that
> passes each message on. Count how many times one position is sent.

> **Notes** Give one minute. 61: once to the hub and once to each
> reader. The 60 is made up for the task. The paper's point is the
> growth: with a hub, the number of sends "scales linearly with the
> number of subscribers".

---

## One message, ten computers

::visual{name="send-to-all"}

> **Notes** Four steps. (1) The ten computers, and the one that sends.
> (2) A hub: one send in and one out for each reader. Six readers are
> drawn, so 7 sends. (3) LCM: the message is put on the network once, and
> every computer receives it. Programs that did not subscribe throw it
> away. (4) What that means for the car: no hub and one send, and every
> computer is handed all 16.6 MB a second. The vote's answer is D. How
> many computers want the message is made up for the drawing.
> [The paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf), section III-C: "simply to broadcast all messages
> to all clients. A client discards those messages to which it is not
> subscribed", so "it does not require a centralized hub". Its
> time-to-live setting, "most commonly set to 0" or 1, keeps the messages
> on one computer or one network.

---

## Two of these cars are parked in one garage, on one network

1. Each car's planner gets its own car's position
2. Each car's planner gets both positions, with no sign of which is which
3. Both cars report an error
4. Neither car gets a position

> **Notes** Vote by hands. The answer is B, and it is the teacher's
> reading of the design, not a case in the paper: a message sent to every
> computer reaches the other car's computers too, under the same name.
> The fix is a different address for each car. The reading's practice
> problem "Two programs send the wheels a speed" is this on the course's
> robot.

---

## The same thing in ROS 2

```
ROS_DOMAIN_ID=5 python3 scan_talker.py
python3 scan_listener.py best_effort 1
ROS_DOMAIN_ID=5 python3 scan_listener.py best_effort 1
```

> **Notes** Run these in the course container, in `/course/connecting`,
> each in its own terminal. The first sends scans in domain 5. Ask the
> room what the second prints before running it: it prints no scan and no
> warning, and ends with `used 0 scans in 12 s`, because it is in domain
> 0. The third is in domain 5 and prints a line for each scan. A domain is
> ROS 2's way to keep two robots on one network apart. This was run in
> the course container.

---

## ROS 2 has to find each program

- ROS 2 does not send to everyone: each program finds the others first
- We start programs that send no data, and count packets for 20 seconds
- 4 programs exchange 610 packets

> **Notes** These counts are the reading's table, measured in the course
> container with ROS 2 over Fast DDS. To make the count live, start
> `tcpdump -i any -n -q udp portrange 7400-7999 -w /tmp/count.pcap`,
> start `python3 idle_node.py 1` to `4` in `/course/connecting`, stop
> them all after 20 seconds, and count with
> `tcpdump -n -r /tmp/count.pcap | wc -l`. A run of this gave 648 for 4
> programs.

---

## How many packets for 8 programs?

1. 610
2. About 1,200
3. About 2,500
4. About 5,000

> **Notes** Vote by hands. B is the popular answer: twice the programs,
> twice the packets. The answer is C: 2,489. The next slide says why.

---

## Count the pairs

$$
\begin{aligned}
4\ \text{programs} &: \frac{4 \times 3}{2} = 6\ \text{pairs} \\[2ex]
8\ \text{programs} &: \frac{8 \times 7}{2} = 28\ \text{pairs} \\[2ex]
70\ \text{programs} &: \frac{70 \times 69}{2} = 2{,}415\ \text{pairs}
\end{aligned}
$$

> **Notes** Three lines. Each pair of programs exchanges its list of
> topics, so the packets follow the pairs: 28 is 4.7 times 6, and the
> count went up 4.1 times. The last line is the car's 70 programs. Nobody
> ran 70 programs for this: it is the count of pairs only.

---

LCM finds nothing, and every computer receives everything. ROS 2 over
DDS finds every pair, and only readers receive.

> **Notes** Neither is free of work. The reading's figure in "Three
> readers" has a third way, a broker, which is the hub of the vote.

---

## A wheel reading is lost

- The wheels report how far the car has rolled, many times a second
- The network loses one reading
- The next reading is already on its way

> **Notes** The wheel reading is the paper's example. It gives no rate
> for it.

---

## What should the middleware do with the lost reading?

1. Send it again, and hold the later readings until it arrives
2. Send it again, and deliver the later readings in the meantime
3. Drop it
4. Stop the car

> **Notes** Vote by hands. A is what a plain socket does, and it is the
> popular answer, because losing data feels wrong. Do not settle it yet.

---

## Send it again, or drop it

::visual{name="late-or-lost"}

> **Notes** Five steps. (1) Eight readings, sent at a steady rate. (2)
> The third is lost. (3) Sent again: readings 4, 5, and 6 wait for it, and
> four readings arrive at one moment. (4) Dropped: every other reading
> arrives when it was sent, and the reader has a gap where reading 3 was.
> (5) The held readings are marked: each was old when it arrived. The
> times in the drawing are made up to show the order.

---

## What the team chose

- LCM drops a lost message and never sends it again
- Sending again would delay the messages behind it
- A message that has to arrive is handled by the programs, on top of LCM

> **Notes** The vote's answer is C. [The paper](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf),
> section III-C: "a lost packet (e.g., a wheel encoder reading) simply be
> dropped rather than delay future messages", and "higher level semantics
> may still be implemented on top of the LCM message passing service".

---

## The same choice on the course's robot

- We dropped 20% of the packets and sent scans, 10 a second, for 12 seconds
- Dropped when lost: 93 scans arrived, and none was more than 0.1 s old
- Sent again when lost: 106 arrived, and 59 of them were more than 0.1 s old
- The oldest was 0.91 s old

> **Notes** Measured in the course container with ROS 2 over Cyclone DDS,
> one run of each, with the packets dropped on the container's own
> network. It is the first table of the reading's section "A network
> that loses packets". Best effort and reliable are ROS 2's names for the
> two.

---

## How far does a car drive in that time?

$$
\begin{aligned}
\text{distance} &= \text{speed} \times \text{time} \\[2ex]
  &= 10\ \text{m/s} \times 0.91\ \text{s} \\[2ex]
  &= 9.1\ \text{m}
\end{aligned}
$$

> **Notes** Three lines. The 0.91 s is from the course's robot and the 10
> meters a second is a round speed for a car in a town, 36 km an hour. It
> is not a number from the race.

---

> **On paper**
> Name one message on a car that must not be lost. LCM will not send it
> again. Say what the two programs do about it.

> **Notes** Give three minutes, in pairs. Good answers: the stop command,
> the goal. What the programs do: the sender repeats it until the reader
> answers, or it sends the whole state many times a second ("stopped:
> yes") and not the change once. The common wrong answer is "make that
> one reliable", which LCM does not have. The second half to draw out:
> the reader has a rule for when nothing comes, as the course's wheels
> stop after 0.5 s.

---

A program that reads a message has to say what it does when the message
does not come.

> **Notes** This is the last line of the reading, and the practice
> problem "The controller stops" of the first lesson.

---

## ROS 2 and the same decisions

- ROS 2 was built on DDS: each program finds the others, with no hub
- On Wi-Fi, the packets that DDS finds programs with can be lost or blocked
- In 2023 ROS 2 chose Zenoh as a second middleware, with a router that programs find each other through
- A small robot and a laptop on Wi-Fi: 686 packets to find each other with DDS, 31 with Zenoh

> **Notes** The choice of Zenoh is in the
> [ROS 2 alternative middleware report](https://discourse.openrobotics.org/t/ros-2-alternative-middleware-report/33771)
> (2023). The two counts are from the company that makes Zenoh,
> ["Minimizing Discovery Overhead in ROS2"](https://zenoh.io/blog/2021-03-23-discovery/)
> (2021): a TurtleBot3 Burger and a laptop running RViz2, and the DDS
> count is the best of five runs. Say whose numbers they are. The second
> point is as the reading gives it and was not measured for this course.

---

## Four decisions, three systems

::visual{name="three-systems"}

> **Notes** Four steps, one row each. (1) The definition: LCM checks a
> hash in every message, DDS checks the name of the type when two
> programs meet, and Zenoh carries bytes and checks nothing. (2) Finding
> the sender. (3) A lost message: the car's team chose once, and DDS and
> Zenoh ask for each topic. (4) A program in the middle: only Zenoh's
> router, as ROS 2 sets it up. LCM's column is from the paper, and the
> other two are the reading's table.

---

## What to write down for one message

- Its name
- Its definition: the fields, their types, and their units
- How often it comes
- What happens to one that is lost
- What the reader does when none comes

> **Notes** This is the interface of the first class with two lines
> added. On the car, the definitions were where the teams agreed: the
> paper says they "became a convenient place for developers to agree on
> how modules would interface".

---

## Summary

- Bytes arrive without their meaning: both sides are built from one definition
- A hash of the definition catches a program that was not rebuilt
- A message is published to a name, and the reader has to find the sender or be sent everything
- A lost message is sent again or dropped, and sending again makes later ones late

---

## Before the next class

- Read the lesson "Connecting the services"
- Work its three practice problems on paper
- For "Two programs send the wheels a speed", write your prediction before opening the solution

---

## Sources

- [LCM: Lightweight Communications and Marshalling](https://april.eecs.umich.edu/media/pdfs/huang2010.pdf)
  (Huang, Olson, and Moore, 2010)
- [ROS 2 alternative middleware report](https://discourse.openrobotics.org/t/ros-2-alternative-middleware-report/33771)
  (2023)
- [Minimizing Discovery Overhead in ROS2](https://zenoh.io/blog/2021-03-23-discovery/)
  (the Zenoh team, 2021)

> **Notes** Every number about the car is from the first. The numbers
> about the course's robot were measured in the course container and are
> in the reading.
