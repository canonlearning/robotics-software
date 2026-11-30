# What is a robot

Robotics Software Engineering · Lecture slides

> **Notes** For the lesson "What is a robot", which is the reading. These
> slides do not repeat it: in place of the two software stacks and the
> course's robot they use Ingenuity, the Mars helicopter, and then Mars
> Climate Orbiter and the desert race car Stanley, with their own
> drawings. One class of 75 minutes: the helicopter and its jobs (25
> minutes), its sixth flight (25), the orbiter, the car, and the three
> decisions (20), and the close (5). The right arrow builds a slide up one
> piece at a time.

---

## Ingenuity

![Ingenuity standing on the ground on Mars](images/ingenuity-on-mars.jpg)

Photo: NASA/JPL-Caltech/ASU, taken by the Perseverance rover on April 5, 2021

> **Notes** The helicopter on Mars, two weeks before its first flight. The
> photo is [PIA24547](https://photojournal.jpl.nasa.gov/catalog/PIA24547).
> The two rotors are the long dark blades, one above the other, and the
> flat panel on top is its solar panel. Let the room look before saying
> anything.

---

## A helicopter on Mars

- Ingenuity flew on Mars from 2021 to 2024
- It was built to make up to 5 flights, and it made 72
- Mars is too far away to fly it by remote control
- Before each flight, the team sent it a list of waypoints
- Then it flew by itself

> **Notes** The 72 flights and the plan for 5 are from
> [JPL's announcement of the end of the mission](https://www.jpl.nasa.gov/news/after-three-years-on-mars-nasas-ingenuity-helicopter-mission-ends/)
> (January 25, 2024). The waypoints and the time lag are from Grip et al.,
> ["Flight Control System for NASA's Mars Helicopter"](https://doi.org/10.2514/6.2019-1289)
> (AIAA 2019): the lag "makes real-time communication during flight
> impossible". Say nothing about software yet.

---

## How does it know where it is?

1. GPS
2. A map of the ground, loaded before the flight
3. The team on Earth tracks it and tells it
4. It adds up its own motion from its sensors

> **Notes** Vote by hands. A is the popular answer, and there are no GPS
> satellites at Mars. C is the remote control again. The next slide
> settles it.

---

## What it has to work with

- A motion sensor: how it speeds up and turns, 500 times a second
- A laser: its height above the ground, 50 times a second
- A camera that looks down: 30 pictures a second
- No GPS, and no map

> **Notes** The vote's answer is D. The paper says that "no absolute
> reference for horizontal position and yaw angle is available". The
> motion sensor measures faster than this and is read out at 500 a
> second. All three rates are from
> [Grip et al. (2019)](https://doi.org/10.2514/6.2019-1289).

---

## From the sensors to the rotors

::visual{name="heli-services"}

> **Notes** Seven steps. (1) Sensors and rotors, with nothing between
> them: ask the room what has to go there. (2) Sense: the three rates.
> (3) Estimate: navigation takes all three sensors. (4) Plan: guidance
> makes the path from the waypoints. (5) Control: 500 commands a second,
> from the path and from where the helicopter is. (6) Decide: the mode
> commander. (7) The loop closes through Mars, which is not software. The
> names navigation, guidance, control, and mode commander are the ones in
> [Grip et al. (2019)](https://doi.org/10.2514/6.2019-1289).

---

A robot is a collection of services, each with different jobs.

> **Notes** This is the definition that opens the reading. The five jobs
> on the drawing are the rows of the reading's table.

---

## What does control do between two pictures?

1. It waits for the next picture
2. It sends 30 commands a second, one for each picture
3. It repeats its last command
4. It carries the estimate forward with the motion sensor

> **Notes** Say the two rates first: 30 pictures a second, and 500
> commands a second, so about 16 commands between two pictures. Vote by
> hands. A and B are the same belief: one program that does one thing
> after another. Do not settle it yet.

---

## Each service runs at its own rate

- The camera: 30 a second
- The laser: 50 a second
- The motion sensor and control: 500 a second
- Between pictures, the motion sensor carries the estimate forward

> **Notes** The vote's answer is D.
> [The paper](https://doi.org/10.2514/6.2019-1289) says that estimates from
> navigation arrive "delayed by several milliseconds" and are brought "to
> the current time using buffered IMU data". IMU is the motion sensor.

---

## Two computers

- The flight computer is a small chip with no operating system
- It runs the mode commander, guidance, and control, 500 times a second
- The navigation computer is a phone processor that runs Linux
- It runs the picture processing and navigation

> **Notes** From [Grip et al. (2019)](https://doi.org/10.2514/6.2019-1289): the
> flight computer is an "ARM
> Cortex-R5 microcontroller", with a spare, and the navigation computer is
> a Snapdragon 801 that "runs a non-realtime Linux operating system", with
> one core for the pictures and one for the navigation filter. "No
> operating system" is a plain way to say microcontroller: check the
> wording against the paper before teaching it.

---

## Why is control not on the faster computer?

1. The phone processor cannot run 500 times a second
2. Linux can hold a program up for a moment, and control cannot be late
3. To save power
4. Control was written first

> **Notes** Vote by hands. The answer is B. The paper calls the Linux
> computer "non-realtime". That control must never be late is the usual
> reason for such a split, and it is the teacher's reading of the design,
> not a sentence in the paper.

---

Which services there are, and where each one runs, was decided for this
machine.

> **Notes** This is the first of the reading's three kinds of decisions.

---

## Flight 6: the plan

- Climb to 10 meters
- Fly 150 meters southwest, at 4 meters a second
- Then 15 meters south, and 50 meters northeast
- Land

> **Notes** May 22, 2021. From the post by the chief pilot, Håvard Grip,
> ["Surviving an In-Flight Anomaly: What Happened on Ingenuity's Sixth Flight"](https://science.nasa.gov/blog/surviving-an-in-flight-anomaly-what-happened-on-ingenuitys-sixth-flight/)
> (NASA). The first 150 meters "went off without a hitch".

---

## What the camera sends to navigation

- A picture of the ground
- The time the picture was taken

> **Notes** This is an interface, as the reading defines it: what the data
> is, what form it has, and how often it comes. Here: a picture, with its
> time, 30 times a second.

---

## One of its pictures, from flight 6

![The ground from above, with the helicopter's shadow in the middle](images/flight-6-navcam.jpg)

Photo: NASA/JPL-Caltech, taken by Ingenuity's navigation camera on May 22, 2021

> **Notes** A picture from the camera that looks down, taken during
> flight 6. The dark shape is the helicopter's own shadow. This is all
> that navigation gets from the camera, 30 times a second: 640 by 480
> points of gray, and a time. The picture is from
> [PIA24598](https://photojournal.jpl.nasa.gov/catalog/PIA24598).

---

## 54 seconds into the flight

- One picture is lost
- Every picture after it arrives with the wrong time
- The pictures themselves are good

> **Notes** [The post](https://science.nasa.gov/blog/surviving-an-in-flight-anomaly-what-happened-on-ingenuitys-sixth-flight/):
> "a single image to be lost", and "all later
> navigation images being delivered with inaccurate timestamps". It calls
> the cause "a glitch" in "the pipeline of images" and says no more.

---

## What does the helicopter do?

1. Nothing: one lost picture in 30 a second does not matter
2. It drops, because navigation stops working
3. It swings back and forth
4. It notices the fault and lands at once

> **Notes** Vote by hands. A is the popular answer. Do not settle it yet.

---

## A picture with the wrong time

::visual{name="picture-times"}

> **Notes** Six steps. (1) Six pictures, each with its time. The ground
> moves from one to the next because the helicopter is flying. (2)
> Navigation checks each picture against where the motion sensor says the
> helicopter was at that time, and each one fits. (3) The third picture is
> lost. (4) The three after it carry the wrong time. (5) Each is now
> checked against the wrong moment, so each looks like an error, and
> navigation corrects for an error that is not there. (6) More than 20
> degrees of tilt, back and forth. The vote's answer is C.

---

## If the time is wrong by one picture

$$
\begin{aligned}
\text{distance} &= \text{speed} \times \text{time} \\[2ex]
  &= 4\ \text{m/s} \times \tfrac{1}{30}\ \text{s} \\[2ex]
  &\approx 0.13\ \text{m}
\end{aligned}
$$

> **Notes** Three lines. The post does not say how wrong the times were.
> This is what the time of one picture is worth at the speed of the first
> leg: 13 centimeters, and a new one 30 times a second.

---

## What happened

- It tilted more than 20 degrees, back and forth
- The rotors were driven hard, and the power it drew spiked
- It kept flying
- It landed about 5 meters from where it was sent

> **Notes** [The post](https://science.nasa.gov/blog/surviving-an-in-flight-anomaly-what-happened-on-ingenuitys-sixth-flight/):
> "roll and pitch excursions of more than 20 degrees,
> large control inputs, and spikes in power consumption", and a landing
> "within approximately 16 feet (5 meters)" of the place planned.

---

## What saved it?

1. A second camera took over
2. The team took control from Earth
3. It restarted navigation in the air
4. It was built to stop using pictures before it lands

> **Notes** Vote by hands. B was ruled out on the first slide, and it is
> still chosen. The next slide settles it.

---

## Two decisions, made years before

- Control stays stable when the timing is off
- Navigation stops using pictures in the last part of the descent

> **Notes** The vote's answer is D.
> [The post](https://science.nasa.gov/blog/surviving-an-in-flight-anomaly-what-happened-on-ingenuitys-sixth-flight/) credits both: the "stability
> margin", which was designed to cover "errors in timing", and "we stop
> using navigation camera images during the final phase of the descent".

---

Navigation did what it was written to do. What it was given was wrong.

> **Notes** The fault was in an interface, and no service had a mistake
> in it.

---

## Mars Climate Orbiter

![Three people in clean suits working on the spacecraft](images/orbiter-in-tests.jpg)

Photo: NASA, taken during tests on May 27, 1998

> **Notes** The spacecraft on the ground, seven months before its launch.
> The photo is NASA's GPN-2000-000498, from
> [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mars_Climate_Orbiter_during_tests.jpg).

---

## Two programs on the ground, 1999

- One program wrote down each push of the thrusters
- A second program read it, to work out the path to Mars
- They had agreed on newton-seconds
- The first program wrote pound-force seconds

> **Notes** From the
> [Mars Climate Orbiter Mishap Investigation Board Phase I Report](https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf)
> (NASA, November 1999). The first program is SM_FORCES and the
> file is the Angular Momentum Desaturation file. Both programs were on
> the ground, not on the spacecraft.

---

## How close it came to Mars

::visual{name="orbiter-heights"}

> **Notes** Four steps. (1) The plan was to pass 226 km above Mars. (2)
> The lowest height it could survive was 80 km. (3) It came in at about
> 57 km, and its signal was lost on September 23, 1999. (4) The cause: one
> pound-force is 4.45 newtons, so each push was counted as 4.45 times
> smaller than it was. All four numbers are from
> [the board's report](https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf).

---

Both programs ran without an error. They did not agree on what the
numbers meant.

> **Notes** The second practice problem of the reading is this fault on
> the course's robot.

---

## Stanley

![A blue car with five laser scanners on its roof](images/stanley.jpg)

Photo: DARPA, at the 2005 Grand Challenge

> **Notes** Stanford's car at the race. The five boxes on the roof are its
> lasers. The photo is from
> [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stanley2.JPG),
> where it is marked as a work of the United States government.

---

## The desert race, 2005

- A car with no driver, in a race across the desert
- 195 teams entered, 23 raced, and 5 finished
- Stanley won, in 6 hours and 54 minutes
- Its average speed was 19 miles an hour

> **Notes** From Thrun et al.,
> ["Stanley: The Robot that Won the DARPA Grand Challenge"](https://doi.org/10.1002/rob.20147)
> (Journal of Field Robotics, 2006). The race was on
> October 8, 2005.

---

## How many programs drove Stanley?

1. 1
2. 3, one for each computer
3. About 30
4. About 300

> **Notes** Vote by hands. [The paper](https://doi.org/10.1002/rob.20147):
> "approximately 30 modules executed
> in parallel", on three computers. The answer is C.

---

## The same jobs, divided another way

- Stanley: about 30 programs, with none in charge
- Ingenuity: 5 services, on 2 computers
- In both, each one runs at its own rate

> **Notes** [The paper](https://doi.org/10.1002/rob.20147):
> "no centralized master process" and "All modules
> are executed at their own pace". Stanley's lasers sent 75 scans a
> second, its planner ran 10 times a second, and its steering up to 20.

---

## Stanley and the wrong time

- Stanley put the time on every piece of data
- Its lasers sometimes sent the wrong time
- Then it saw obstacles that were not there

> **Notes** [The paper](https://doi.org/10.1002/rob.20147):
> "all data are globally time stamped", and
> "inaccurate time stamping of the laser data led to the insertion of
> phantom obstacles into the map". It is the helicopter's fault, 16 years
> earlier.

---

## Three kinds of decisions

- What the services are: 30 programs, or 5
- What passes between them: a picture and its time, a push and its units
- How each one is implemented: the rest of this course

> **Notes** These are the three in the reading's second paragraph.

---

None of the three has one right answer. A choice that suits one robot is
often wrong for another.

---

## Summary

- A robot is a collection of services, each with different jobs
- Every robot has the same jobs
- An interface is what two services agree on about their data
- Two programs that each work can still fail together

---

## Before the next class

- Read the lesson "What is a robot"
- Work its four practice problems on paper
- Bring your drawing for "An arm at a belt"

---

## Sources

- [Ingenuity's sixth flight, by its chief pilot](https://science.nasa.gov/blog/surviving-an-in-flight-anomaly-what-happened-on-ingenuitys-sixth-flight/) (NASA, 2021)
- [The flight control system of the Mars helicopter](https://doi.org/10.2514/6.2019-1289) (Grip
  et al., 2019)
- [The end of Ingenuity's mission](https://www.jpl.nasa.gov/news/after-three-years-on-mars-nasas-ingenuity-helicopter-mission-ends/) (JPL, 2024)
- [The Mars Climate Orbiter mishap report](https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf) (NASA, 1999)
- [Stanley, the robot that won the DARPA Grand Challenge](https://doi.org/10.1002/rob.20147)
  (Thrun et al., 2006)

> **Notes** Every number on these slides is from one of these five. The
> two papers are behind a publisher's page. A free copy of the helicopter
> paper is [on the Internet Archive](https://web.archive.org/web/https://dartslab.jpl.nasa.gov/References/pdf/2019-mars-heli.pdf).
