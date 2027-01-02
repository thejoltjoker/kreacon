# Coding standards

Judgement calls for the **reviewer** agent. Mechanical rules live in lint/CI; do not restate them here.

## Comments

Ship code that reads without narration. Add a comment only when the next reader cannot recover the _why_ from names, types, and neighbouring code (a non-obvious constraint, a past bug, an external quirk).

`npm run check:comments` fails the PR if the diff adds comment lines outside the allowlist (eslint/ts/fallow/prettier suppressions and `TODO`/`FIXME`).

## i18n (`$t`)

`$t` is the svelte-i18n store from `#lib/i18n`. Use it in `.svelte` (and client modules that subscribe to the store) for user-visible copy.

Server modules (`*.server.ts`, `src/lib/server/**`) do not use `$t`. Form `setError` / thrown user messages stay English string constants, matching register and profile. Localize at the display layer when that layer already goes through `$t`.

## Drizzle queries

Prefer Drizzle helpers (`exists()`, `and()`, column refs, typed subqueries) over raw `sql` template strings when the API covers the query. Reach for `sql` for things Drizzle does not express cleanly (e.g. `to_tsvector`, `random()`, true fragments). For correlated filters, mirror `src/lib/server/entryVisibility.ts`.

## Design tokens

Custom CSS variables in `src/app.css` (e.g. `--mw-dialog`) are the source of truth for spacing and dialog width. In Tailwind v4, reference them as `max-w-(--mw-dialog)` (or the matching utility). Do not replace a token with a hard-coded length or delete the variable to “simplify” a class.

## E2E fixtures

Emails in `READ_ONLY_PARALLEL_LOGIN_EMAILS` (`src/routes/_e2e/login.ts`) are **read-only login fixtures** under parallel workers. Specs that ban, revoke permanently, toggle admin, or otherwise mutate account state must use a disposable seed user (e.g. `barney_rubble`) or clean up before the test ends.

Seeded Events are shared the same way. A spec that changes an Event (its Screening, music, Categories, or creates and deletes Events) uses an Event no other spec asserts on. Assertions over a whole list (sort order, first/last row, counts) look only at the seeded rows they expect, so rows another spec creates mid-run don't break them.

Before PR handoff, run `npm run test:e2e:local` (throwaway Postgres and Azurite, same worker count as CI). A green `--workers=1` run does not prove isolation.

## Shared components

A raw `<input type="file">`, `<select>`, or similar control in a `.svelte` file is a finding when `src/lib/components/Form/` already has the component (for example `FileField`). Reviewers check new forms against that folder before accepting native controls.

## Tailwind theme scale

This theme's scale is not stock Tailwind: `max-w-md` resolves far below 28rem. Use an explicit length (`max-w-[28rem]`) or a token from `src/app.css` when the size matters.

## Text boxes

`line-clamp-*` and `overflow-hidden` on text clip descenders when the line height is tight. Give the box bottom padding with a matching negative margin, and check both the resting frame and the motion frame.

## Hidden cursor

UI that hides the cursor (`cursor-none`) hides it only where the operator does not click. Any screen with buttons shows it.

## Failure states

A failed state shows why it failed (expected versus actual, the error message), not only a reason code.

## Unknown values

A stored `0` or `null` for a size, count, or duration means unknown unless the schema says otherwise. Code must not enforce it as a real expectation.
