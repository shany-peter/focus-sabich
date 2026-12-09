// PreToolUse hook: blocks any tool call that reads, searches, edits or shows .env.local.
// Exit 2 blocks the call; stderr is the reason Claude sees.
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
const input = JSON.parse(raw);
const tool = input.tool_name;
const t = input.tool_input ?? {};

// The file name, or a wildcard that could expand to it (.env*, .env?).
const SECRET = /\.env\.local|\.env[*?[]/i;

function block(why) {
  process.stderr.write(`Blocked: ${why}. .env.local belongs to the user: never read, search, edit or show it.\n`);
  process.exit(2);
}

// Terminal (Bash and PowerShell): any command that names the file,
// except a plain git command that only checks the file is ignored.
const command = typeof t.command === "string" ? t.command : "";
const gitCheckOnly = /^\s*git\s+(check-ignore|status)\b[^;&|<>`$()]*$/i.test(command);
if (SECRET.test(command) && !gitCheckOnly) block("this command touches .env.local");

// File tools: a path or file glob that names the file.
const paths = [t.file_path, t.notebook_path, t.path, t.glob];
if (tool === "Glob") paths.push(t.pattern);
for (const p of paths) {
  if (typeof p === "string" && SECRET.test(p)) block("this tool call names .env.local");
}

// Grep over a folder that holds .env.local searches its contents too,
// unless a type or an include glob narrows the search.
if (tool === "Grep") {
  const dir = resolve(input.cwd ?? ".", t.path ?? ".");
  const narrowed = t.type || (t.glob && !t.glob.startsWith("!"));
  if (!narrowed && existsSync(join(dir, ".env.local"))) {
    block("this search would include .env.local; add a type or glob, or search a subfolder");
  }
}

process.exit(0);
