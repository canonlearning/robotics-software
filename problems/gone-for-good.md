---
title: What is gone for good
answer: Four of the six are gone. The two that were committed, and are still on this disk, come back
---

Six accidents, each in a project kept in git.

1. We edit `start_robot.py` for an hour without committing, then run
   `git restore start_robot.py`, which puts the file back as it was in
   the last commit.
2. We commit the hour's work, then run `git reset --hard HEAD~1`, which
   moves the branch back one commit and makes the files match it.
3. We commit on a branch `faster`, never merge it, and run
   `git branch -D faster`, which deletes the branch.
4. We write a new file `notes.txt`, never run `git add`, and run
   `git clean -fd`, which deletes every file that git does not track.
5. We commit every day for a week without pushing, then delete the
   project's folder.
6. We run an experiment in a container, which writes `results.csv` in the
   container's home folder, then run `docker rm` on the container.

For each accident:

1. Say whether the work can be got back.
2. Say where the work was kept when the accident happened.
3. For the ones that come back, give the commands.

## Solution

### Name the places work can be

Work is in one of three places, and each is harder to lose than the one
before.

| Place | What removes it |
|---|---|
| Only in a file | Any command that overwrites or deletes the file |
| In a commit on this computer | Deleting the project's folder, which holds the history in `.git` |
| In a commit on the server | Almost nothing we do on our computer |

### Sort the six

| Accident | The work was | Comes back |
|---|---|---|
| 1. `git restore` | Only in a file | No |
| 2. `git reset --hard` | In a commit on this computer | Yes |
| 3. `git branch -D` | In a commit on this computer | Yes |
| 4. `git clean -fd` | Only in a file, and git never knew of it | No |
| 5. The folder deleted | In commits on this computer, and the folder held them | No |
| 6. `docker rm` | Only in a file, inside the container | No |

### Bring back the two commits

Deleting a branch, or moving it back, removes a name. The commits stay,
and git keeps a list of every commit we have been on, for at least 30
days. `git reflog` prints it.

```
$ git reflog
007c14f HEAD@{0}: reset: moving to HEAD~1
2843e95 HEAD@{1}: commit: two
007c14f HEAD@{2}: commit (initial): one
```

Each line is a commit's number and what we did to get there. For accident
2, `git reset --hard 2843e95` puts the branch back on the lost commit.
For accident 3, the list shows the commit that `faster` pointed at, and
`git switch -c faster 1bdda8b` gives it a name again.

### Say the rule

A commit is hard to lose and a file is easy to lose. So we commit before
any command that has `--hard`, `-D`, `-f`, or `rm` in it, we push at the
end of each day, and in a container we write to the shared folder.

### Run it

```
mkdir lost-demo && cd lost-demo && git init -b main
echo one > f && git add f && git commit -m one
echo two >> f && git commit -am two
git reset --hard HEAD~1      # accident 2: f has one line
git reflog
git reset --hard HEAD@{1}    # f has two lines again
```
