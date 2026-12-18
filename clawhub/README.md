# Corsair for OpenClaw

Use [Corsair](https://corsair.dev) from OpenClaw: search across the apps you've connected (Gmail, Slack, Linear, GitHub, Notion and 1,000+ more), act in them, and connect new ones. It can also give your apps files and share a board with your team. On a link with a Corsair repo, it keeps memories, notes and to-dos in the repo, and sets up automations that run on app events or a schedule.

The plugin adds Corsair's hosted MCP server, `https://mcp.corsair.dev/mcp`, and eight skills:

| Skill | Covers |
| --- | --- |
| `corsair-items` | To-dos and asks in the user's Corsair inbox: finding them, adding one with `corsair inbox`, and working a to-do or issue through to done |
| `corsair-repo` | The user's Corsair repo: reading its rules first, editing with the repo shell, checking and committing, saving memories, and where notes, people, inbox asks, skills and files go |
| `corsair-connect-apps` | Finding an app, handing over its sign-in link, and confirming the connection |
| `corsair-files` | Giving Corsair a file from a chat, a URL or the user's machine, handing it to an app by its `fileId`, reading what a file says, and files apps return |
| `corsair-data` | Searching connected apps and the repo, reading an app live, making a change, waiting on a long job; when to send Corsair feedback |
| `corsair-board` | The team board: seeing what teammates and their assistants are doing, posting what was done, and taking tasks |
| `corsair-automations` | Building automations as files in the user's Corsair repo, running them once and checking their runs |
| `corsair-approvals` | Permission modes, and what to do when an action needs approval |

`corsair-items`, `corsair-repo` and `corsair-automations` need a Corsair repo on the link, which most accounts don't have yet. Without one, those skills have the agent tell the person plainly that it isn't available.

## Install

```bash
openclaw plugins install clawhub:@corsairdev/corsair
openclaw plugins enable corsair
```

OpenClaw installs it turned off; `enable` turns it on. Then sign in: in the Control UI, open **Settings > Plugins > corsair** and select **Sign in** next to the `corsair` account. A browser tab opens on Corsair; pick the link (the set of apps) to connect and approve. The page shows **Connected** when it's done. Start a new session so the tools load.

The eight skills load right away. Corsair's tools reach the agent as `corsair` MCP tools once you've signed in.

The same plugin installs in Claude Code, Codex, Cursor, Gemini CLI and Hermes Agent: see [corsairdev/agent-plugins](https://github.com/corsairdev/agent-plugins).

## What the plugin does on your machine and the network

- It connects to `https://mcp.corsair.dev/mcp` over HTTPS and sends Corsair the requests you make. Corsair reads and acts in the apps you've connected to your Corsair account, with the access you gave each app when you connected it.
- Some apps run on Corsair's own account and bill each call to your Corsair credits. `list_operations` shows each action's price; when credits run out, the call doesn't run.
- To upload a file from your machine, `upload_file` returns a short-lived upload link, and the agent sends that one file to it with `curl`. Corsair deletes the file within a day, or keeps it in your Corsair repo on a link that has one. The corsair-files skill has the agent write that command itself, taking only the link from Corsair's reply, and never read or paste the file; OpenClaw's own exec approvals still apply.
- When an app returns a file, Corsair holds a copy for an hour after its last use, a day at most, so the agent can read it again or pass it on. A workspace's owner can choose that Corsair keeps no copy.
- If you're on a team in Corsair, the corsair-board skill has the agent post a line on your team's board after it changes something a teammate may care about. Only your team sees the board.
- On a link with a Corsair repo, `repo` runs commands in that repo on Corsair's side, not on your machine. The `memory` tool keeps what you ask the agent to remember in that repo.
- When you ask for something Corsair can't do (an app or action it doesn't have), or a reply says a fault is on Corsair's side, the corsair-data skill has the agent send the Corsair team a short note with `submit_feedback` and then tell you it sent one. For a wrong or confusing answer, it asks you first. The note is in the agent's own words: what you wanted, which tool, what went wrong. It never includes anything read from your apps (message or file contents, names, email addresses, phone numbers) or any key. These notes go to Corsair, the same service the plugin connects to, and nowhere else.
- The plugin itself is a manifest, an MCP connection and Markdown skills. It runs no local code or background process, reads no credential files, and sends no telemetry or usage data of its own. OpenClaw holds the sign-in token.

Questions or problems: email [primary@corsair.dev](mailto:primary@corsair.dev). The [Corsair MCP docs](https://docs.corsair.dev/cloud/mcp) cover connecting apps, permission modes and credits.

[Privacy policy](https://corsair.dev/privacy-policy) · [Terms](https://corsair.dev/terms-of-service)
