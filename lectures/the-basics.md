# The basics

Robotics Software Engineering · Lecture slides

> **Notes** For the lesson "The basics", which students read before this
> class. It is the one class of the term with laptops out. Every student
> works on their own laptop, on the course's robot in its simulator: they
> make it drive, make it faster, and keep the change. Each slide holds
> everything a student needs to do its step, and these notes only add
> background. One class of 75 minutes: the build (10 minutes), the first
> drive (12), what is running (5), a faster robot (15), C++ (8), git
> (13), what a container keeps (8), and the close (4). The times on the
> chart were measured on one Apple Silicon Mac. Nothing here has been
> tried on Windows.

---

## Start the build

```bash
git clone https://github.com/canonlearning/robotics-software
cd robotics-software/code
docker compose up -d --build
```

Open a terminal on your laptop, with Docker running. The build downloads
about 2 GB.

> **Notes** Talk over the build: what an image and a container are, and
> the next slide.

---

Today: make the robot drive, make it faster, and keep the change.

> **Notes** The robot is the one in the first lesson's diagram: two
> wheels, a lidar, and a room 5 meters by 4. There is no window to watch.
> We see it through what it prints.

---

## Go into the container

```bash
docker compose exec robot bash
pwd
ls
ls robot
```

The prompt now starts with `root@`: this terminal is inside the container.
`pwd` prints the folder we are in. `ls` lists what is in a folder.

> **Notes** `/course` in the container is the folder `code` on the
> laptop. The files in `robot` are the robot: its simulator, its map, and
> its settings.

---

## Two terminals on one screen

```
tmux                     start it

Ctrl-b  then  %          split the screen in two
Ctrl-b  then  an arrow   move to the other side
```

The robot needs two terminals: one to run it, and one to send it a goal.

> **Notes** Ctrl-b is pressed and let go, and then the next key is
> pressed. Wait here until most of the room has two sides.

---

## Start the robot, on the left

```bash
ros2 launch robot/robot.launch.py | tee -i ~/launch.log
```

It is ready when it prints `Managed nodes are active`, after a few
seconds. It then holds this side of the screen. `| tee -i` also saves
everything it prints in the file `~/launch.log`.

---

## Drive it, on the right

```bash
time python3 robot/goal.py 3.8 0.0
echo "0.2 41" >> ~/times.txt
```

The first line sends the robot 3.8 meters across the room and prints
`Arrived.` `time` then prints how long that took, after `real`. In the
second line, put your seconds in place of the 41. `>>` adds the line to
the end of a file.

> **Notes** The drive takes about 40 seconds. The robot's top speed is
> 0.2 meters a second as it comes, which is the first number of the line.

---

## How many programs is the robot?

1. 1
2. 2: the simulator and the navigation
3. 8
4. More than 20

> **Notes** Vote by hands while the robots drive.

---

## Count them, on the right

```bash
ps -e
grep "Reached the goal" ~/launch.log
wc -l ~/launch.log
```

`ps -e` lists every running program. The robot is `python3`, which is its
simulator, and the seven names under it. `grep` prints the lines of a file
that hold the words: the line starts with the name of the program that
said it. `wc -l` counts a file's lines.

> **Notes** The vote's answer is C. The line that `grep` finds starts
> with `[controller_server-5]`. These are the boxes of the first lesson's
> diagram, as processes.

---

The robot is 8 programs, and each one is a process of its own.

---

## At twice the top speed, how long will the drive take?

1. About 20 seconds: half
2. About 26 seconds
3. About 41 seconds: the same
4. The robot will hit a wall

> **Notes** Vote by hands. A is the popular answer. They are about to
> measure it.

---

## Change the top speed to 0.4, on the right

```
nvim robot/nav2.yaml

/desired  then  Enter    jump to the line
A                        type at the end of the line
Backspace                delete the old number
Esc                      stop typing
:wq  then  Enter         save and leave
:q!  then  Enter         leave without saving
```

---

## Drive it again

```bash
# on the left: stop the robot, and start it again
ros2 launch robot/robot.launch.py | tee -i ~/launch.log

# on the right
time python3 robot/goal.py 3.8 0.0
echo "0.4 26" >> ~/times.txt
```

Ctrl-C stops the robot. The up arrow brings back an earlier command. The
robot reads its settings when it starts, so it has to be started again.

> **Notes** Starting again also puts the robot back in its corner. After
> Ctrl-C the robot's 8 programs are gone within a second, which `ps -e`
> shows. With a plain `tee` the launch prints a long Python error as it
> stops, and `-i` is there to prevent that.

---

## Now 3.0

```bash
cat ~/times.txt
```

Change the line to 3.0, start the robot again, time the drive, and add
the time to the file. `cat` prints a file.

> **Notes** About 5 minutes. Ask for times from around the room.

---

## The times on one laptop

::visual{name="drive-times"}

> **Notes** Four steps, one bar each: 41, 26, 24, and 36 seconds. The
> room tried 0.4 and 3.0, and the bar for 1.0 is extra. The vote's answer
> is B. At 3.0 the robot also stopped about 15 centimeters
> further from the goal. The room's times will differ. Why the time stops
> falling is the subject of week 5, control. That the controller slows
> for the turns in the path is the teacher's reading and was not
> measured.

---

At twice the top speed the drive took 26 seconds, not 20. At 3.0 it took
longer than at 0.4.

---

## A program in C++

```bash
cat basics/drive_time.cpp
g++ basics/drive_time.cpp -o basics/drive_time
./basics/drive_time
```

On the right. The file is a program in C++ that divides the distance by
the top speed. `g++` builds it into a program the computer can run, named
after `-o`. The last line runs it.

> **Notes** It prints 19 seconds for 0.2, and the robot took about 41:
> the path is not straight, and the robot speeds up, slows down, and
> turns. C++ is here because the navigation programs they counted are
> written in it.

---

## Change its speed to 0.4

```
nvim basics/drive_time.cpp

/0.2  then  Enter        jump to the number
R                        type over it
Esc                      stop typing
:wq  then  Enter         save and leave
```

Then run it again, with `./basics/drive_time`.

---

## What does it print?

1. 9.5 seconds
2. 19 seconds
3. An error
4. Nothing

> **Notes** Vote by hands as they run it. A is the popular answer, and
> their own screens say B.

---

## Build it again

```bash
g++ basics/drive_time.cpp -o basics/drive_time
./basics/drive_time
```

It printed 19 because the program was built before the change. Built
again, it prints 9.5.

---

`./basics/drive_time` is the program that `g++` built. After a change to
the `.cpp` file, it has to be built again.

---

## What did we change?

```bash
cd robotics-software/code
git status
git diff
```

Open a second terminal on the laptop for this: git is not used inside
the container today. `git status` names the files that changed. `git diff`
shows each changed line as it was, in red, and as it is, in green.

> **Notes** Two files: the robot's settings and the C++ program. The
> built program `drive_time` is not listed, because the repository is set
> to leave it out.

---

## Put one back

```bash
git restore robot/nav2.yaml
git diff
git blame -L 72,72 robot/nav2.yaml
```

`git restore` puts a file back as it was in the last commit, so
`git diff` no longer shows it. `git blame` says who last changed line 72,
and when: the person who chose 0.2.

> **Notes** What `git restore` takes away is gone for good: that is the
> first accident of the practice problem "What is gone for good".

---

## Choose a speed

```
nvim robot/nav2.yaml     in the container, on the right
git diff                 on the laptop
```

Set the top speed you would give this robot. `git diff` shows your choice
against the 0.2.

> **Notes** Ask two people which speed they chose, and why. A choice with
> a reason is what a quiz asks for.

---

## Tell git who you are

```bash
git config --global user.name "Your Name"
git config --global user.email "you@gatech.edu"
```

On the laptop, once. Git writes this name on every commit you make.

---

## Keep it, on a branch

```bash
git switch -c faster
git commit -a -m "Drive faster"
git log --oneline -3
```

The first line makes a branch and moves to it. The second saves every
changed file as one commit, with a message. The third lists the newest
commits: yours is on top.

> **Notes** Nothing leaves the laptop. A student cannot push to the
> course's repository, and nobody is asked to.

---

## On `main`, what is the top speed?

```bash
git switch main
grep desired robot/nav2.yaml
```

Guess before you run the two lines.

1. Your speed
2. 0.2
3. The file is gone
4. Git refuses to switch

> **Notes** Vote by hands before they run it. The answer is B: the
> commit is on `faster`, and `main` does not have it. Switching branches
> changes the files in the folder.

---

## Merge it

```bash
git merge faster
grep desired robot/nav2.yaml
git log --oneline -3
```

`git merge` brings the commits of `faster` into `main`. The file has your
speed again, and `git log` shows your commit on `main`.

> **Notes** It prints "Fast-forward": `main` had no commits of its own,
> so its name moves forward to theirs. Their copy of the course is now
> one commit ahead of the one on GitHub, and stays that way.

---

## After `docker compose down`, what is left?

1. The speed in `nav2.yaml`, and the times in `~/times.txt`
2. Only the speed
3. Only the times
4. Neither

> **Notes** Vote by hands. A is the popular answer.

---

## Delete the container, and make a new one

```
Ctrl-C                   on the left, to stop the robot
exit                     three times

docker compose down
docker compose up -d
docker compose exec robot bash
```

The first two `exit`s close the two sides of tmux, and the third leaves
the container. `down` deletes the container, and `up` makes a new one
from the image.

---

## What is left?

```bash
grep desired robot/nav2.yaml
cat ~/times.txt
```

The speed is still there. The times are gone.

> **Notes** The vote's answer is B. `robot/nav2.yaml` is in the folder
> that `compose.yaml` shares with the laptop, so it is on the laptop's
> disk. `~/times.txt` was in the container's own folders.

---

`~/times.txt` was inside the container, and was deleted with it.
`robot/nav2.yaml` is in the folder the container shares with the laptop.

---

## What we used

- tmux put two terminals on one screen
- `ps` and `grep` showed what was running, and what it printed
- Neovim changed a line in a file
- `g++` built a C++ program
- git showed what changed, and kept it as a commit
- Docker gave every laptop the same robot

---

## Before the next class

- Work the six practice problems of "The basics" on paper
- Run `nvim +Tutor`, which takes 30 minutes
