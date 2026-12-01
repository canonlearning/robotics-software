---
title: The script that deleted the wrong folder
answer: Everything in the folder it was started from. One line, set -eu, stops it
---

A robot keeps its recordings on a second disk, which shows up as the
folder `/data`. The file `clean.sh` is a **script**: a file of commands
that the shell runs from top to bottom. It empties the folder of old
recordings. Its third line, `rm -rf *`, deletes everything in the folder
we are in, without asking.

```bash
#!/bin/bash
cd /data/old
rm -rf *
echo "Old recordings deleted."
```

One evening the second disk is not plugged in, so `/data/old` does not
exist. We are in `~/project`, and we run `bash clean.sh`.

1. Write what the script prints, and say what it deletes.
2. A second version has no `cd`. It sets the folder at the top, with a
   spelling mistake:

   ```bash
   RECORDNGS=/data/old
   rm -rf "$RECORDINGS"/*
   ```

   Write out the command that the shell runs.
3. Add one line to the script that stops both.

## Solution

### Run the script a line at a time

The `cd` fails and prints an error. A script does not stop at a line that
fails. It goes on to the next line, and we are still in `~/project`.

```
clean.sh: line 2: cd: /data/old: No such file or directory
Old recordings deleted.
```

`rm -rf *` deleted everything in `~/project`, and the last line reports
success.

### Put the variable's value in

`RECORDINGS` was never set, because the line above it set `RECORDNGS`. A
variable that was never set has an empty value and gives no error. With
the empty value put in, the command is

```
rm -rf /*
```

which deletes every folder on the computer that we are allowed to delete.

This has happened to a released program. In January 2015 the script that
starts Steam on Linux ran a line of this form with an empty variable, and
deleted the files of people who had moved one folder
([the report](https://github.com/ValveSoftware/steam-for-linux/issues/3671)).

### Stop at the first failure

```bash
#!/bin/bash
set -eu
```

`-e` stops the script at the first command that fails, and `-u` makes a
variable that was never set an error. With this line the first script
stops at the `cd`, and the second at the variable.

```
clean.sh: line 3: cd: /data/old: No such file or directory
```

```
clean.sh: line 4: RECORDINGS: unbound variable
```

### Compare with typing the commands

Going on after an error is right for a person at a terminal, who reads
each error before typing the next command. Nobody reads a script's
errors while it runs, so a script has to be told to stop.

### Run it

Only inside a container that can be thrown away:

```
docker run --rm -it ubuntu:24.04 bash
mkdir -p /demo/project && cd /demo/project && touch robot.py notes.txt
echo 'cd /data/old' > /demo/clean.sh
echo 'rm -rf *' >> /demo/clean.sh
bash /demo/clean.sh
ls                    # nothing is left
```
