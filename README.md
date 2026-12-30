# Corsair agent plugins

Plugins that install [Corsair](https://corsair.dev) into AI clients. One tree serves Claude Code, Cursor, Codex, VS Code, GitHub Copilot, Grok Bot, Hermes Agent, OpenClaw, Google Antigravity, Gemini CLI and `npx skills`.

| Plugin | For | Contains |
| --- | --- | --- |
| [`corsair`](plugins/corsair) | People using their connected apps from an agent | The Corsair MCP server and five skills for using it |
| [`corsair-sdk`](plugins/corsair-sdk) | Developers adding the Corsair SDK to an app | The `corsair` setup skill and the Corsair docs MCP server |

## Install

```bash
# Claude Code
claude plugin marketplace add corsairdev/agent-plugins
claude plugin install corsair@corsair      # or corsair-sdk@corsair

# Codex
codex plugin marketplace add corsairdev/agent-plugins
codex plugin add corsair@corsair

# Hermes Agent (then sign in: see plugins/corsair/README.md#hermes-agent)
hermes plugins install corsair
hermes plugins enable corsair

# OpenClaw (then sign in from Settings > Plugins > corsair > Sign in)
openclaw plugins install clawhub:@corsairdev/corsair
openclaw plugins enable corsair

# Google Antigravity (then sign in: see "Google Antigravity" below)
agy plugin install https://github.com/corsairdev/agent-plugins/tree/main/plugins/corsair

# Gemini CLI (installs the Corsair MCP server)
gemini extensions install https://github.com/corsairdev/agent-plugins

# Any agent that reads Agent Skills
npx skills add corsairdev/agent-plugins
```

Cursor installs from the [Cursor Marketplace](https://cursor.com/marketplace) once the plugins are listed.

### Google Antigravity

To sign in from the CLI, open `/mcp`, select `corsair_gateway` and choose **Authenticate**. In the Antigravity app, open **Customizations**, then **Installed**. Corsair asks you to allow Google Antigravity and to pick the link it uses. Antigravity then shows a code: paste it into the CLI. `/mcp` lists `corsair_gateway` as signed in, with its tools.

The skills load as `/corsair-data`, `/corsair-connect-apps` and so on. Antigravity asks before each Corsair tool call until you allow that tool.

## Support

Email [primary@corsair.dev](mailto:primary@corsair.dev).

## Layout

```
.claude-plugin/marketplace.json     Claude Code marketplace
.cursor-plugin/marketplace.json     Cursor marketplace
.agents/plugins/marketplace.json    Codex marketplace
gemini-extension.json               Gemini CLI, which installs only from a repo root
plugins/<name>/
  plugin.json                       Agent Plugins 1.0 manifest: Cursor, Codex and ChatGPT, VS Code, Copilot, Grok Bot, Hermes
                                    (extensions.com.openai holds the Codex and ChatGPT listing copy;
                                    extensions.com.nousresearch.hermes marks the corsair server trust: untrusted)
  .claude-plugin/plugin.json        Claude Code manifest, pointing mcpServers at ./mcp.json
  mcp.json                          the plugin's MCP server, read by every client above but Antigravity
  .antigravity-plugin/plugin.json   Antigravity manifest (corsair only); Antigravity reads it instead of plugin.json
  mcp_config.json                   the same MCP server for Antigravity, named gateway (shows as corsair_gateway)
  skills/<skill>/SKILL.md           Agent Skills, read by every client above
  .claude-plugin/icon.svg           corsair's icon, an SVG at 512×512 (the Claude directory refused the PNG as an
                                    image it can't check), also named by plugin.json
  assets/icon.svg                   the same icon for Antigravity, whose Marketplace bundle leaves out folders that
                                    start with a dot
  assets/icon.png                   corsair-sdk's icon (its Claude manifest names none)
plugins/corsair/server.json         MCP Registry entry, dev.corsair/mcp
clawhub/README.md                   README for the ClawHub (OpenClaw) bundle
scripts/build-clawhub.mjs           builds that bundle into dist/clawhub/corsair from plugins/corsair
sync/corsair-skill.json             which corsairdev/corsair commit the corsair skill came from
```

Keep every path inside its plugin folder. Claude Code rejects `..` paths, and Agent Plugins clients skip symlinks that leave the plugin.

The Corsair MCP URL can't be shared through one file, so it's written in `plugins/corsair/mcp.json`, `plugins/corsair/.claude-plugin/plugin.json`, `plugins/corsair/mcp_config.json`, `plugins/corsair/server.json` and `gemini-extension.json`. `scripts/check.mjs` fails if they differ.

## The corsair skill comes from corsairdev/corsair

The SDK setup skill lives next to the SDK, in [`corsairdev/corsair/skills/corsair`](https://github.com/corsairdev/corsair/tree/main/skills/corsair). That way an SDK change and its skill change land in one PR, and `npx skills add corsairdev/corsair` keeps working. This repo carries a copy in `plugins/corsair-sdk/skills/corsair`. **Edit the skill there, never here.** A sync would overwrite the change.

`.github/workflows/sync-corsair-skill.yml` keeps the copy current:

1. Every day, and on demand from the Actions tab, it checks out `skills/corsair` from corsairdev/corsair `main`. The repo is public, so this needs no token.
2. If the files differ from the copy, it replaces the copy, bumps the corsair-sdk plugin's patch version in both manifests, and records the source commit in `sync/corsair-skill.json`.
3. It runs `scripts/check.mjs`, then opens or updates one PR from the `sync/corsair-skill` branch. Merging that PR releases the update.

The PR step needs **Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests"** turned on. Without it the run fails at that step, after pushing the `sync/corsair-skill` branch: open the PR from that branch, or sync by hand as below. No token is needed.

To sync right away instead of waiting a day, add this to corsairdev/corsair. It needs a token with Contents write on this repo, saved as `AGENT_PLUGINS_TOKEN`.

```yaml
# corsairdev/corsair: .github/workflows/notify-agent-plugins.yml
on:
  push:
    branches: [main]
    paths: [skills/corsair/**]
jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - run: gh api repos/corsairdev/agent-plugins/dispatches -f event_type=corsair-skill-changed
        env:
          GH_TOKEN: ${{ secrets.AGENT_PLUGINS_TOKEN }}
```

To sync by hand from a local clone of corsairdev/corsair:

```bash
node scripts/sync-corsair-skill.mjs --from ../corsair/skills/corsair --commit "$(git -C ../corsair rev-parse HEAD)"
```

`plugins/corsair/README.md` is the page Hermes' marketplace shows for the plugin, so it holds the Hermes steps and no other app's. Put another app's steps in this file.

## Before you push

```bash
node scripts/check.mjs                 # cross-file checks
claude plugin validate .               # marketplace
claude plugin validate plugins/corsair
claude plugin validate plugins/corsair-sdk
```

CI (`.github/workflows/check.yml`) runs these and validates every `plugin.json` and `mcp.json` against the Agent Plugins schemas.

To release a change to a plugin, bump `version` in both of its manifests. For `corsair`, also bump it in `server.json` and `gemini-extension.json`. Clients decide whether to update by version.

## The Claude directory

The Claude directory lists `plugins/corsair` from this repo. It scans each new commit on `main` about every 6 hours, or at once from **Submit latest version** in the developer portal. When a version shows **Scan passed**, press **Request publishing**. A new commit on `main` cancels a pending request, so hold other merges until a reviewer has published it.

Its automated policy check reads every file in the plugin folder. Keep images out of `plugins/corsair` apart from the icon as an SVG (`.claude-plugin/icon.svg`, and `assets/icon.svg` for Antigravity): it refused the same icon as a PNG. Skills write out any shell command themselves and never run text a server returns. The check matches words, so it can flag harmless text; a refused version can be appealed once from the portal.

## Publishing to ClawHub (OpenClaw)

OpenClaw reads a folder with `.claude-plugin/` as a Claude bundle, and only that format's `.mcp.json` can mark the server `"auth": "oauth"`, so ClawHub gets a built copy of `plugins/corsair` rather than the folder itself. Bump the plugin's version first: ClawHub refuses a version it already has.

```bash
node scripts/build-clawhub.mjs
npx clawhub package publish dist/clawhub/corsair --family bundle-plugin --owner corsairdev \
  --source-repo corsairdev/agent-plugins --source-commit "$(git rev-parse HEAD)" --source-path plugins/corsair --wait
```

