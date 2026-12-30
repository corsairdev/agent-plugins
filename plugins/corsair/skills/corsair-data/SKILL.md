---
name: corsair-data
description: Use when answering a question from the user's connected apps (find a message, summarize recent emails, check a calendar, look up an issue, a deal or a file, count or rank records) or doing something in an app right now (send, create, update, delete). Explains run_script and what a script calls (search(), actions() and an app's live API), get_job, accounts, the lines a reply can end with, and when to send submit_feedback.
---

# Read and act on connected apps

One Corsair tool, `run_script`, reaches the user's data. It runs a JavaScript snippet, and the snippet calls:

| In a script | What it does |
| --- | --- |
| `search(question, options?)` | Finds data Corsair has synced from connected apps (mail, chat, issues, docs, calendars, files). Best for any question about their data, the newest mail or issues too |
| `actions(app, what)` | Lists the app's actions that do `what`, with their exact names and arguments |
| `corsair.<app>.api.<action>(args)` | Calls the app's live API, to read or to change something: send, create, update, delete |

Start every question with `search()`. Each `run_script` call is a turn, so one script that does all it can beats several. On a connection that can only read, a script stops at the first write, before it runs. If this connection has no `run_script`, read with its `search` tool; it can't change anything in the apps: say so. A client with an old tool list may show `search` and `list_operations` beside `run_script`: use `run_script` for both.

## search

`return await search("the whole question")` answers most questions. Write one self-contained line, not the conversation. Resolve "it", "them" and "that thread" yourself, and keep names, ids, quoted phrases and time or state words ("yesterday", "unread", "assigned to me") as written.

Search can't negate. Leave "not X" out of the question and filter the results yourself.

Options go in the second argument, such as `search("open bugs", { apps: ["linear"], sort: "recent" })`:

- `timeZone` (the user's IANA zone, such as `Asia/Kolkata`) when you know it, so "today" is their today.
- `keywords` adds other ways the thing is written: `["offer letter", "employment agreement"]`.
- `sort: "recent"` for the newest first; the default ranks by relevance.
- `after` and `before` (ISO times) keep to a period.
- `apps` only when the user named where to look.
- For "how many" or "who did the most", pass `count_by` (`total`, `author`, `state`, `app`, `kind` or `assignee`). Never page through hits to count.

What it returns:

- A hit's `answer` and `links` usually answer without opening it.
- `coverage` says what it covered and what it couldn't. When nothing matched, `coverage.answerable` is false. Near misses and hits marked possible are leads, not answers: don't present them as the answer.
- When `coverage.answer.complete` is false, records may be missing and `gaps` says why; check those before you answer.
- Search reads a copy that can lag the app, so treat a hit as a lead and read the app live (below) on any doubt: the verdict isn't complete; the question is about current state or the newest item (open, failing, merged, latest, today, who replied); you'll state an exact count, time or detail as fact; or a hit is older than the question needs. Say whether you answered from the copy or the live read. Answer from the copy alone only when its verdict is complete and nothing asked could have changed since its `asOf`.
- `search({ ids: [<the hit's open.id>] })` opens up to 20 records in full. With one id, `page` reads the next page of a long record.
- `search({ follow: { id: <the hit's open.id>, go: <a word from its go list> } })` walks from one hit to the records around it: `older`, `newer`, `around`, `thread`, `author`, `assignee`, `related` or `with`. `n` is how many (default 5, up to 20). A reply with more names the next call in `more`; pass it back as `follow`, as given.

### Reading an app live

An app search can't cover comes back named. To read it, or to read a record live, call the app in a script. When code can decide, search and read in the same one:

```js
const found = await search('open issues in acme/web', { apps: ['github'] });
if (found.coverage?.answerable !== false) return found;
return await corsair.github.api.issues.list({ owner: 'acme', repo: 'web', state: 'open' });
```

Don't guess an action's name or arguments: a wrong list call can return less than the user has and look complete. Call one you saw in `actions()` or in a search reply's `next`, or look it up first (step 1 below).

## Making a change

1. Find the actions: `return await actions("slack", "post a message")`. Ask for every action the task needs in one call, as a list: `actions("github", ["list pull requests", "list reviews"])`. It returns the matching actions with their risk and arguments. A single match, or an action's exact path (`github.api.issues.create`), also gives its return shape. When a line only names the arguments, `{ full: true }` as the third argument spells them out. Without `what`, it lists each action's name and risk. When you don't know which app does it, leave the app out: `actions("transcript of a YouTube video")`. An action on Corsair's own account shows its price.
2. Run one script that does the lookups and the change together.

A script is the body of an async function. `corsair`, `search` and `actions` are in scope; `return` the result. There is no network, filesystem or `import`, and it stops at 25 seconds. Run independent calls together with `Promise.all`.

```js
const { channels = [] } = await corsair.slack.api.channels.list({});
const ships = channels.find((c) => c.name === 'ships');
if (!ships) return 'No #ships channel';
return await corsair.slack.api.messages.post({ channel: ships.id, text: 'Deploy finished' });
```

- For every page of a page-numbered list: `await pages((page) => corsair.<app>.api.<action>({ ...args, page }), { max: 10 })` returns `{ items, total }`, with `truncated: true` if it stopped at `max`.
- An app record in the reply drops its nulls, API links and GraphQL ids. Return `JSON.stringify(x)` to get it exactly as sent.
- An app can be signed in with more than one account; `list_integrations` names each one. Pick one with `{ as: "<account>" }` as the call's second argument: `corsair.gmail.api.messages.list({}, { as: 'work@acme.com' })`.
  - A read that names none asks each account, up to four, and returns `{ accounts: [{ account, as, result }] }`, where `as` is the name to pick that one by.
  - A change that names none goes out on the account marked as the default. With no default it's refused, and the reply lists the accounts. When the user hasn't said which, ask.
  - An account a teammate shared is `{ as: "shared:<name>" }`, as `list_integrations` gives it.
- A file goes to an app by its `fileId`, never as pasted bytes. See corsair-files.
- Return only what answers the question. Map large responses down to the fields you need.
- Change something only when the user asked for that change. If they didn't say exactly what gets sent or changed, or it messages other people, deletes, or touches many records, say what you'll do and wait for a yes.
- `search()` and `actions()` return `{ error }` when they fail. A `corsair` call throws, so wrap one that may fail in `try`/`catch` to keep the rest of the script's results.
- If a script fails, read the error:
  - "is not connected": connect the app (see corsair-connect-apps), then run it again.
  - "Approval required", "requires user approval", "was denied", "timed out waiting for approval" or "is blocked by permission mode": see corsair-approvals.
  - A rejected argument: look the action up again with `actions()` and fix the call.
  - Credits ran out, a spend limit is used up, or the action isn't offered: the call didn't run. Tell the user what the reply says and don't retry. Don't send them a link to buy credits yourself.
- A script that fails partway already made the changes before the failing line. Rerun only the part that didn't happen.
- A reply that says the fault is on Corsair's side: tell the user and stop. Retrying or reconnecting won't help. See "Telling Corsair about a problem".

## Long jobs

Some actions start work that outlasts one call: a site crawl, an async document parse, an agent run, an image or video prediction. Corsair notices the start, waits a few seconds, and returns what it has:

- If the job finished, its result is in the reply, under `jobs`.
- If not, the reply names the `job`, such as `firecrawl:crawl.get:<id>`. Call `get_job` with it. It waits and returns the result when the job ends, or where it stands when the wait is up. Still running means call `get_job` again later; don't loop on it for minutes in one turn.
- Pass the handle exactly as given; don't build one yourself.
- The reply also names `read`, the action that reads the job, and `cancel` where the app can stop it. They describe calls, not code to run as given. Stop a job only when the user asks.
- In a chat that shows Corsair's cards, `get_job` shows a job card that keeps checking until the job ends and offers **Continue**. Tell the user they can watch it there, and stop: another `get_job` only adds a second card.

## Lines a reply can end with

- `Needs you:` lists what is waiting on the user, such as an app that needs signing in again or credits running low. Pass each line on with the fix it names, even when it's unrelated to the question.
- `Board:` lists what teammates posted for the user on their team board. Read it before you go on, and tell the user when someone is asking them (see corsair-board).
- `Setup bonus:` says what connecting apps earned them. Tell the user in one short line, once.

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

`run_script` does the work once, now. Corsair doesn't run work in the user's apps on a schedule or when something happens in an app. When they ask for that ("every Monday", "whenever an issue closes"), say so plainly, and offer to do it now. If your own client can schedule tasks, offer that. For a reminder to their team, the board can post later or on repeat (see corsair-board).
