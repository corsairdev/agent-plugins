#!/usr/bin/env node
// Fails on text the Claude directory's automatic check refuses in a Community publisher's plugin: commands, install
// steps, names of configuration files, and code or field names that read as web addresses. It matches words, so this does.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PLUGIN = join(ROOT, "plugins/corsair");
const problems = [];

const files = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? files(join(dir, n)) : [join(dir, n)]));
const ALLOWED = /^(\.claude-plugin\/(plugin\.json|icon\.svg)|README\.md|skills\/[a-z-]+\/SKILL\.md)$/;

// In every text file of the plugin.
const WORDS = [
  [/\b(npm|npx|pnpm|yarn|bun|deno|pip|uvx?|brew|curl|wget|git|ssh|bash|zsh|sudo|chmod)\b/i, "a command or package manager"],
  [/\binstall(s|ed|ing|ation)?\b/i, "an install step"],
  [/\b(terminal|shell|command line|cli|sandbox)\b/i, "a place to run commands"],
  [/\$[A-Z_{(]/, "a variable"],
  [/`[^`\n]*(--[a-z]|&&|\|\||;)[^`\n]*`|```/, "a code block or command"],
  [/\b(agents?|sub-?agents?|hooks?|webhooks?|settings?|credentials?|tokens?|config(uration)?s?|env)\b/i, "a word the check reads as settings, credentials, hooks or agents"],
  [/\b(CLAUDE|AGENTS|SKILL)\.md\b|\.(mcp|claude)\b(?!-plugin)|\bsettings\.json\b/, "the name of a settings file"],
  [/\bpass(es|ed|ing)?\b(?!word)(?=.*\b(key|full|store)\b)/i, "the verb pass, read once as a password manager"],
  [/&#?\w+;/, "a character code"],
];
// In skills only: they hold no addresses, and no dotted names, which read as addresses.
const SKILL_WORDS = [
  [/https?:\/\/|www\./i, "a web address"],
  [/\b[a-z_]\w*\.[a-z]\w*/i, "a dotted name, which reads as a web address"],
  [/\S+@\S+\.\w+/, "an email address"],
];

for (const file of files(PLUGIN)) {
  const rel = relative(PLUGIN, file);
  if (!ALLOWED.test(rel)) problems.push(`${rel}: only the manifest, icon, README and skills belong here`);
  if (rel.endsWith(".svg")) continue;
  const skill = rel.startsWith("skills/");
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    // Link fields of the manifest, and the README's own links, may hold addresses.
    const text = rel.endsWith("plugin.json") && /"(url|email|homepage|repository|\w+Url|icon)"/.test(line) ? "" : line;
    for (const [re, what] of [...WORDS, ...(skill ? SKILL_WORDS : [])]) {
      const hit = re.exec(text);
      if (hit) problems.push(`${rel}:${i + 1}: ${JSON.stringify(hit[0])} is ${what}`);
    }
  });
}

const words = readFileSync(join(PLUGIN, "README.md"), "utf8").split(/\s+/).length;
if (words < 40) problems.push("README.md: the directory wants at least 40 words");

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log("ok: nothing the directory's check is known to refuse");
