---
title: It works in my terminal
answer: Two of the five find ros2. The script has to source the setup file itself
---

A robot's computer has ROS 2 in `/opt/ros/jazzy`, and the last line of
`~/.bashrc` is `source /opt/ros/jazzy/setup.bash`. The file `start.sh`
starts the robot. It is a **script**: a file of commands that the shell
runs from top to bottom.

```bash
#!/bin/bash
ros2 launch robot.launch.py
```

The script is started in five ways. Two of them use commands that the
lesson does not: `sudo` runs a command as root, the user that is allowed
to do anything, and `ssh robot` connects to the robot's computer from
another one.

- **A.** In a terminal on the robot: `./start.sh`
- **B.** In the same terminal: `sudo ./start.sh`
- **C.** From a laptop, in one line: `ssh robot ./start.sh`
- **D.** From a laptop: `ssh robot`, and then `./start.sh` in the terminal
  that opens
- **E.** By the system, each time the robot is turned on

1. Say which of the five find `ros2`.
2. For each that does not, say why.
3. Change `start.sh` so that all five work.

## Solution

### Ask who started it

A program is handed a copy of the environment variables of the program
that started it. `ros2` is found only when `PATH` has ROS 2's folder in
it, and that folder is added by `.bashrc`. So for each way we ask what
started the script, and whether `.bashrc` had run there.

| Way | Started by | `.bashrc` ran | Finds `ros2` |
|---|---|---|---|
| A | A terminal | Yes | Yes |
| B | `sudo` | Yes, but `sudo` does not pass `PATH` on | No |
| C | `ssh`, with no terminal to type in | It stops at its first lines | No |
| D | A terminal, opened by `ssh` | Yes | Yes |
| E | The system | No | No |

### Explain the three that fail

**B.** `sudo` starts the program as root, and for safety it replaces
`PATH` with a fixed list of the system's folders.

**C.** With a command on its line, `ssh` runs that command and opens no
terminal. Ubuntu's `.bashrc` begins with a check for this, and stops
there:

```bash
# If not running interactively, don't do anything
case $- in
    *i*) ;;
      *) return;;
esac
```

`$-` holds the shell's settings, and it has an `i` in it only when a
person is typing commands. Here nobody is, so `.bashrc` returns. The
`source` line is at the bottom, so it is never reached.

**E.** The system starts the script with no terminal at all, and
`.bashrc` belongs to terminals.

All three print `ros2: command not found`.

### Fix the script

```bash
#!/bin/bash
source /opt/ros/jazzy/setup.bash
ros2 launch robot.launch.py
```

A script that needs something in its environment sets it up itself. Then
it does not matter what starts it.

### Check our own variables

The same rule covers a variable of our own. A variable is handed on only
once it is exported.

```
$ ROBOT=rover
$ ./start.sh          # the script sees no ROBOT
$ export ROBOT
$ ./start.sh          # now it does
```

### Run it

In a terminal where `ros2` works, write the first `start.sh` with
`ros2 topic list` as its second line, so that it needs no launch file.
`env -i` starts a program with an empty environment, which is what the
system does in E.

```
chmod +x start.sh
./start.sh            # A: prints the topics
sudo ./start.sh       # B: ros2: command not found
env -i ./start.sh     # as in E: ros2: command not found
```
