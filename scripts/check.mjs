// `npm run check`: the project's safety check. It takes a few seconds.
//
// Three parts, in this order:
//   1. Types: TypeScript finds code that does not fit together (tsc --noEmit).
//   2. The menu page: renders app/menu/page.tsx with a fixed menu and makes sure dishes show up.
//   3. Secrets: no Supabase secret key in the site's code or in a NEXT_PUBLIC_ variable.
//
// Every problem prints one "✗" line to stderr, and the check exits with code 2.
// Code 2 matters: a Claude Code hook blocks only on exit code 2, and then Claude reads stderr.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listFiles, scanForSecrets } from "./scan-secrets.mjs";

// On Windows the drive letter is upper-cased: Claude Code runs hooks from "c:\...",
// and Vitest fails to find its config when the drive letter is lowercase.
const root = path
  .resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
  .replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const toPosix = (filePath) => filePath.split(path.sep).join("/");
const firstLine = (text) =>
  String(text ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean) ?? "";

/** Runs a tool from node_modules with the same Node that runs this script, and captures its output. */
function runTool(packageName, binPath, args) {
  const bin = path.join(root, "node_modules", packageName, binPath);
  if (!existsSync(bin)) {
    throw new Error(`${packageName} is not installed. Run npm install first.`);
  }
  return spawnSync(process.execPath, [bin, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0", NEXT_TELEMETRY_DISABLED: "1" },
  });
}

/** Part 1: types. */
function checkTypes() {
  // Next.js writes route types (like PageProps) into .next/types. A fresh copy of the
  // project has none yet, so they are generated first. This never builds the site.
  const typegen = runTool("next", "dist/bin/next", ["typegen"]);
  if (typegen.status !== 0) {
    return [`next typegen: ${firstLine(typegen.stderr) || firstLine(typegen.stdout) || "failed"}`];
  }

  const tsc = runTool("typescript", "bin/tsc", ["--noEmit", "--pretty", "false"]);
  if (tsc.status === 0) return [];

  const problems = [];
  for (const line of `${tsc.stdout}\n${tsc.stderr}`.split(/\r?\n/)) {
    const match = line.match(/^(.+?)\((\d+),\d+\): error TS\d+: (.*)$/);
    if (match) problems.push(`${toPosix(match[1])}:${match[2]}: ${match[3]}`);
  }
  if (problems.length === 0) {
    problems.push(`types: ${firstLine(tsc.stdout) || firstLine(tsc.stderr) || "tsc failed"}`);
  }
  return problems;
}

/** Part 2: the menu page shows dishes (tests/menu-page.test.tsx, with a fixed menu, no network). */
function checkMenuPage() {
  const outDir = mkdtempSync(path.join(tmpdir(), "focus-sabich-check-"));
  const reportFile = path.join(outDir, "vitest.json");
  const cleanMessage = (message) => firstLine(message).replace(/^[A-Za-z]*Error:\s*/, "") || "failed";

  try {
    const vitest = runTool("vitest", "vitest.mjs", ["run", "--reporter=json", `--outputFile=${reportFile}`]);
    if (!existsSync(reportFile)) {
      return [`tests: ${firstLine(vitest.stderr) || firstLine(vitest.stdout) || "the tests did not run"}`];
    }

    const report = JSON.parse(readFileSync(reportFile, "utf8"));
    const problems = [];
    for (const file of report.testResults ?? []) {
      const testFile = toPosix(path.relative(root, file.name));
      const failed = (file.assertionResults ?? []).filter((test) => test.status === "failed");
      for (const test of failed) {
        // The describe() title names the file under test, like "app/menu/page.tsx".
        const subject = (test.ancestorTitles ?? []).find(Boolean) ?? testFile;
        problems.push(`${subject}: ${cleanMessage(test.failureMessages?.[0])}`);
      }
      if (failed.length === 0 && file.status === "failed") {
        problems.push(`${testFile}: ${cleanMessage(file.message)}`);
      }
    }
    if (report.numTotalTests === 0) problems.push("tests: no tests found");
    if (problems.length === 0 && vitest.status !== 0) {
      problems.push(`tests: ${firstLine(vitest.stderr) || "failed"}`);
    }
    return problems;
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

function main() {
  const files = listFiles(root);
  // The count is the site's own files. The .env files are scanned too, but not counted,
  // so the number stays the same when you add .env.local.
  console.log(`checking ${files.sourceFiles.length} files…`);

  const problems = [...checkTypes(), ...checkMenuPage(), ...scanForSecrets(root, files)];

  if (problems.length > 0) {
    for (const problem of problems) console.error(`✗ ${problem}`);
    process.exitCode = 2;
    return;
  }

  console.log("✓ types");
  console.log("✓ menu page shows dishes");
  console.log("✓ no secret keys");
}

try {
  main();
} catch (error) {
  // If the check itself breaks, it fails closed: a broken check never lets a change through.
  console.error(`✗ check: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 2;
}
