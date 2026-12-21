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
- Route areas, by the `_components` folder the component lives in:
  - `App`: `src/routes/(app)/_components` and `src/routes/_components` (Navbar, Footer, Pagination, entry grid, filters, HeroSection)
  - `Events`: `src/routes/(app)/events/**/_components`
  - `Entries`: `src/routes/(app)/entries/**/_components`; nested folders add a segment (`Routes/Entries/Detail/<Name>` for `entries/[id]`, `Routes/Entries/Create/<Name>`)
  - `Profile`: `src/routes/(app)/profile/**/_components` and `src/routes/(app)/users/**/_components`
  - `Auth`: `src/routes/(auth)/**/_components`
  - `Admin`: `src/routes/admin/_components`; nested sections add a segment (`Routes/Admin/Tickets/<Name>`)
  - `Presentation`: `src/routes/presentation/slides`
  - One story file per component. Do not create a second file for the same component under another area.
- Autodocs is on globally through the `autodocs` tag in `.storybook/preview.ts`. Accessibility checks (`addon-a11y`) run in `todo` mode, which shows violations without failing.
- Cover meaningful states only: default, disabled, error, loading, empty, long content. Use `args` and `argTypes` for controls.
- Never write assertions or `play` functions. Never import the database, seed, `$lib/server` runtime code or server-only env.

## Fixtures

Typed, hand-written sample data lives in `src/lib/fixtures/`, one camelCase file per domain area (`users.ts`, `entryPages.ts`, `adminEvents.ts`, ...), re-exported from `index.ts`. Delete fixtures when their last story is removed.

- To add an area: create `<area>.ts` and add one `export * from './<area>';` line to `index.ts`.
- Type fixtures with the real types, via `import type` only (type imports from `#lib/server/db/schema/*` are erased and safe). Use glossary vocabulary (Event, Entry, Category, Ticket, Vote, Reaction, User, Admin) in names and sample data.
- Export singular `xFixture` and plural `xFixtures`. Spread and override to create variants.
- Import with `import { userFixture } from '#lib/fixtures'`.

## Mocking

- `$app/*` modules are mocked by the SvelteKit framework. `parameters.sveltekit_experimental` was removed in Storybook 11 and makes the story throw. Mock in `beforeEach` instead.
- For `page` from `$app/state` (URL, `page.data`) use `mockPage` from `#lib/storybook/mockPage`: `beforeEach: mockPage({ url: '/entries?page=2', data: { user: userFixture } })` in `defineMeta`, or `beforeEach={mockPage(...)}` on a single `<Story>`. The page is reset between stories. For `$app/navigation` and forms, use `@storybook/sveltekit/navigation.mock` and `@storybook/sveltekit/forms.mock`.
- Docs pages render stories in iframes (`docs.story.inline: false` in `.storybook/preview.ts`) because inline stories would share one `page` mock.
- Theme: the app is always dark via `class="dark"` on `<body>` in `src/app.html`. Tailwind `dark:` uses `darkMode: 'selector'`. `.storybook/preview.ts` adds the same `dark` class to the preview iframe body. There is no theme toolbar.
- The i18n layer is initialised in `.storybook/preview.ts` with the default locale (`en`). Stories show translated text without any setup. A toolbar item switches locale.
- The Sentry Vite plugin is removed from the Storybook build in `.storybook/main.ts`.
- Components that need other context (Superforms, live server data) must get it through props or a wrapper story. If that is not feasible, skip the component.

## Skipping components

If a component cannot be isolated, do not write a story. Add it with a one-line reason to the "Skipped components" section of issue #239.

## Production build

Stories and `.storybook/` are not imported by the app, so they do not ship. Vitest only runs `*.test` and `*.spec` files. Story globs and `.storybook/*.ts` are fallow entry points in `fallow.toml`.
