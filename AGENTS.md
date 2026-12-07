# Robotics Software Engineering

A course built on the Canon engine (the sibling repository `../canon`).
`docs/PLAN.md` is the plan: the schedule, each session, the grading, and
the picks. `README.md` gives the layout and how to preview the site.

Most of this file is guidance, not rules. It says what has worked in the
lessons so far and what the author has sent back. Where the material of a
session calls for something else, do that and say why. The short list
under "Fixed" is the exception.

## Fixed

- Pushing to `main` publishes the site. Commit and push only when asked.
- No `Co-Authored-By` trailer and no Claude attribution in commits or pull
  requests.
- Everything in this repository is public, deck notes included. Nothing
  about a graded quiz goes in it.
- A number in a lesson was measured or has a source. A claim that was not
  run is marked as not run, in the plan and in the deck's notes.

## Where the rules live

- `../canon/AGENTS.md`: how a lesson, a deck, and a syllabus are written
  ("Lesson writing", "Lecture decks", "Syllabus", "Writing").
- `../canon/docs/NEW-LESSON.md`: the order of work for a new lesson, with
  its two stops for the author.
- `../canon/docs/VISUALS.md`: how visuals look and behave.
- `docs/PLAN.md`, "Building it" and "What carries over from Probability
  1": the research a session needs, and what a session here keeps from the
  first course.

Read these before starting a session. They are longer than this file and
are not repeated here.

## What a session is

- It starts from a problem and builds up to the tool: the plain way, where
  it breaks, the options on the same criteria, then the course's pick and
  what it costs. A session that shows how to use a tool is wrong.
- It goes deep. A session that could be covered in a few slides is too
  thin, and the usual cause is teaching a tool's interface. The depth is
  in what a team measures and decides: latency, copies, clocks, failures,
  cost.
- Students write no code after week 1. The instructor runs the code, and a
  student's work is to predict, to choose, and to give the reason.
- Numbers come from the course's robot in the course's container. The
  measurement is made before the sentence about it is written.
- A deck uses a real robot or product, with its source in the notes, in
  place of the reading's example. Research finds the case.

## What the author likes

- A reading as long as its material needs and no longer. Depth beyond that
  goes in the practice problems.
- Code as real blocks with their real output, or a terminal stepped one
  command at a time. A figure only where it shows what a code block
  cannot.
- Figures that play by themselves and start again, as the system diagram
  of the first lesson does (`visuals/parts/loop.ts`). Back and Next
  buttons only where a reader has to follow commands one at a time.
- Practice problems that go somewhere the reading did not: a case on the
  course's robot with a result that was run and is not what a student
  would guess, then the design decision it forces. Three good ones beat
  six. Not drills on the reading's mechanics (decoding bytes, counting
  pairs, matching symptoms to a list).
- Plain labels. A heading, caption, or summary says what the thing is.

## What the author sends back

- Text that explains more than the reader needs, or reads like a textbook.
- Lines written to sound good: aphorisms, contrast punchlines, a moral at
  the end of a section, anything that reads as marketing.
- Abstract talk of "cost" and "price": "it has a cost", "at the price of",
  "what it costs". Say the thing that happens.
- Generic content that would fit any robotics course.
- Code shown as a bulleted list instead of as code.
- A new lesson that copies the shape of the last one without a reason from
  its own material.

## Where the author comes in

The author hands a session over to be built, and expects to be asked
back. An agent is reliable on whether a thing is true and whether it
renders. It is weak on whether it is interesting, and that is where the
author's judgment is worth more than another pass.

- Before reporting, read the reading, the problems, and the deck as a
  person who has never seen them. Say what is dull, long, or heavy with
  text along with what is wrong. Each of these was found on such a read
  in "Connecting the services", and each time only after the author
  asked for it.
- Ask the author where a person's experience or taste would make the
  work more compelling, and ask early. The places it has mattered:
  - Which case to tell the lesson through, and whether the author has
    seen it happen on a real robot.
  - Whether a practice problem is interesting or only correct.
  - Whether a slide or a figure holds the eye, and where a photograph
    belongs.
  - What a student will find surprising, and what they already know.
  - How much is enough: the length of a reading, the number of problems.
- Ask a few pointed questions with a pick, not a general "any feedback".
  Then carry on with what does not depend on the answer.

## Writing

- American spelling. No em dashes. No "e.g.," or "i.e.,".
- Markdown wrapped at 80 columns, with tables, code blocks, and long URLs
  exempt.
- Repository documents are impersonal and state what is true now, with no
  dates or history.

## Working

- `npm run dev` serves the course at `http://localhost:4000` and rebuilds
  on save. Check whether it is running before starting it.
- `code/` holds the course container and the robot. `code/README.md` says
  how to start it. Stop containers by name.
- Look at every page, figure, and slide in a browser before calling it
  done, and say what is rough along with what works.
- When a choice is the author's, give a few options with a pick and stop.
