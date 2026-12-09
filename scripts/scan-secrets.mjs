// Secret scan: part 3 of `npm run check`.
//
// 1. The site's code (app, components, lib, public) must never hold a Supabase secret key.
//    Secret keys bypass Row Level Security, and code in these folders can end up in the browser.
// 2. In the .env files, a NEXT_PUBLIC_ variable is sent to the browser, so it must never hold a secret.
//
// Run on its own: node scripts/scan-secrets.mjs

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The secret key prefix, assembled from parts so this file never matches itself.
const SECRET_KEY_PREFIX = ["sb", "secret", ""].join("_");

const SOURCE_DIRS = ["app", "components", "lib", "public"];
const SKIP_DIRS = new Set(["node_modules", ".next", ".git", "scripts", "tests"]);
// Images, fonts and other binary files are not code, so they are not scanned.
const BINARY_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico", ".bmp",
  ".woff", ".woff2", ".ttf", ".otf", ".eot",
  ".mp4", ".webm", ".mov", ".mp3", ".wav", ".pdf", ".zip",
]);

const toPosix = (relativePath) => relativePath.split(path.sep).join("/");
const isEnvFile = (name) => name.startsWith(".env");

/** Every file the scan reads: the source files, then the .env files at the project root. */
export function listFiles(root) {
  const sourceFiles = [];

  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return; // A folder that does not exist is fine.
    }
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(fullPath);
      } else if (entry.isFile() && !isEnvFile(entry.name)) {
        if (!BINARY_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
          sourceFiles.push(toPosix(path.relative(root, fullPath)));
        }
      }
    }
  };

  for (const dir of SOURCE_DIRS) walk(path.join(root, dir));

  const envFiles = readdirSync(root)
    .filter((name) => isEnvFile(name) && statSync(path.join(root, name)).isFile())
    .sort();

  return { sourceFiles: sourceFiles.sort(), envFiles };
}

/** Returns one message per problem, like "app/menu/page.tsx: sb_secret key in browser code". */
export function scanForSecrets(root, { sourceFiles, envFiles }) {
  const problems = [];

  for (const file of sourceFiles) {
    const text = readFileSync(path.join(root, file), "utf8");
    if (text.includes(SECRET_KEY_PREFIX)) {
      problems.push(`${file}: sb_secret key in browser code`);
    }
  }

  for (const file of envFiles) {
    const lines = readFileSync(path.join(root, file), "utf8").split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/);
      if (!match) continue;
      const [, name, value] = match;
      if (!name.startsWith("NEXT_PUBLIC_")) continue;

      if (/SECRET|SERVICE_ROLE/i.test(name)) {
        problems.push(`${file}: ${name} sends a secret key to the browser`);
      } else if (value.includes(SECRET_KEY_PREFIX)) {
        // Never print the value itself.
        problems.push(`${file}: ${name} holds an sb_secret key, and NEXT_PUBLIC_ values reach the browser`);
      }
    }
  }

  return problems;
}

// Run on its own: node scripts/scan-secrets.mjs
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const files = listFiles(root);
  const problems = scanForSecrets(root, files);
  console.log(`checking ${files.sourceFiles.length} files…`);
  for (const problem of problems) console.error(`✗ ${problem}`);
  if (problems.length > 0) process.exit(2);
  console.log("✓ no secret keys");
}
