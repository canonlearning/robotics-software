# Syllabus

| Instructor | Term | Meets | Room | Office hours | Credit |
|---|---|---|---|---|---|
| Name, email | Fall 2027 | Tue and Thu, 2:00 to 3:15 | Building 101 | Wed, 1:00 to 2:00 | 3 hours |

## About

A robot's software is a set of programs, each with one job. This course
covers how they are built and connected, the tools used to do it, and how
to choose between tools.

No tool is right for every robot. Most classes take one part of a robot,
compare the options for it, and ask which fits which robot. The examples
are real robots, and the comparisons are run on a small simulated one.

## Prerequisites

One programming course, or the same experience. No robotics, Linux, or
ROS is needed.

## Each week

Two 75-minute classes and no lab. Read a short lesson before class. Take
a short quiz on paper in class. Practice problems with solutions are
posted and are not collected.

## Grading

Attendance is 33% and quizzes are 67%. Handing in the quiz is your
attendance, whatever you score.

4 absences and your lowest 4 quiz scores are dropped. There are no
projects, no exams, and no curve.

A is 90% and above, B is 80%, C is 70%, D is 60%.

## Quizzes

A quiz describes a robot in two sentences, gives two options, and asks
for your choice and your reason. The practice problems show the kind of
question.

## Missed classes

A missed quiz is not made up. An absence the Institute approves is
excused and does not use one of the 4.

## AI

Use it for everything except a quiz.

## Materials

A laptop that runs Docker. Nothing to buy: the lessons, problems, and
slides are free on the course site.

---

## Schedule

Two classes a week for 15 weeks. Two classes are open, and week 11 moves
first when the term has a break.

| | Week | First class | Second class |
|---|---|---|---|
| 1 | The system | What is a robot | The basics |
| 2 | Connecting the services | Connecting the services | ROS 2: what it is made of |
| 3 | Conversations and frames | ROS 2: the shapes of a conversation | Frames: agreeing on where things are |
| 4 | Simulation | What is simulated, and to test what | Choosing a simulator |
| 5 | Control | From a command to a path | Comparing controllers |
| 6 | Vision | A first detection | Comparing detectors |
| 7 | Planning | A first plan | Comparing planners |
| 8 | Orchestrating tasks | State machines | Nav2 and behavior trees |
| 9 | SLAM | Where is the robot | Choosing a SLAM system |
| 10 | Trusting the simulation | When the simulation is good enough | The model is the variable |
| 11 | Shipping it | Recording, debugging, and testing by replay | Open |
| 12 | Reinforcement learning | Train it and race your controller | Break it, then ship it |
| 13 | Learned policies | Imitation: from recordings to a policy | A policy is a service |
| 14 | Language models and world models | A language model as the task service | World models as simulators |
| 15 | Tradeoffs | Tradeoffs | Open |

## Outcomes

Students will be able to:

1. Break a robot's software into services and interfaces, and say what
   each service needs from the others.
2. Name the main options for each service (simulation, control,
   perception, planning, task orchestration, localization and mapping)
   and the criteria that separate them.
3. Choose among those options for a given robot and job, and justify the
   choice by what it gains and what it costs.
4. Explain why a choice that is right for one robot is wrong for another.
5. Judge how real a simulation has to be to answer a given question, and
   whether its result can be trusted.
6. Judge when a learned component fits better than a classical one, and
   what has to stay around it.
7. Find the service at fault from a recording of a robot that did the
   wrong thing.

## Policies

**Academic integrity.** Georgia Tech's
[Academic Honor Code](https://policylibrary.gatech.edu/student-life/academic-honor-code)
applies. A quiz is your own work, with no notes and no devices.

**Accommodations.** Arrange them through the
[Office of Disability Services](https://disabilityservices.gatech.edu)
and give the instructor the letter early in the term.

**Conduct.** The
[Student-Faculty Expectations Agreement](https://catalog.gatech.edu/rules/22/)
applies.
