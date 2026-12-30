# Corsair

Use [Corsair](https://corsair.dev) from your agent: search across the apps you've connected, act in them, and connect new ones. It can also give your apps files and share a board with your team.

The plugin adds the Corsair MCP server, `https://mcp.corsair.dev/mcp`, and five skills:

| Skill | Covers |
| --- | --- |
| `corsair-connect-apps` | Finding an app, handing over its sign-in link or pointing to the Connect button on Corsair's card, confirming the connection, and sharing an app or inviting a teammate |
| `corsair-files` | Giving Corsair a file from a chat, a URL or the user's machine, handing it to an app by its `fileId`, reading what a file says, and files apps return |
| `corsair-data` | Writing a script that searches connected apps, reads one live or makes a change; waiting on a long job; when to send Corsair feedback |
| `corsair-board` | The team board: seeing what teammates and their assistants are doing, posting what was done, and taking tasks |
| `corsair-approvals` | Permission modes, and what to do when an action needs approval |

## Install

The steps for each app are in the [repo README](https://github.com/corsairdev/agent-plugins#install). The first time your app connects, it asks you to sign in to Corsair and approve the connection.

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

The `corsair` server is marked `trust: untrusted`, so Hermes asks before each tool that can change something: `run_script`, `upload_file`, `get_connect_link`, `share_app`, `invite_teammate` and `submit_feedback`. `run_script` also does the searching and reading, so Hermes asks for those too, unless the link you signed in with can only read. `list_integrations` and `get_job` run without asking. Hermes loads the skills as `corsair:<skill>`, for example `corsair:corsair-data`.

## What the plugin does on your machine and the network

- It connects to `https://mcp.corsair.dev/mcp` over HTTPS and sends Corsair the requests you make. Corsair reads and acts in the apps you've connected to your Corsair account, with the access you gave each app when you connected it.
- To upload a file from your machine, `upload_file` returns a short-lived upload link, and the agent sends that one file to it with `curl`. Corsair deletes the file within a day. The corsair-files skill has the agent write that command itself, taking only the link from Corsair's reply, and never read or paste the file; your client's own shell permissions still apply.
- Sharing an app with a teammate or inviting one gives you a link to approve. Nothing is shared until you approve it on Corsair's site.
- When an app returns a file, Corsair holds a copy for an hour after its last use, a day at most, so the agent can read it again or pass it on. A workspace's owner can choose that Corsair keeps no copy.
- If you're on a team in Corsair, the corsair-board skill has the agent post a line on your team's board after it changes something a teammate may care about. Only your team sees the board.
- When you ask for something Corsair can't do (an app or action it doesn't have), or a reply says a fault is on Corsair's side, the corsair-data skill has the agent send the Corsair team a short note with `submit_feedback` and then tell you it sent one. For a wrong or confusing answer, it asks you first. The note is in the agent's own words: what you wanted, which tool, what went wrong. It never includes anything read from your apps (message or file contents, names, email addresses, phone numbers) or any key. These notes go to Corsair, the same service the plugin connects to, and nowhere else.
- The plugin itself is a manifest, an MCP connection and Markdown skills. It runs no local code or background process, reads no credential files, and sends no telemetry or usage data of its own. Your client holds the sign-in token.

Questions or problems: email [primary@corsair.dev](mailto:primary@corsair.dev). The [Corsair MCP docs](https://docs.corsair.dev/cloud/mcp) cover connecting apps, permission modes and credits.

[Privacy policy](https://corsair.dev/privacy-policy) · [Terms](https://corsair.dev/terms-of-service)
