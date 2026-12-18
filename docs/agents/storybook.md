# Storybook

Local component catalogue. No database or services needed. Not deployed.

- Run: `npm run storybook` (port 6006)
- Build check (the only automated seam, also run in CI): `npm run build-storybook`

## Writing stories

- Colocate: `Name.stories.svelte` next to `Name.svelte`, including inside route-local component folders.
- Use Svelte CSF, which is built into `@storybook/sveltekit`: `import { defineMeta } from '@storybook/sveltekit'`. Do not install `@storybook/addon-svelte-csf`, the build fails with it.
- Titles mirror the layout:
  - `Components/<Name>` for `src/lib/components`
  - `Components/Form/<Name>` for form components
  - `Routes/<Area>/<Name>` for route-local components (for example `Routes/Admin/TicketRow`)
- Autodocs is on globally through the `autodocs` tag in `.storybook/preview.ts`. Accessibility checks (`addon-a11y`) run in `todo` mode, which shows violations without failing.
- Cover meaningful states only: default, disabled, error, loading, empty, long content. Use `args` and `argTypes` for controls.
- Never write assertions or `play` functions. Never import the database, seed, `$lib/server` runtime code or server-only env.

## Fixtures

Typed, hand-written sample data lives in `src/lib/fixtures/`, one file per domain area (`users.ts`, `categories.ts`, ...), re-exported from `index.ts`.

- To add an area: create `<area>.ts` and add one `export * from './<area>';` line to `index.ts`.
- Type fixtures with the real types, via `import type` only (type imports from `#lib/server/db/schema/*` are erased and safe). Use glossary vocabulary (Event, Entry, Category, Ticket, Vote, Reaction, User, Admin) in names and sample data.
- Export singular `xFixture` and plural `xFixtures`. Spread and override to create variants.
- Import with `import { userFixture } from '#lib/fixtures'`.

## Mocking

- `$app/*` modules are mocked by the SvelteKit framework. Set per-story values with `parameters.sveltekit_experimental` (for example `stores.page`, `navigation`). The default page URL is `http://localhost/`.
- The i18n layer is initialised in `.storybook/preview.ts` with the default locale (`en`). Stories show translated text without any setup. A toolbar item switches locale.
- The Sentry Vite plugin is removed from the Storybook build in `.storybook/main.ts`.
- Components that need other context (Superforms, live server data) must get it through props or a wrapper story. If that is not feasible, skip the component.

## Skipping components

If a component cannot be isolated, do not write a story. Add it with a one-line reason to the "Skipped components" section of issue #239.

## Production build

Stories and `.storybook/` are not imported by the app, so they do not ship. Vitest only runs `*.test` and `*.spec` files. Story globs and `.storybook/*.ts` are fallow entry points in `fallow.toml`.
