# The Corsair plugin for Claude's directory

This branch holds only the plugin that Claude's directory lists. `main` serves every other client. Don't merge one into the other: this branch moves only when a new version should go to the directory.

Why it is apart: the directory refuses a plugin from a Community publisher when its text holds commands, install steps or names of configuration files, even harmless ones. The other clients need those.

Before you push, run `node scripts/check.mjs`. It fails on the words the directory's check has refused, and runs in CI. Once a version is live, the directory can refuse an update that changes the text, so change it rarely.
