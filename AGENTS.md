# AGENTS.md — Study Diary

A static website for logging study sessions and staying motivated by tracking a streak of
consecutive study days. This is an educational project: the code should be understandable
to someone who is learning to program.

## Stack and structure
- Plain HTML, CSS, and JavaScript: no frameworks, libraries, npm, bundlers, or build step.
- `index.html` (structure), `styles.css` (styles), `app.js` (logic and data).
- It must work by double-clicking `index.html` (`file://`): no ES modules
(`type="module"`), `fetch` calls to local files, or anything else that requires a server.


## Conventions
- Interface text must be in English.
- Keep code simple, use descriptive names, and add comments only where they are helpful.
- Keep the design clean and responsive; any new screen must look good on mobile.

## Data
- localStorage key `study-diary-sessions` contains an array of `{ date: "YYYY-MM-DD", topic, minutes }`.
- On first load, sessions under the old key `diario-de-estudio-sesiones` are copied from `{ fecha, tema, minutos }` to the new format; the old data is kept as a backup. Preserve this migration and compatibility with saved sessions.

## Dates and streaks (easy to get wrong)
- Always use the user's local date. Avoid `toISOString()` and `new Date("YYYY-MM-DD")` for calendar dates: they use UTC and can shift the day.
- A streak is consecutive days with at least one session ending today. If there is no
session today but there was one yesterday, the streak remains active and counts from yesterday.
- Multiple sessions on the same day count as one day. Future dates do not count.

## Working approach
- Do only what is requested: do not add features on your own.
- Keep changes small and focused; do not rewrite what already works.
- When finished, summarize what you changed and any decisions that need review.

## Boundaries
- ✅ Always: follow the date and streak rules and keep interface text in English.
- ✅ Always: update `MEMORY.md` after completing every task.
- ⚠️ Ask first: creating new files or changing the saved data format.
- 🚫 Never: add dependencies, frameworks, or a build step.

## Verification
- There are no tests or linting. Test by opening `index.html` in a browser.
- To test with a clean history, use a separate browser profile or origin; avoid deleting a user's saved data.

## Memory
- At the start of a task, read `MEMORY.md` to understand the project's current status and
previous decisions.
- After completing a task, update it with the current status, important decisions (and why),
and mistakes to avoid.
- Keep it brief (maximum ~50 lines): summarize or remove anything that is no longer useful.
- If something becomes a permanent rule, propose moving it to `AGENTS.md` instead of
leaving it in the memory.
- Never store sensitive data (keys, tokens, or personal information).