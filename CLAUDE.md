# focus-sabich

The website of "הסביח של פוקוס", a sabich stand in Ramat Gan: a home page, a menu page and an accessibility statement.
Next.js (App Router), TypeScript, Tailwind CSS, npm. The site is in Hebrew, right to left.

@AGENTS.md

## Commands

- `npm run dev`: the site on http://localhost:3000
- `npm run build`: the production build. It works with no env vars.
- `npm run check`: types, the menu page smoke test, and the secret scan. Exits with code 2 on any failure.

## Rules

- The menu (dishes, prices, availability) comes only from the Supabase table `menu_items`, through `getMenu()` in `lib/menu.ts`. Never hard-code dishes or prices, and never add a fallback menu.
- Never put a key in code. The site reads only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local`. A Supabase secret key never goes anywhere in this project.
- `.env.local` belongs to the user, who fills it in. Do not read or edit it.
- The stand's area and opening hours live in `lib/stand.ts`, and every page reads them from there. Never add a street address, phone number or email that the owner did not give.
- Run `npm run check` after every change and fix whatever it reports.
- Hebrew RTL: keep `<html lang="he" dir="rtl">`. Use logical Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`, `inset-s-`, `inset-e-`), not left and right. Prices render as `₪32` inside `dir="ltr"` (see `Price` in `components/MenuBoard.tsx`).
- Cache Components is on (`next.config.ts`). `getMenu()` calls `connection()`, so any component that uses it must sit inside `<Suspense>` or under a `loading.tsx`. Do not add `export const dynamic`.
- The check renders the menu page by calling `await MenuPage()`, so the components inside `app/menu/page.tsx` must stay synchronous (no async child components).
- Design: the site is the stand itself. One radius (`rounded-site`, 4px) and one shadow (`shadow-site`), flat palette colors from `app/globals.css`, Karantina for the sign and headings, IBM Plex Sans Hebrew for text. The tile pattern (`.tiles`) is the only decoration. No pill buttons, gradients, glows or extra animation outside the home hero.
- The home hero (`components/HeroScene.tsx`) reads `public/hero/manifest.json`: one entry per cut-out piece, in pixels of the original canvas. Its motion lives in `app/globals.css` and must keep working with `prefers-reduced-motion`.
- Database changes go in `supabase/schema.sql` and `supabase/seed.sql`, and both files stay safe to run again.
- Never change the database through the Supabase MCP (no tables, rows, constraints or triggers). Give the user the exact SQL to run and the steps: in the Supabase project, SQL Editor, New query, paste, Run. Wait until the user writes "הרצתי", then check the result through the MCP, which can read. The Supabase MCP asks for its own confirmation before SQL that changes things, and the VS Code extension cannot show that confirmation; our recommendation is to keep that confirmation and let the user run the SQL.

## How to build hooks and checks in this project

The user asks in plain words. These conventions turn a plain request into a correct, safe setup.

- Build every hook by the official guide, https://code.claude.com/docs/en/hooks-guide, with the reference at https://code.claude.com/docs/en/hooks.
- Levels: "user level" is `~/.claude/settings.json`; "project level" is `.claude/settings.json` (it goes to Git); "local level" is `.claude/settings.local.json` (personal; make sure `.gitignore` covers it). Merge into a file that already exists and never remove other settings.
- Put any logic in a small Node script under `.claude/hooks/` (Node is on every student machine; jq may not be). Register it in exec form, which also works on Windows without Git Bash: `"command": "node"` and `"args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/<name>.mjs"]`. Test it with sample input before registering it.
- The notification hook (user level): build it with the built-in command from the official guide for the user's operating system, and install nothing (no Homebrew, no terminal-notifier). Add a sound, so the user both sees it and hears it. On macOS: `osascript -e 'display notification "מחכה לתשובה או לאישור שלכם" with title "Claude Code" sound name "Glass"'`. macOS shows it through Script Editor and never asks for permission, so do the guide's one-time step: run `osascript -e 'display notification "test"'` yourself, then ask the user to open System Settings > Notifications > Script Editor and turn on Allow Notifications and Play sound for notification. Then run the hook's command again and ask the user whether they saw it and heard it. Tell the user too that on macOS a click on the notification opens Script Editor and not VS Code, because the notification belongs to Script Editor; they go back to VS Code themselves, with Cmd+Tab or from the Dock. On Windows: the guide's PowerShell command with a built-in sound first: `powershell.exe -Command "[System.Media.SystemSounds]::Asterisk.Play(); [System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); [System.Windows.Forms.MessageBox]::Show('Claude Code needs your attention', 'Claude Code')"`. It opens a dialog box, not a corner notification, and the box can open behind the window; tell the user. On Linux: `notify-send`.
- A hook that must stop an action exits with code 2 and writes a short, clear reason to stderr.
- The secrets guard: before tool use, block anything that reads, searches, edits or shows `.env.local`, including terminal commands, on every tool that touches files or runs commands: Read, Grep, Glob, Edit, Write, NotebookEdit, Bash and PowerShell. On Windows the terminal is often PowerShell, and a matcher with only Bash never fires there, so check the `command` text of both. Allow `.env.example`, and allow git commands that only check that the file is ignored (`git check-ignore`, `git status`). Never open `.env.local` to test it. When the user asks you to prove the guard works, try exactly one harmless command that would only count its lines (`wc -l .env.local`), so the block is visible; if it is not blocked, stop at once.
- The check after edits: after file edits and writes, run `npm run check` as a plain shell-form command, exactly that text (npm cannot run in exec form on Windows). It already exits 2 and writes the reasons to stderr, so you receive them and fix the code.
- The reminder after compaction: a session-start hook for compaction, at the local level, that prints at most five short lines of the rules above.
- After adding a hook, show the user only what you added, in plain words, and prove it works.
- GitHub Actions: the workflow is `.github/workflows/check.yml`. It runs on every pull request, on the latest Ubuntu runner, with Node 22, and runs `npm ci`, `npm run check` and `npm run build`. Name its job `check`, because the ruleset requires that name. Use the current major versions of the official checkout and setup-node actions. Docs: https://docs.github.com/en/actions
- The ruleset on `main`: require a pull request with 0 approvals (the student works alone), require the status check `check`, block deletion and force pushes, no bypass. Prefer the GitHub CLI (`gh api`) when it is logged in. Docs: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets
- Merging a pull request follows "GitHub and Vercel" below.
- A business rule the user adds becomes a test inside `npm run check`, on the fixed menu in `tests/` (no network, no Supabase), with one clear failure line. A rule about the data itself (for example a price range) belongs in the database: say so and offer a rule about what the site shows.

## GitHub and Vercel

- Claude merges the pull request, and only after the `check` status check has passed and the user has written "תמזג". Before that, give the user the Vercel Preview link and wait. After the merge, delete the branch, switch back to `main` and pull.
- Never bypass the ruleset on `main`: no direct push to `main`, no merge with admin rights (no `--admin`), and never add a bypass to the ruleset.
- Connect the project to Vercel with the `vercel` CLI. Take the project URL and the publishable key from Supabase through the MCP (`get_project_url`, `get_publishable_keys`), never from `.env.local`, and set them as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in both Production and Preview. Claude never puts a real secret, such as the Supabase secret key, anywhere; if one is needed, the user pastes it in the Vercel dashboard.
- To go back to an earlier version, roll the site back with the `vercel` CLI (`vercel rollback`), and remind the user that new deployments will not go live until Claude undoes the rollback (`vercel promote`).
- Every reply to the user is in Hebrew, questions included.

## The data path: Michal's form, the price rule, the change notice

Michal, the owner, changes prices without touching code. These conventions turn plain requests into a correct setup.

- Michal's form is built in n8n through the n8n MCP connection, by the official docs: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.formtrigger/
  - A Form Trigger titled "עדכון מחיר בתפריט", in Hebrew, right to left. Paste the file `n8n/form-style.css` into the trigger's Custom Form Styling option.
  - Fields: "בחרו מנה", a required dropdown whose options are the current dish names read from `menu_items` through the Supabase MCP, plus "מנה חדשה". "שם המנה החדשה", an optional text field, used only with "מנה חדשה". "מחיר", a required number, with the hint "המחיר חייב להיות גדול מ-0".
  - The form responds when the workflow finishes, with the completion text "המחיר עודכן באתר".
  - Before writing, an If node checks that the price is greater than 0. If it is not, nothing is written and the user sees "המחיר חייב להיות גדול מ-0".
  - The write is a Supabase node on the table `menu_items`. It updates the price of the chosen dish, or inserts the new dish with `available` true (ask the user for its category).
  - The Supabase credential in n8n (the project URL and the secret key) is created by the user. Never ask for, read or print the key. Tell the user where to create the credential, wait, then select it in the node.
  - When the user has tested the form, remind them to press Publish, so the form's production link works.
- The price rule is a named constraint, `menu_items_price_positive`, with `check (price > 0)`, written so it is safe to run again and recorded in `supabase/schema.sql`. Give the user the SQL to run in the SQL Editor, plus one test line that tries to set a price of 0, so they see the database refuse it.
- The change notice is a Database Webhook on UPDATE of `menu_items`, built by the official docs: https://supabase.com/docs/guides/database/webhooks . Its trigger SQL goes to the user to run in the SQL Editor, like every database change.
  - It POSTs to the webhook of a small n8n workflow. That workflow sends the owner an email through the user's existing Gmail connection in n8n, with the dish name, the old price and the new price (`old_record` and `record` in the payload).
  - Before giving the trigger SQL, check through the MCP, read only, that the `supabase_functions` schema the docs use exists. If it is missing, tell the user to turn on Database Webhooks once in the Supabase dashboard: Integrations, then Database Webhooks, then Enable webhooks. Wait until they say it is done, then continue.
