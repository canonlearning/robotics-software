# The basics

The everyday tools of software development: linux, the command line,
docker, git, c++, tmux, and neovim.

## Linux

Linux keeps everything in one tree of folders: programs, settings, logs,
and hardware. A command is a program in one of those folders, and the
shell finds it by looking through the folders listed in `PATH`. `PATH` is
an **environment variable**: a named value that a terminal holds and gives
to every program it starts.

::visual{name="linux" case="tree"}

Two more errors are common. `pip install` fails with
`externally-managed-environment` on a new Ubuntu, because the system's own
programs use those Python packages. Install into a virtual environment
(`python3 -m venv`). Files made by a command run with `sudo` belong to
root, and `sudo chown -R $USER <folder>` gives them back.

## The command line

Each command does one small job. A **pipe**, written `|`, sends what one
command prints into the next.

::visual{name="shell" case="pipes"}

A running program is a **process**. Ctrl-C ends the one that holds the
terminal. Ctrl-Z freezes it, and it is still there.

Tab finishes a name, the up arrow brings back the last command, and
Ctrl-R searches the earlier ones. A name with a space in it has to be
quoted (`cd "my folder"`). A page of text that will not go away is open
in `less`, and `q` closes it.

> **To go deeper** [The Missing Semester](https://missing.csail.mit.edu/),
> from MIT, covers these tools in more depth.
> [The Linux Command Line](https://linuxcommand.org/tlcl.php) is a free
> book. The videos
> [Linux Directories Explained in 100 Seconds](https://www.youtube.com/watch?v=42iQKuQodW4)
> and [Bash in 100 Seconds](https://www.youtube.com/watch?v=I4EWvMFj37g)
> are under three minutes each.

## Docker

**Docker** runs a second Linux computer inside ours. An **image** is a
saved copy of a system's files, with its software installed. A
**container** is a running copy of an image. A team shares one image, so
everyone has the same Ubuntu and the same ROS 2 on any laptop.

::visual{name="docker"}

Two more errors are common. "Cannot connect to the Docker daemon" means
Docker is not running, and starting Docker Desktop fixes it. Images also
fill the disk: `docker system df` shows how much they take, and `docker
system prune` deletes what no container uses.

## Git

**Git** keeps the history of a project as a chain of commits. A **commit**
is a saved copy of every file, with a pointer to the commit before it. A
**branch** is a name that points at one commit, and making a commit moves
the name of the branch we are on.

Two branches are joined by a **merge**. When they changed different lines,
git joins them by itself. When they changed the same line it stops and
asks, which is a **merge conflict**.

Our example is a project whose file `start_robot.py` holds a robot's
settings. We change one on a branch, and then merge it.

::visual{name="git" case="branch"}

A project that is also on a server (GitHub) has a second name for each
branch. `origin/main` is our computer's note of where the server's `main`
was. `git fetch` updates the note, `git pull` fetches and then merges,
and `git push` sends our commits.

::visual{name="git" case="server"}

Two more messages are common. "Your local changes would be overwritten"
means we have edits that are not in a commit. `git stash` sets them aside
and `git stash pop` brings them back. "Detached HEAD" means we asked for
a commit by its number and are on no branch. `git switch main` goes back.

> **To go deeper** [Pro Git](https://git-scm.com/book/en/v2), chapter 3,
> draws every step of branching and merging.
> [Learn Git Branching](https://learngitbranching.js.org) has the same
> material as exercises in a browser.

## C++

Robot software that has to be fast is mostly written in **C++**. It
differs from Python in three ways. It is built into a program before it
runs. A function is declared in one file and written in another. And a
function gets a copy of what it is given, unless we ask for the original.

::visual{name="cpp"}

Two more errors are common. A missing `;` is reported on the line after
it, and one mistake can print a page of errors, so fix the first error
and build again. "Segmentation fault" means the program used memory that
is not its own, usually through a pointer that points at nothing.

## tmux and Neovim

Everything above is standard. This part is my opinion: VS Code is for
noobs and people who love Microsoft bloatware. I write code in a terminal,
with **Neovim** as the editor and **tmux** splitting the screen.

It's faster. Any file or any line in a project is a few keys away, an
edit is a few keys, and my hands never go to the mouse. It's also the
easiest way I know to see how a codebase is laid out: the code, the
running program, and git sit side by side on one screen, and I can grep
the whole project as fast as I can type.

It's also the better setup for running AI agents. Each agent gets its own
pane, so I can watch several work at once, read what each one changed,
and step in from the same keyboard.

The setup in the figure is mine,
[BaseNvim](https://github.com/EthanMBoos/BaseNvim), and its README has
the install steps.

::visual{name="editor"}

BaseNvim has no autocomplete and no debugger. I leave that work to
agents, which is easy when a codebase is set up with the right harnesses.
What I want from an editor is fast reading, so I can swap between
thoughts quickly.

To start, run `nvim +Tutor` in a terminal. It's a 30-minute lesson inside
the editor. Expect to be slow for a week.
