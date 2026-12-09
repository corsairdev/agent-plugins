---
name: corsair-data
description: Use when answering a question from the user's connected apps or Corsair repo (find a message, summarize recent emails, check a calendar, look up an issue, a deal, a note or a file, count or rank records) or doing something in an app right now (send, create, update, delete). Explains search (and its `script` for live reads), list_operations, run_script, get_job, accounts, what apps on Corsair's account cost, the lines a reply can end with, and when to send submit_feedback.
---

# Read and act on connected apps

Two Corsair tools reach the user's data:

| | `search` | `run_script` |
| --- | --- | --- |
| Reads | Data Corsair has synced from connected apps (mail, chat, issues, docs, calendars, files) and the user's Corsair repo (notes, memories, to-dos, uploads). With `script`, an app's live API | The app's live API |
| Writes | No. A `script` stops at the first write, before it runs | Yes: send, create, update, delete |
| Best for | Any question about their data, the newest mail or issues too | Any change |

Start every question with `search`. Use `run_script` only to change something. If this connection has no `run_script`, it can't change anything in the apps: say so.

## search

Call it once with the whole question in `query`: one self-contained line, not the conversation. Resolve "it", "them" and "that thread" yourself, and keep names, ids, quoted phrases and time or state words ("yesterday", "unread", "assigned to me") as written. Pass `timeZone` (the user's IANA zone, such as `Asia/Kolkata`) when you know it, so "today" is their today.

- Search can't negate. Leave "not X" out of `query` and filter the results yourself.
- `keywords` adds other ways the thing is written: `["offer letter", "employment agreement"]`.
- `sort: "recent"` for the newest first; the default ranks by relevance.
- `apps` only when the user named where to look. `apps: ["shared"]` alone lists files other people shared with the user.
- `paths` (globs such as `["notes/**"]`) searches only the repo.
- For "how many" or "who did the most", pass `count_by` (`total`, `author`, `state`, `app`, `kind` or `assignee`). Never page through hits to count.

What the reply holds:

- A hit's `answer` and `links` usually answer without opening it.
- The reply says what it covered and what it couldn't. When nothing matched, it says so (`answerable: false`). Near misses and hits marked possible are leads, not answers: don't present them as the answer.
- When `coverage.answer.complete` is false, records may be missing and `gaps` says why; check those before you answer. Trust `coverage.answer.verdict` when it says complete. Go live only when it says partial, or the question needs something newer than its `asOf`.
- `ids` (up to 20) opens records in full. With one id, `page` reads the next page of a long record.
- `follow` walks from one hit (`{ id: <the hit's open.id>, go: <a word from its go list> }`) to the records around it: `older`, `newer`, `around`, `thread`, `author`, `assignee`, `related` or `with`. `n` is how many (default 5, up to 20). A reply with more names the next call in `more`; pass it back as given.

### Reading an app live

An app search can't cover comes back named. To read it, or to read a record live, call `search` with `script` instead of a query. The other arguments are ignored. The script is written the same way as `run_script`'s (below) and is read-only: it stops before any write.

## Making a change

1. Find the actions: `list_operations` with the app and what to do, such as `{"integrations": "slack", "search": "post a message"}`. Ask for every action the task needs in one call, as a list: `{"integrations": "github", "search": ["list pull requests", "list reviews"]}`. With `search`, it returns only the matching actions with their arguments, ready for one `run_script`. A single match, or an action's exact path (`github.api.issues.create`) as `search`, also gives its return shape. Without `search`, it lists each action's name and risk. Don't guess argument names.
2. Run one `run_script` that does the lookups and the change together.

A script is the body of an async function. `corsair` is in scope; `return` the result. There is no network, filesystem or `import`, and it stops at 25 seconds. Run independent calls together with `Promise.all`.

```js
const { channels = [] } = await corsair.slack.api.channels.list({});
const ships = channels.find((c) => c.name === 'ships');
if (!ships) return 'No #ships channel';
return await corsair.slack.api.messages.post({ channel: ships.id, text: 'Deploy finished' });
```

- For every page of a page-numbered list: `await pages((page) => corsair.<app>.api.<action>({ ...args, page }), { max: 10 })` returns `{ items, total }`, with `truncated: true` if it stopped at `max`.
- An app record in the reply drops its nulls, API links and GraphQL ids. Return `JSON.stringify(x)` to get it exactly as sent.
- An app can be signed in with more than one account; `list_integrations` names each one. Pick one with `{ as: "<account>" }` as the call's second argument: `corsair.gmail.api.messages.list({}, { as: 'work@acme.com' })`. When the user hasn't said which, ask.
- A file goes to an app by its repo path, never as bytes or base64. See corsair-files.
- Return only what answers the question. Map large responses down to the fields you need.
- Change something only when the user asked for that change. If they didn't say exactly what gets sent or changed, or it messages other people, deletes, or touches many records, say what you'll do and wait for a yes.
- If a script fails, read the error:
  - "is not connected": connect the app (see corsair-connect-apps), then run it again.
  - "Approval required", "requires user approval", "was denied", "timed out waiting for approval" or "is blocked by permission mode": see corsair-approvals.
  - A rejected argument: look the action up again with `list_operations` and fix the call.
  - Credits ran out, a spend limit is used up, or "isn't offered on Corsair's own account": see "Apps on Corsair's account" below.
- A script that fails partway already made the changes before the failing line. Rerun only the part that didn't happen.
- A reply that says the fault is on Corsair's side: tell the user and stop. Retrying or reconnecting won't help. See "Telling Corsair about a problem".

## Long jobs

Some actions start work that outlasts one call: a site crawl, an async document parse, an agent run, an image or video prediction. Corsair notices the start, waits a few seconds, and returns what it has:

- If the job finished, its result is in the reply, under `jobs`.
- If not, the reply names the `job`, such as `firecrawl:crawl.get:<id>`. Call `get_job` with it. It waits and returns the result when the job ends, or where it stands when the wait is up. Still running means call `get_job` again later; don't loop on it for minutes in one turn.
- Pass the handle exactly as given; don't build one yourself.
- The reply also names `read`, the action that reads the job, and `cancel` where the app can stop it. They describe calls, not code to run as given. Stop a job only when the user asks.
- In a chat that shows Corsair's cards, `get_job` shows a job card that keeps checking until the job ends and offers **Continue**. Tell the user they can watch it there, and stop: another `get_job` only adds a second card.

This works whether the app uses the user's own account or Corsair's.

## Apps on Corsair's account

Some apps run on Corsair's own account and bill each call to the organization's Corsair credits; nothing to sign in to (`uses_credits` in `list_integrations`). For these:

- `list_operations` gives each action's price. An action tagged "not offered on Corsair's key" won't run there.
- `list_integrations` gives the balance under `corsair`: `credits_left`, `free_credits`, `paid_credits`, when the free ones come back (`free_credits_reset_on`) and `spent_this_month`.
- A call that fails at the app is refunded.
- When credits run out or a spend limit is reached, the call doesn't run and nothing is charged. Tell the user what the reply says, and don't retry. Don't send them a link to buy credits yourself.

## Lines a reply can end with

- `Needs you:` lists what is waiting on the user, such as an app whose sign-in expired or credits running low. Pass each line on with the fix it names, even when it's unrelated to the question.
- `Setup bonus:` says what connecting apps and agents earned them. Tell the user in one short line, once.
- `You could:` is an offer. Make it once, in your own words, and act on it only if the user wants it.

When a reply gives a `chat_id`, pass it as `chat_id` on every Corsair call in this conversation. When the server asks for `turn`, pass 3 to 6 words naming what the user asked that the call serves, the same for one ask and new for the next.

## Telling Corsair about a problem

`submit_feedback` sends the Corsair team a short note about Corsair itself, with a `category`: `failed` (a tool errored), `wrong_result` (it answered, wrongly), `missing` (an app or action Corsair lacks), `confusing` or `other`.

- Send one on your own, once per issue, when the user asked for something Corsair can't do or a reply said the fault is on Corsair's side. Then tell the user in one line that you sent it.
- For a wrong or confusing answer, offer first and send only if the user agrees.
- Don't send one for the user's own mistake, an app's own refusal, or a limit working as intended (credits, approvals).
- Write `note` in your own words: what the user wanted, which tool, what happened. Never include anything read from the user's apps (message or file contents, names, email addresses, phone numbers) or any key.
- Pass the `Ref:` a failed reply ended with as `ref`, and `integration` when you know the app.
- People at Corsair read these; nobody replies in the chat. If the call fails, don't retry it.

## Doing it later instead of now

`run_script` does the work once, now. For something that should happen on an app event or a schedule, set up an automation (see corsair-automations).
