# Robotics Software Engineering

An introduction to the software tools and engineering decisions behind
robots that work outside a lab: self-driving cars, drones, spacecraft. It
is a course from [Canon Learning](https://github.com/canonlearning/canon).

The two lessons of week 1 are written: What is a robot, and The basics.
The plan for the rest of the course is `docs/PLAN.md`.

## Layout

- `course.yaml` lists the lessons, and for each one a one-sentence summary
  for the home page, its practice problems, and its lecture decks.
- `syllabus.md` is the syllabus. It builds to a page and to a PDF for a
  registrar.
- `lessons/` has one Markdown file per class session. The first line is
  the title.
- `problems/` has one Markdown file per practice problem.
- `lectures/` has one Markdown file per session: its slide deck.
- `visuals/` has one TypeScript file per interactive visual.
- `code/` has the course container and the robot that runs in it.
- `docs/PLAN.md` is the plan: the schedule, each session, the grading, and
  the picks.

## Preview

With Node 24 or newer, in this folder:

- `npm install` downloads the engine.
- `npm run dev` serves the course at `http://localhost:4000` and reloads the
  page when a file is saved.
- `npm run build` writes the site to `dist/`.

## The robot

Everything runs in one container, so a laptop needs only Docker. See
`code/README.md`.
