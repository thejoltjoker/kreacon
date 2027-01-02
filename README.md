# Kreacon

## Getting Started

### Prerequisites

- Docker
- Node.js (v24)
- npm
- [mise](https://mise.jdx.dev) (installs the Node version pinned in `mise.toml`)

### Development Setup

1. Install and use the pinned Node version:

   ```bash
   mise install
   node --version
   ```

2. Start the PostgreSQL database:

   ```bash
   docker compose up -d
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

   > **Note:** By default, `npm install` will automatically install Playwright Chromium with dependencies, which can be slow and consume significant disk space. To skip this in development or CI, set the `SKIP_PLAYWRIGHT_INSTALL=1` environment variable:
   >
   > ```bash
   > SKIP_PLAYWRIGHT_INSTALL=1 npm install
   > ```
   >
   > In GitHub Actions, add it to your workflow:
   >
   > ```yaml
   > - name: Install dependencies
   >   env:
   >     SKIP_PLAYWRIGHT_INSTALL: 1
   >   run: npm install
   > ```
   >
   > Playwright will still be installed when needed for running tests (`npm run test:e2e`).

4. Set up environment variables:
   - Copy `.env.example` to `.env`
     - `cp .env.example .env`
   - Update the values as needed

5. Initialize the database:

   ```bash
   npm run db:reset # Runs migrations and seeds the database
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:5173](http://localhost:5173) in your browser

### Additional Notes

- Use `docker compose down` to stop the database container
- The database will be accessible at `localhost:5432` with the credentials in `.env`
- Run `npm run db:studio` to view/edit database content
- You need to create OAuth apps for Discord and Github if you want to use them
  - [Create Discord OAuth app](https://discord.com/developers/applications)
  - [Create Github OAuth app](https://github.com/settings/applications/new)
- You need to create an Azure Storage account and set the `AZURE_STORAGE_ACCOUNT_KEY` in `.env`
  - [Create Azure Storage Account](https://portal.azure.com/#create/Microsoft.StorageAccount-ARM)

### Azure Storage Setup

After creating your Azure Storage account, you need to configure it properly:

1. **Get your credentials** from Azure Portal:
   - Navigate to: Storage accounts → [Your Account] → Access keys
   - Copy the **Storage account name** and **key1** or **key2**
   - Add them to `.env` (without quotes):
     ```
     AZURE_STORAGE_ACCOUNT_NAME=youraccount
     AZURE_STORAGE_ACCOUNT_KEY=your-key-here
     ```

2. **Configure network access**:
   - Go to: Storage accounts → [Your Account] → Networking
   - Under "Firewall and virtual networks":
     - Add your development machine's IP address, or
     - Select "Enabled from all networks" (less secure, only for development)
   - Click "Save"

3. **Configure CORS** to allow uploads from your app:

   > **Security Note:** Do **not** pass your Azure Storage credentials (`--account-key`, `--account-name`) directly as command-line arguments, as this exposes them in shell history and process lists. Use Azure CLI authentication or environment variables instead.

   # Option 1: Use Azure CLI authentication (recommended)

   az login
   az storage cors add \
   --services b \
   --methods DELETE GET HEAD MERGE OPTIONS POST PUT PATCH \
   --origins "http://localhost:5173" \
   --allowed-headers "_" \
   --exposed-headers "_" \
   --max-age 3600

   # Option 2: Use environment variables (if you need to use a key)

   export AZURE*STORAGE_ACCOUNT="youraccount"
   export AZURE_STORAGE_KEY="your-key-here"
   az storage cors add \
   --services b \
   --methods DELETE GET HEAD MERGE OPTIONS POST PUT PATCH \
   --origins "http://localhost:5173" \
   --allowed-headers "*" \
   --exposed-headers "\_" \
   --max-age 3600

   # For production, change the origin:

   az storage cors add \
   --services b \
   --methods DELETE GET HEAD MERGE OPTIONS POST PUT PATCH \
   --origins "https://your-domain.com" \
   --allowed-headers "_" \
   --exposed-headers "_" \
   --max-age 3600

4. **Create required containers**:

   ```bash
   npm run setup:azure
   # Or manually: npx tsx src/lib/helpers/createContainers.ts
   ```

   This will create the following containers with public blob access:
   - `uploads` - Main upload container
   - `previews` - Preview images
   - `thumbnails` - Thumbnail images
   - `avatars` - User avatars
   - `video-entries` - Video submissions
   - `image-entries` - Image submissions
   - `audio-entries` - Audio submissions

## Git workflow

Work lands on `main` through pull requests. Do not commit directly to `main`. GitHub deletes the branch after merge.

### Branches

Create a branch from an up-to-date `main` for each change:

```bash
git checkout main
git pull origin main
git checkout -b feat/short-description
```

Use a prefix that matches the kind of work:

| Prefix      | Use for                          |
| ----------- | -------------------------------- |
| `feat/`     | New behaviour                    |
| `fix/`      | Bug fixes                        |
| `chore/`    | Tooling, deps, config            |
| `docs/`     | Documentation only               |
| `refactor/` | Internal change with no new feat |
| `test/`     | Tests only                       |
| `ci/`       | GitHub Actions / CI              |

Keep the branch scoped to one PR. If `main` moves while you work, merge or rebase it into your branch so the PR stays current. Those extra merge commits do not appear on `main` because PRs are squashed.

### Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/). Husky runs `commitlint` on `commit-msg`.

```
<type>(optional-scope): short description
```

Types in use: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `ci`, `build`. Example: `feat: add download links in admin ui`.

Write a useful history on the branch. Intermediate commits can be small; they will be collapsed when the PR is merged.

### Pull requests

Open a PR against `main`. CI must pass. Before merging:

1. Bump the version in `package.json` (semantic versioning).
2. Add an entry under `[Unreleased]` in `CHANGELOG.md` and link the PR.

GitHub Actions fail the PR if either of those is missing.

### Merging

**Squash and merge** into `main`. Do not use a merge commit or rebase-merge for feature work.

The squash commit title is what remains on `main`, so set it to a conventional message and keep the PR number GitHub appends:

```
feat: generate cover slides for entries (#169)
```

After merge, `main` is a linear history of one commit per PR. Pushing to `main` triggers deploy.

## Building

To create a production version of your app:

```bash
npm run build
```

## Useful Database Queries

### Get all entries from an event sorted by category and votes

Run this query in pgAdmin or any PostgreSQL client to get all entries from a specific event (e.g., "Beacon 2026"), grouped by category and sorted by vote count:

```sql
SELECT
    e.id,
    e.title,
    e.status,
    e.views,
    e.created_at,
    COUNT(v.user_id) as vote_count,
    u.username as author_username,
    c.name as category_name
FROM
    entry e
INNER JOIN
    event ev ON e.event_id = ev.id
LEFT JOIN
    vote v ON e.id = v.entry_id
LEFT JOIN
    "user" u ON e.user_id = u.id
LEFT JOIN
    category c ON e.category_id = c.id
WHERE
    ev.name = 'Beacon 2026'
    AND e.status = 'published'
GROUP BY
    e.id, e.title, e.status, e.views, e.created_at, u.username, c.name
ORDER BY
    c.name ASC, vote_count DESC, e.created_at DESC;
```

Change the event name in the `WHERE` clause to query different events. Remove the `AND e.status = 'published'` line to include all entries regardless of status.

## Commands

| Command          | Description                             |
| ---------------- | --------------------------------------- |
| `dev`            | Spin up SvelteKit dev server            |
| `build`          | Build for production                    |
| `preview`        | Preview production build                |
| `check:watch`    | Run Svelte check in watch mode          |
| `check`          | Run Svelte check                        |
| `commitlint`     | Lint commit messages                    |
| `db:dbml`        | Generate dbml file                      |
| `db:generate`    | Generate migrations                     |
| `db:migrate`     | Run migrations                          |
| `db:push`        | Push current schema to database         |
| `db:reset`       | Run migrations and seed database        |
| `db:seed`        | Seed database                           |
| `db:start`       | Run PostgreSQL in a docker container    |
| `db:studio`      | Start Drizzle Studio                    |
| `format`         | Format code                             |
| `lint:fix`       | Lint and fix errors                     |
| `lint`           | Lint code                               |
| `logbook`        | Generate logbook entry                  |
| `prepare`        | Husky                                   |
| `setup:azure`    | Create Azure Storage containers         |
| `swa:build`      | Build for Azure Static Web Apps         |
| `swa:deploy`     | Deploy to Azure Static Web Apps         |
| `swa:start`      | Start Azure Static Web Apps             |
| `test:e2e`       | Run end-to-end tests with Playwright    |
| `test:e2e:ui`    | Run end-to-end tests with Playwright UI |
| `test:unit`      | Run unit tests with Vitest              |
| `test`           | Run all tests                           |
| `i18n:translate` | Translate i18n with Ollama              |
| `i18n:check`     | Check i18n coverage                     |

## Environment variables

### .env

```
PUBLIC_BASE_URL=localhost:5173
DATABASE_URL=postgresql://root:mysecretpassword@localhost:5432/kreacon
DB_HOST=localhost
DB_NAME=kreacon
DB_PASSWORD=mysecretpassword
DB_PORT=5432
DB_USER=root
NODE_ENV=development
OAUTH_DISCORD_CLIENT_ID=<discord-client-id>
OAUTH_DISCORD_CLIENT_SECRET=<discord-client-secret>
OAUTH_DISCORD_REDIRECT_URI=<discord-redirect-uri>
OAUTH_GITHUB_CLIENT_ID=<github-client-id>
OAUTH_GITHUB_CLIENT_SECRET=<github-client-secret>
OAUTH_GITHUB_REDIRECT_URI=<github-redirect-uri>
TICKET_API_URL=<ticket-api-url>
BODY_SIZE_LIMIT=10485760
AZURE_STORAGE_ACCOUNT_NAME=<azure-storage-account-name>
AZURE_STORAGE_ACCOUNT_KEY=<azure-storage-account-key>
PUBLIC_SENTRY_DSN=<your-sentry-dsn>
```

#### Client IP (`ADDRESS_HEADER`)

The Event's venue network is matched against `getClientAddress()`. In production (Azure) set `ADDRESS_HEADER=x-client-ip`: Azure's front end sets `X-Client-IP` and overwrites anything the client sends. Leave it unset locally, since the header does not exist there and adapter-node would fail. Never read `X-Forwarded-For` for this.

Check-in (`hooks.server.ts`) caches running Events and their venue networks in memory for `CHECK_IN_CACHE_TTL_MS` (default 60000) and refreshes the cache whenever an Event is created, saved or deleted. `vite preview` ignores `ADDRESS_HEADER`, so the e2e server sets `E2E_FORGE_CLIENT_IP=true` and `CHECK_IN_CACHE_TTL_MS=0` (see `playwright.config.ts`). With the flag on, and `NODE_ENV` not `production`, Check-in reads the client IP from the `x-client-ip` request header, which Playwright forges. Never set `E2E_FORGE_CLIENT_IP` in a deployed environment.

### .env.test.local

Same as `.env` but can use local database.

```
...
NODE_ENV=test
DATABASE_URL=postgresql://root:mysecretpassword@localhost:5432/test
```

### .env.test

Used for CI/CD. Include these additional variables and update to use your hosted test database:

```
NODE_ENV=test
DATABASE_URL=postgresql://<username>:<password>@<host>:5432/test
AZURE_POSTGRESQL_SERVER_NAME=<server-name-without-domain>
AZURE_POSTGRESQL_RESOURCE_GROUP=<resource-group>
```

To reset the hosted test database with `db:reset`, also export `ALLOW_REMOTE_DB_RESET=true`.

Seeding truncates tables, so `npm run db:seed` refuses a remote `DATABASE_URL` unless `ALLOW_REMOTE_DB_RESET=true`. With `NODE_ENV=test`, `db:migrate` and `db:seed` refuse any database not named `test` or ending in `_test`.

### .env.production

Used when deploying to production. Update the following variables to use your hosted database and production settings:

```
NODE_ENV=production
DATABASE_URL=postgresql://<username>:<password>@<host>:5432/<database>
PUBLIC_BASE_URL=your-production-domain.com
AZURE_POSTGRESQL_SERVER_NAME=<server-name>
AZURE_POSTGRESQL_RESOURCE_GROUP=<resource-group>

# OAuth settings (update with production URLs)
OAUTH_DISCORD_REDIRECT_URI=https://your-production-domain.com/auth/discord/callback
OAUTH_GITHUB_REDIRECT_URI=https://your-production-domain.com/auth/github/callback
```

## Deployment

### Run a single instance

The Screening's live channel keeps the on-air state and the Server-Sent Events subscribers in memory (`src/lib/server/screening/onAirStore.ts`). Run the app on **one instance** (no scale-out, no multiple workers), or phones on another instance will never see what is on screen. Disable response buffering and compression for `/events/<slug>/live/stream` on any proxy in front of the app.

## TODO

### Profile

- [ ] Fix bug where user gets logged out randomly
- [ ] Update profile page after adding ticket

### Entries

#### Create entry

- [ ] Show add ticket form if user has no tickets

### Admin

- [ ] Disallow change of submission and voting dates if already in progress
- [ ] Add custom field: User status
- [ ] Add custom field: User role
- [ ] Show number of votes per entry
