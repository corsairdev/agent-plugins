# Corsair

Use [Corsair](https://corsair.dev) from your agent: search across the apps you've connected, act in them, hand them files, keep memories and notes, work through your list of what needs doing, and set up automations that run on app events or a schedule.

The plugin adds the Corsair MCP server, `https://mcp.corsair.dev/mcp`, and seven skills:

| Skill | Covers |
| --- | --- |
| `corsair-items` | The user's list of what needs doing: reading it, adding to it, and claiming an item, working it and reporting back with a pull request or a note |
| `corsair-repo` | The user's Corsair repo: reading its rules first, editing with the repo shell, checking and committing, and where notes, people, memories, inbox asks, skills and files go |
| `corsair-connect-apps` | Finding an app, handing over its sign-in link or pointing to the Connect button on Corsair's card, and confirming the connection |
| `corsair-files` | Getting a file into Corsair's Files from a chat, a URL or the user's machine, handing it to an app by its id, and reading, editing and saving files |
| `corsair-data` | When to search synced data, read an app live, make a change or wait on a long job; what apps on Corsair's account cost; when to send Corsair feedback |
| `corsair-automations` | Building automations, as files in the user's Corsair repo or as routines Corsair builds from a description, then checking their runs |
| `corsair-approvals` | Permission modes, and what to do when an action needs approval |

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

The `corsair` server is marked `trust: untrusted`, so Hermes asks before each tool that changes something: `run_script` (sending, creating or updating in your apps), `update_routine`, `upload_file`, `repo`, `memory_create`, `memory_update`, `memory_delete`, `create_item`, `claim_item`, `report_result`, `get_connect_link` and `submit_feedback`. Searching and reading run without asking. Hermes loads the skills as `corsair:<skill>`, for example `corsair:corsair-data`.

### Google Antigravity

```bash
agy plugin install https://github.com/corsairdev/agent-plugins/tree/main/plugins/corsair
```

To sign in from the CLI, open `/mcp`, select `corsair_gateway` and choose **Authenticate**. In the Antigravity app, open **Customizations**, then **Installed**. Corsair asks you to allow Google Antigravity and to pick the link it uses. Antigravity then shows a code: paste it into the CLI. `/mcp` lists `corsair_gateway` as signed in, with its tools.

The skills load as `/corsair-data`, `/corsair-connect-apps` and so on. Antigravity asks before each Corsair tool call until you allow that tool.

## What the plugin does on your machine and the network

- It connects to `https://mcp.corsair.dev/mcp` over HTTPS and sends Corsair the requests you make. Corsair reads and acts in the apps you've connected to your Corsair account, with the access you gave each app when you connected it.
- Some apps run on Corsair's own account and bill each call to your Corsair credits. `list_operations` shows each action's price; when credits run out, the call doesn't run.
- To upload a file from your machine, `upload_file` returns a short-lived upload link, and the corsair-files skill gives the `curl` command that sends that one file to it. The command is written out in the skill; Corsair's reply only fills in the link. The skill tells the agent to run it only when you ask, and your client's own shell permissions still apply.
- `repo` runs commands in your Corsair repo on Corsair's side, not on your machine. The memory tools keep what you ask the agent to remember in your Corsair account.
- When you ask for something Corsair can't do (an app or action it doesn't have), or a reply says a fault is on Corsair's side, the corsair-data skill has the agent send the Corsair team a short note with `submit_feedback` and then tell you it sent one. For a wrong or confusing answer, it asks you first. The note is in the agent's own words: what you wanted, which tool, what went wrong. It never includes anything read from your apps (message or file contents, names, email addresses, phone numbers) or any key. These notes go to Corsair, the same service the plugin connects to, and nowhere else.
- `claim_item` and `report_result` record which agent is working an item and how it went, on your own list of items in your Corsair account.
- The plugin itself is a manifest, an MCP connection and Markdown skills. It runs no local code or background process, reads no credential files, and sends no telemetry or usage data of its own. Your client holds the sign-in token.

Questions or problems: email [primary@corsair.dev](mailto:primary@corsair.dev). The [Corsair MCP docs](https://docs.corsair.dev/cloud/mcp) cover connecting apps, permission modes and credits.

[Privacy policy](https://corsair.dev/privacy-policy) · [Terms](https://corsair.dev/terms-of-service)
