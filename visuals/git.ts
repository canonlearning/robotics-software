// A git situation, shown one command at a time: the history as boxes and
// names above, and the terminal below. Each step adds the commands that
// were typed and what git printed, and redraws the history as it now is.
//
//   ::visual{name="git" case="branch"}        a change made on a branch, and
//                                             a merge that stops on a conflict
//   ::visual{name="git" case="server"}        a push that the server refuses
//   ::visual{name="git" case="wrong-branch"}  a commit made on main by mistake
//   ::visual{name="git" case="clean-merge"}   a merge with no conflict that
//                                             leaves the program wrong
//
// What git prints here was copied from git 2.55, with the names of the
// file, the setting, and the branch changed afterward. The numbers of the
// commits are from those runs.

import { Visual, type Figure } from "canon";
import { commitsDrawing, ONE_ROW_HEIGHT, TWO_ROW_HEIGHT, type Commit, type Name } from "./parts/commits.ts";
import { BLUE, BRASS, DARK } from "./parts/diagram.ts";
import { chosenCase, showSteps } from "./parts/steps.ts";
import { command, type Line } from "./parts/terminal.ts";

// One step of a situation: the lines it adds to the terminal, the history
// after it, and what happened, in a sentence or two.
type Step = { lines: Line[]; commits: Commit[]; names: Name[]; caption: string };

const OURS = `<span style="color:${BLUE}">blue</span>`;
const THEIRS = `<span style="color:${BRASS}">brass</span>`;

const BRANCH: Step[] = [
  {
    lines: [command("git status"), { text: "On branch main" }, { text: "nothing to commit, working tree clean" }],
    commits: [{ id: "2a54b30", column: 0, row: 0, color: DARK }],
    names: [{ name: "main", at: "2a54b30", current: true }],
    caption:
      "The history is one commit so far. <code>main</code> is a name that points at it, and the filled name is the branch we are on.",
  },
  {
    lines: [command("git switch -c faster"), { text: "Switched to a new branch 'faster'" }],
    commits: [{ id: "2a54b30", column: 0, row: 0, color: DARK }],
    names: [
      { name: "main", at: "2a54b30" },
      { name: "faster", at: "2a54b30", current: true },
    ],
    caption: "A new branch is a second name on the same commit. Nothing is copied.",
  },
  {
    lines: [
      command("nvim start_robot.py"),
      command("git diff"),
      { text: "-MAX_SPEED = 0.5", kind: "removed" },
      { text: "+MAX_SPEED = 1.0", kind: "added" },
    ],
    commits: [
      { id: "2a54b30", column: 0, row: 0, color: DARK },
      { id: "not saved", column: 1, row: 1, color: BLUE, before: ["2a54b30"], dashed: true },
    ],
    names: [
      { name: "main", at: "2a54b30" },
      { name: "faster", at: "2a54b30", current: true },
    ],
    caption:
      "We change one line of <code>start_robot.py</code>. The change is in the file and not in the history, so the box is dashed.",
  },
  {
    lines: [
      command('git commit -am "Raise the top speed"'),
      { text: "[faster 3fa6b50] Raise the top speed" },
      { text: " 1 file changed, 1 insertion(+), 1 deletion(-)" },
    ],
    commits: [
      { id: "2a54b30", column: 0, row: 0, color: DARK },
      { id: "3fa6b50", column: 1, row: 1, color: BLUE, before: ["2a54b30"] },
    ],
    names: [
      { name: "main", at: "2a54b30" },
      { name: "faster", at: "3fa6b50", current: true },
    ],
    caption:
      "The commit saves the change, and <code>faster</code> moves to it because that is the branch we are on. <code>main</code> has not moved, so it works as it did before.",
  },
];

const BOTH_SIDES: Commit[] = [
  { id: "2a54b30", column: 0, row: 0, color: DARK },
  { id: "8cc0ca8", column: 1, row: 0, color: BRASS, before: ["2a54b30"] },
  { id: "3fa6b50", column: 1, row: 1, color: BLUE, before: ["2a54b30"] },
];
const HALFWAY: Commit = { id: "merging", column: 2, row: 0, color: DARK, before: ["8cc0ca8", "3fa6b50"], dashed: true };
const ON_MAIN: Name[] = [
  { name: "main", at: "8cc0ca8", current: true },
  { name: "faster", at: "3fa6b50" },
];

const MERGE: Step[] = [
  {
    lines: [command("git switch main"), { text: "Switched to branch 'main'" }],
    commits: BOTH_SIDES,
    names: ON_MAIN,
    caption: `We go back to <code>main</code>. While we made the ${OURS} commit on <code>faster</code>, a teammate added the ${THEIRS} commit to <code>main</code>. Neither commit has the other's change.`,
  },
  {
    lines: [
      command("git merge faster"),
      { text: "Auto-merging start_robot.py" },
      { text: "CONFLICT (content): Merge conflict in start_robot.py", kind: "error" },
      { text: "Automatic merge failed; fix conflicts and then commit the result." },
    ],
    commits: [...BOTH_SIDES, HALFWAY],
    names: ON_MAIN,
    caption:
      "A merge makes one commit that comes after both. When the two sides changed different lines, git finishes by itself. Here both changed the same line, so git stops halfway and asks. Nothing is lost.",
  },
  {
    lines: [
      command("cat start_robot.py"),
      { text: "WHEEL_RADIUS = 0.033" },
      { text: "<<<<<<< HEAD" },
      { text: "MAX_SPEED = 0.25", kind: "removed" },
      { text: "=======" },
      { text: "MAX_SPEED = 1.0", kind: "added" },
      { text: ">>>>>>> faster" },
    ],
    commits: [...BOTH_SIDES, HALFWAY],
    names: ON_MAIN,
    caption:
      "Git wrote both versions into the file. Above <code>=======</code> is the branch we are on, which git calls <code>HEAD</code>. Below it is the branch coming in. <code>git merge --abort</code> would put everything back.",
  },
  {
    lines: [
      command("nvim start_robot.py"),
      command("git add start_robot.py"),
      command("git status"),
      { text: "All conflicts fixed but you are still merging." },
    ],
    commits: [...BOTH_SIDES, HALFWAY],
    names: ON_MAIN,
    caption:
      "We edit the file until it reads the way it should, delete the three marker lines, and tell git the file is settled with <code>git add</code>.",
  },
  {
    lines: [command("git commit"), { text: "[main a356e96] Merge branch 'faster'" }],
    commits: [...BOTH_SIDES, { id: "a356e96", column: 2, row: 0, color: DARK, before: ["8cc0ca8", "3fa6b50"] }],
    names: [
      { name: "main", at: "a356e96", current: true },
      { name: "faster", at: "3fa6b50" },
    ],
    caption:
      "The merge commit comes after both, so <code>main</code> now has both changes. <code>faster</code> is no longer needed, and <code>git branch -d faster</code> deletes the name.",
  },
];

const BEFORE_PUSH: Commit[] = [
  { id: "353faea", column: 0, row: 0, color: DARK },
  { id: "3167ec4", column: 1, row: 0, color: BLUE, before: ["353faea"] },
];
const THEIR_COMMIT: Commit = { id: "61221a3", column: 1, row: 1, color: BRASS, before: ["353faea"] };
const PULLED: Commit = { id: "ef93d6b", column: 2, row: 0, color: DARK, before: ["3167ec4", "61221a3"] };

const SERVER: Step[] = [
  {
    lines: [
      command("git status"),
      { text: "On branch main" },
      { text: "Your branch is ahead of 'origin/main' by 1 commit." },
    ],
    commits: BEFORE_PUSH,
    names: [
      { name: "origin/main", at: "353faea", server: true },
      { name: "main", at: "3167ec4", current: true },
    ],
    caption:
      "<code>origin/main</code> is where the server's <code>main</code> was the last time we asked. It is a note on our computer, and git does not update it by itself.",
  },
  {
    lines: [
      command("git push"),
      { text: " ! [rejected]        main -> main (fetch first)", kind: "error" },
      { text: "error: failed to push some refs", kind: "error" },
    ],
    commits: [...BEFORE_PUSH, { ...THEIR_COMMIT, id: "on the server", dashed: true }],
    names: [
      { name: "origin/main", at: "353faea", server: true },
      { name: "main", at: "3167ec4", current: true },
    ],
    caption: `The server refuses, because a teammate pushed the ${THEIRS} commit first and our <code>main</code> does not come after it. The box is dashed because our computer does not have that commit yet.`,
  },
  {
    lines: [
      command("git pull"),
      { text: "   353faea..61221a3  main       -> origin/main" },
      { text: "fatal: Need to specify how to reconcile divergent branches.", kind: "error" },
    ],
    commits: [...BEFORE_PUSH, THEIR_COMMIT],
    names: [
      { name: "origin/main", at: "61221a3", server: true },
      { name: "main", at: "3167ec4", current: true },
    ],
    caption:
      "A pull is two steps. The first, a fetch, worked: we have the commit, and <code>origin/main</code> moved to it. The second is a merge, and a new installation of git will not choose how to do it.",
  },
  {
    lines: [
      command("git config --global pull.rebase false"),
      command("git pull"),
      { text: "Merge made by the 'ort' strategy." },
    ],
    commits: [...BEFORE_PUSH, THEIR_COMMIT, PULLED],
    names: [
      { name: "origin/main", at: "61221a3", server: true },
      { name: "main", at: "ef93d6b", current: true },
    ],
    caption:
      "We tell git, once for every project on this computer, that a pull merges. The two commits changed different files, so the merge finishes by itself.",
  },
  {
    lines: [command("git push"), { text: "   61221a3..ef93d6b  main -> main" }],
    commits: [...BEFORE_PUSH, THEIR_COMMIT, PULLED],
    names: [
      { name: "main", at: "ef93d6b", current: true },
      { name: "origin/main", at: "ef93d6b", server: true },
    ],
    caption: "Our <code>main</code> now comes after everything on the server, so the push goes through.",
  },
];

const MISTAKE: Commit[] = [
  { id: "ef93d6b", column: 0, row: 0, color: DARK },
  { id: "911ba29", column: 1, row: 0, color: BLUE, before: ["ef93d6b"] },
];

const WRONG_BRANCH: Step[] = [
  {
    lines: [
      command('git commit -am "Try a wider wheel"'),
      { text: "[main 911ba29] Try a wider wheel" },
      command("git status"),
      { text: "On branch main" },
      { text: "Your branch is ahead of 'origin/main' by 1 commit." },
    ],
    commits: MISTAKE,
    names: [
      { name: "origin/main", at: "ef93d6b", server: true },
      { name: "main", at: "911ba29", current: true },
    ],
    caption: "We meant to try this on a branch, and committed on <code>main</code>.",
  },
  {
    lines: [command("git switch -c wheel"), { text: "Switched to a new branch 'wheel'" }],
    commits: MISTAKE,
    names: [
      { name: "origin/main", at: "ef93d6b", server: true },
      { name: "main", at: "911ba29" },
      { name: "wheel", at: "911ba29", current: true },
    ],
    caption: "A branch is only a name, so we can add the name afterward.",
  },
  {
    lines: [command("git branch -f main origin/main"), { text: "branch 'main' set up to track 'origin/main'." }],
    commits: MISTAKE,
    names: [
      { name: "origin/main", at: "ef93d6b", server: true },
      { name: "main", at: "ef93d6b" },
      { name: "wheel", at: "911ba29", current: true },
    ],
    caption:
      "Then we move the name <code>main</code> back to where the server has it. The commit was not changed. Only the names moved.",
  },
];

const CLEAN: Commit[] = [
  { id: "02fb950", column: 0, row: 0, color: DARK },
  { id: "8fde24c", column: 1, row: 0, color: BRASS, before: ["02fb950"] },
  { id: "6fb4e11", column: 1, row: 1, color: BLUE, before: ["02fb950"] },
];

// For the practice problem "The clean merge that broke the robot".
const CLEAN_MERGE: Step[] = [
  {
    lines: [command("git merge patrol"), { text: "Auto-merging robot.py" }, { text: "Merge made by the 'ort' strategy." }],
    commits: [...CLEAN, { id: "d5ad1ec", column: 2, row: 0, color: DARK, before: ["8fde24c", "6fb4e11"] }],
    names: [
      { name: "main", at: "d5ad1ec", current: true },
      { name: "patrol", at: "6fb4e11" },
    ],
    caption: `The teammate's ${THEIRS} commit changed lines 1 and 5, and our ${OURS} commit added lines at the end. Git joins them and reports no conflict.`,
  },
  {
    lines: [command("python3 robot.py"), { text: "wheels: 0.5 m/s" }, { text: "wheels: 30 m/s", kind: "error" }],
    commits: [...CLEAN, { id: "d5ad1ec", column: 2, row: 0, color: DARK, before: ["8fde24c", "6fb4e11"] }],
    names: [
      { name: "main", at: "d5ad1ec", current: true },
      { name: "patrol", at: "6fb4e11" },
    ],
    caption: "The merged program runs, and tells the wheels to patrol at 30 meters a second.",
  },
];

const CASES: Record<string, Step[]> = {
  branch: [...BRANCH, ...MERGE],
  server: SERVER,
  "wrong-branch": WRONG_BRANCH,
  "clean-merge": CLEAN_MERGE,
};

export default class Git extends Visual {
  protected build(figure: Figure): void {
    const steps = chosenCase(this, CASES).map((step) => ({ lines: step.lines, picture: step, caption: step.caption }));
    const hasTwoRows = steps.some((step) => step.picture.commits.some((commit) => commit.row === 1));
    showSteps(figure, steps, hasTwoRows ? TWO_ROW_HEIGHT : ONE_ROW_HEIGHT, (now, earlier) =>
      commitsDrawing(now.commits, now.names, whatMoved(earlier, now)),
    );
  }
}

// The commits that this step added, and the names it added or moved.
function whatMoved(earlier: Step | undefined, step: Step): string[] {
  if (!earlier) return [];
  const commits = step.commits.filter((commit) => !earlier.commits.some((other) => other.id === commit.id));
  const names = step.names.filter((name) => !earlier.names.some((other) => other.name === name.name && other.at === name.at));
  return [...commits.map((commit) => commit.id), ...names.map((name) => name.name)];
}
