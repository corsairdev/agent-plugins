---
name: corsair-automations
description: Use when the user wants something to happen automatically through Corsair, either when an app event occurs ("when a Linear issue is marked Done, post it in Slack"), on a schedule ("every Monday at 9"), on a webhook, or later ("check back on this tomorrow"), or asks whether an automation ran or why it failed, or wants to change or switch one off. Covers automations kept in the user's Corsair repo, and `corsair commit`, `corsair run`, `corsair automations` and `corsair wake`.
---

# Build and check Corsair automations

An automation is a folder in the user's Corsair repo: `<space>/automations/<name>/`, where `<space>` is the folder for this link (such as `work/`). It runs with that space's connected accounts. You work on it with the `repo` tool (see corsair-repo for the shell).

If this connection has no `repo` tool, it can't set up automations. Tell the user they can connect GitHub on their link at hub.corsair.dev/me, and don't do the automation's work yourself with `run_script` instead.

Saving one is half the job. The other half is confirming it runs and works, because an automation can commit cleanly and still fail on its first real event.

## Make one

1. Read `AGENTS.md` at the top of the repo, then `<space>/automations/skill.md`. That guide gives the files an automation needs, the frontmatter its `SKILL.md` takes and when to write code.
2. Run `corsair automations`. If one already wakes on the same thing and does the same work, tell the user instead of adding a second.
3. Write `<space>/automations/<name>/SKILL.md`: what it's for and when it wakes (its `on:` rules: a `cron`, `every`, `at`, an app `event`, a `webhook`, or `manual`), with the steps in plain words. Add `wake.ts` beside it when the steps are clear enough to write as code.
4. Save it with `corsair commit -m "<what it does>"`. If the commit lists problems, fix the files and commit again.
5. Run it once with `corsair run <space>/<name>` (add `--payload '{…}'` to stand in for an event) and read what happened. Tell the user what it did and when it will run next.

Every app the automation uses has to be connected in this space (see corsair-connect-apps). Don't tell the user it works until a run has succeeded.

## Change it or switch it off

Edit its files and commit again. To switch it off, change its `on:` rules or remove its folder, as the folder's `skill.md` describes, then commit. If two automations look alike, confirm which one with the user first.

## Check how it's doing

- `corsair automations` lists every automation with how it wakes, its next and last run, its webhook URL and any error.
- `corsair run <space>/<name>` runs it again now, as committed, and shows what happened. `--no-wait` starts it without waiting.
- `corsair wake <space>/<name> --in 3h` (or `--at 2026-12-01T09:00Z`) wakes it once more, later, so it can check back on something without a new rule.

A failed run that names Corsair credits, a spend limit, or a fault on Corsair's side isn't the automation's fault, and rewriting it won't help. Tell the user what the error says. A run that needs the user's approval or answer shows up in their inbox (see corsair-items and corsair-approvals).
