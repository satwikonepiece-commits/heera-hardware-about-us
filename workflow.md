# Website workflow

Build and review one feature at a time in a fresh Codex CLI session. The owner approves the spec, reviews every changed line, and gives final sign-off before the next feature starts.

## Project files

| File | Purpose |
| --- | --- |
| [`workflow.md`](workflow.md) | The process every feature follows. |
| `specs/<feature>.md` | The feature's goal, scope, expected behavior, and acceptance criteria. |
| [`tasks.md`](tasks.md) | The active feature, its tasks, test cases, results, and sign-off. |

Start the local preview with `npm run dev` after `npm ci`. The page is in `src/pages/index.astro`, its browser code is in `src/client/`, and its styles and assets are in `public/`.

## 1. Start a fresh session

Open PowerShell in the project directory:

```powershell
Set-Location -LiteralPath 'C:\Users\pvbas\Documents\Codex\2026-12-18\https-www-galabathworld-com-about-us\outputs'
Get-Command codex
codex --sandbox read-only --ask-for-approval on-request -c 'approvals_reviewer="user"'
```

If `Get-Command codex` cannot find the command, install the [Codex CLI](https://developers.openai.com/codex/cli/#getting-started) or add it to `PATH`. Sign in when Codex prompts you.

Start in the read-only sandbox and use `/status` to check the active settings. Keep approval requests routed to you. Codex permission prompts authorize an action; the line-by-line review happens in the proposed diff before you approve the action.

## 2. Approve the spec and tasks before coding

1. Name the single feature for this session. Read the relevant code and inspect the current preview.
2. Draft `specs/<feature>.md` with the goal, user flow, visual reference or direction, what is in and out of scope, expected behavior on desktop and mobile, and acceptance criteria. Record open decisions rather than guessing.
3. Draft or update `tasks.md`. Give each task and essential test case an ID. Record the expected result and leave the result as **Not run** until it is checked.
4. Get the owner's approval on the spec and tasks before proposing application changes. If the scope changes during the session, update the spec and get approval before changing code for the new scope.

## 3. Review and apply one small patch at a time

1. Tell the owner which task the patch satisfies. Show the exact diff, including each added and removed line and enough surrounding context to review it. Do not write the application files yet.
2. Wait for explicit approval of that exact patch. If any line needs a change, show a revised diff or split the patch. A revised patch needs fresh approval.
3. Apply only the approved patch. If Codex requests permission to write, approve only that operation once. If Codex cannot apply the patch from the read-only session, the owner can apply the approved patch directly and have Codex verify it. Follow the same review process for shell commands that write files.
4. Check the actual changes against what was approved. Use `git diff` if Git is available and the project is tracked; otherwise compare the changed files against the before versions or approved patch. Do not discard existing work. Tell the owner if an unexpected change appears.

## 4. Test, sign off, and start the next session

1. Run the feature's checks through its normal entry point. For this site, that normally means opening the Astro preview in the browser and checking the affected section at desktop and mobile widths. Include keyboard use, reduced motion, external links, or other behavior when relevant to the feature.
2. Record **Pass**, **Fail**, or **Not run** for each test in `tasks.md`, with brief evidence. If a fix is needed, return to the small-patch review step. Get the owner's visual and functional sign-off.
3. Record the approved result and any deferred work. Before replacing `tasks.md` for the next feature, preserve the completed tasks and test results alongside its spec.
4. Exit Codex. Start a fresh session with the command above for the next feature. Use the files as the handoff.

### First prompt in a new session

> Read `workflow.md`, `tasks.md`, and the feature spec linked in `tasks.md`. Work on that feature only. Start by inspecting the current state and identifying the first pending task or decision. Before changing any application file, show the exact diff and wait for my approval. Use the test cases in `tasks.md` and leave final sign-off to me.
