# Corsair

Use [Corsair](https://corsair.dev) from your agent: search across the apps you've connected, act in them, and connect new ones. On a link with a Corsair repo, it can also hand apps files, keep memories, notes and to-dos in the repo, and set up automations that run on app events or a schedule.

The plugin adds the Corsair MCP server, `https://mcp.corsair.dev/mcp`, and seven skills:

| Skill | Covers |
| --- | --- |
| `corsair-items` | To-dos and asks in the user's Corsair inbox: finding them, adding one with `corsair inbox`, and working a to-do or issue through to done |
| `corsair-repo` | The user's Corsair repo: reading its rules first, editing with the repo shell, checking and committing, saving memories, and where notes, people, inbox asks, skills and files go |
| `corsair-connect-apps` | Finding an app, handing over its sign-in link or pointing to the Connect button on Corsair's card, and confirming the connection |
| `corsair-files` | Getting a file into the user's Corsair repo from a chat, a URL or the user's machine, handing it to an app by its path, and files apps return |
| `corsair-data` | Searching connected apps and the repo, reading an app live, making a change, waiting on a long job; when to send Corsair feedback |
| `corsair-automations` | Building automations as files in the user's Corsair repo, running them once and checking their runs |
| `corsair-approvals` | Permission modes, and what to do when an action needs approval |

`corsair-items`, `corsair-repo`, `corsair-files` and `corsair-automations` need a Corsair repo on the link, which most accounts don't have yet. Without one, those skills have the agent tell the person plainly that it isn't available.

## Install

In Claude Code:

```
/plugin marketplace add corsairdev/agent-plugins
/plugin install corsair@corsair
```

Other clients: see the [repo README](https://github.com/corsairdev/agent-plugins#install).

The first time your client connects, it asks you to sign in to Corsair and approve the connection.

### Hermes Agent

```bash
hermes plugins install corsair
hermes plugins enable corsair
```

Hermes installs plugins turned off; `enable` turns it on in the profile you chat from.

Corsair signs you in with OAuth, and Hermes runs OAuth only for servers listed in your profile's `config.yaml`. Add this entry. It takes the place of the plugin's `corsair` server, so keep `trust: untrusted` in it:

```yaml
mcp_servers:
  corsair:
    url: https://mcp.corsair.dev/mcp
    auth: oauth
    trust: untrusted
```

Then sign in once from a terminal, in the same profile:

```bash
hermes mcp login corsair
```

Hermes stores and refreshes the sign-in. Cron jobs and the messaging gateway can't open a browser, so sign in before you use Corsair from them.

The `corsair` server is marked `trust: untrusted`, so Hermes asks before each tool that changes something: `run_script` (sending, creating, updating or deleting in your apps), `repo`, `upload_file`, `memory`, `get_connect_link` and `submit_feedback`. Searching and reading (`list_integrations`, `list_operations`, `search`, `file_access`, `get_job`) run without asking. Hermes loads the skills as `corsair:<skill>`, for example `corsair:corsair-data`.

### Google Antigravity

```bash
agy plugin install https://github.com/corsairdev/agent-plugins/tree/main/plugins/corsair
```

To sign in from the CLI, open `/mcp`, select `corsair_gateway` and choose **Authenticate**. In the Antigravity app, open **Customizations**, then **Installed**. Corsair asks you to allow Google Antigravity and to pick the link it uses. Antigravity then shows a code: paste it into the CLI. `/mcp` lists `corsair_gateway` as signed in, with its tools.

The skills load as `/corsair-data`, `/corsair-connect-apps` and so on. Antigravity asks before each Corsair tool call until you allow that tool.

## What the plugin does on your machine and the network

- It connects to `https://mcp.corsair.dev/mcp` over HTTPS and sends Corsair the requests you make. Corsair reads and acts in the apps you've connected to your Corsair account, with the access you gave each app when you connected it.
- To upload a file from your machine, `upload_file` returns a short-lived upload link, and the agent sends that one file to it with `curl`. The file is kept in your Corsair repo. The corsair-files skill has the agent write that command itself, taking only the link from Corsair's reply, and never read or paste the file; your client's own shell permissions still apply.
- On a link with a Corsair repo, `repo` runs commands in that repo on Corsair's side, not on your machine. The `memory` tool keeps what you ask the agent to remember in that repo.
- When you ask for something Corsair can't do (an app or action it doesn't have), or a reply says a fault is on Corsair's side, the corsair-data skill has the agent send the Corsair team a short note with `submit_feedback` and then tell you it sent one. For a wrong or confusing answer, it asks you first. The note is in the agent's own words: what you wanted, which tool, what went wrong. It never includes anything read from your apps (message or file contents, names, email addresses, phone numbers) or any key. These notes go to Corsair, the same service the plugin connects to, and nowhere else.
- The plugin itself is a manifest, an MCP connection and Markdown skills. It runs no local code or background process, reads no credential files, and sends no telemetry or usage data of its own. Your client holds the sign-in token.

Questions or problems: email [primary@corsair.dev](mailto:primary@corsair.dev). The [Corsair MCP docs](https://docs.corsair.dev/cloud/mcp) cover connecting apps, permission modes and credits.

[Privacy policy](https://corsair.dev/privacy-policy) · [Terms](https://corsair.dev/terms-of-service)
