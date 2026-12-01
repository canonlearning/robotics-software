---
title: Which file is the container running
answer: Monday's file, then Tuesday's, then Tuesday's file beside Monday's copy of the tools
---

`start_robot.py` prints `version 1`. On Monday we build an image named
`my-robot` from this Dockerfile.

```dockerfile
FROM ros:jazzy
RUN git clone https://github.com/team/tools /tools
COPY start_robot.py /app/start_robot.py
```

`RUN` runs a command while the image is built, and here it downloads a
repository of tools. `COPY` copies a file from our folder into the image.

On Tuesday we change `start_robot.py` on our laptop so that it prints
`version 2`, and a teammate pushes a fix to the `tools` repository.

Say what is printed by each of these, in this order.

1. `docker run my-robot python3 /app/start_robot.py`
2. `docker run -v ~/project:/app my-robot python3 /app/start_robot.py`
3. `docker build -t my-robot .`, and then the command of 1 again.

Then say whether the container of 3 has the teammate's fix in `/tools`.

## Solution

### Run the image as it was built

`COPY` copied Monday's file into the image. Editing the file on the
laptop changes nothing in the image, so 1 prints `version 1`.

### Share the folder

With `-v`, the container's `/app` is our `~/project`, in place of what
the image has there. So 2 prints `version 2`. Every later save on the
laptop is seen in the container at once.

### Build again

A build does not start over. For each step it asks whether anything has
changed, and reuses Monday's result when nothing has.

```
 => CACHED [2/3] RUN git clone https://github.com/team/tools /tools
 => [3/3] COPY start_robot.py /app/start_robot.py
```

For `COPY`, Docker compares the file, which changed, so that step runs
again and 3 prints `version 2`. For `RUN`, Docker compares only the text
of the line, which is the same as on Monday. The clone is not run again,
and `/tools` does not have the fix.

`docker build --no-cache` runs every step again.

### Choose between copying and sharing

Share the folder while writing the code, because every save is seen at
once. Copy the code into the image when the image has to run somewhere
our folder is not (the robot), and build it again for each change.

### Run it

`RUN date` stands in for the clone, because its result changes every
time it is really run. Put this in a `Dockerfile` in a new folder:

```dockerfile
FROM ubuntu:24.04
RUN date > /built-at
COPY start_robot.py /app/start_robot.py
```

```
echo 'print("version 1")' > start_robot.py
docker build -t demo .
docker run --rm demo cat /built-at
echo 'print("version 2")' > start_robot.py
docker run --rm demo cat /app/start_robot.py
docker run --rm -v "$PWD":/app demo cat /app/start_robot.py
docker build -t demo .
docker run --rm demo cat /built-at
```

The first `cat` of the file shows version 1 and the second shows version
2. The last line prints the same time as the first build did.
