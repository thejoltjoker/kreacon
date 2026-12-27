# Can Kreacon on Azure App Service push live updates to a few hundred phones?

Research for [#290](https://github.com/thejoltjoker/kreacon/issues/290), part of the Screening map [#266](https://github.com/thejoltjoker/kreacon/issues/266). Researched 2026-12-27.

## Question

Kreacon runs as a SvelteKit `adapter-node` app on Azure App Service (`kreacon-beaconapp`) with no realtime code today. During a Screening the live player page (one Admin browser) reports which Entry is on screen; a few hundred phones on the companion page need that "now playing" state within a second or two, and phones send Reactions that the player shows on the big screen. What are the options (Server-Sent Events, WebSockets, Azure Web PubSub or SignalR, plain polling), what does each cost, how does each behave behind App Service's front end, and how does each behave with more than one instance?

## Short answer

Yes, and it fits on the app Kreacon already runs, **as long as the plan is not Free and the app runs one instance during the Screening**. Recommended:

1. **Server-Sent Events from a SvelteKit `+server.ts` endpoint** for "now playing" (and for Reactions to the player), fed by an in-process broadcaster. Send a comment heartbeat every ~30 s so the App Service front end's four-minute idle timeout never fires. Reactions go up as ordinary `POST` requests, where Ticket and rate checks already fit.
2. **A polling fallback built into the same client** (`GET /screening/now` every 2 s) for phones whose SSE stream stalls, and as the safety net if App Service turns out to buffer the stream. The state is one tiny JSON object, so this is cheap.
3. **Verify with a spike on the real app before building**, because whether the Linux front end streams `text/event-stream` unbuffered is not documented anywhere official (community reports conflict).
4. If the app ever runs more than one instance, add a **Postgres `LISTEN`/`NOTIFY` backplane** (Postgres is already there) rather than relying on ARR affinity. If the spike shows buffering, or the team wants no long-lived connections on App Service at all, move fan-out to **Azure Web PubSub Standard, 1 unit** (about **$1.61 per day** it exists; the Free tier's 20 connections is too small).

WebSockets also work (always on for Linux, ~50k per instance on Basic and up) but add a custom server around `adapter-node`, because SvelteKit has no WebSocket API; they are only worth it if Reactions need sub-100 ms round-trips, which they do not.

## Repo facts that constrain the answer

- **Hosting:** `vite.config.ts` uses `@sveltejs/adapter-node` (v6.0.7, SvelteKit 3.5.2); `.github/workflows/deploy.yml` zips the build and deploys it with `azure/webapps-deploy@v3` to `kreacon-beaconapp`, slot `Production`. The workflow is titled "kreacon-dev" and the Azure resource group is `kreacon-dev`.
- **Plan tier: not discoverable.** Nothing in the repo names the App Service plan or SKU (no Bicep, Terraform or ARM files), and `az webapp list` with the available account fails with `AuthorizationFailed` on `Microsoft.Web/sites/read` in resource group `kreacon-dev`. Someone with access should run `az webapp show -g kreacon-dev -n kreacon-beaconapp --query appServicePlanId` and then `az appservice plan show --ids <id> --query "{sku:sku.name,workers:sku.capacity}"`. **If it is Free (F1), WebSockets are capped at 5** (below), and the Screening should not run on it.
- **No realtime code exists.** No `EventSource`, `text/event-stream` or `WebSocket` in `src/`; no `ws` or `socket.io` dependency.
- **Postgres is already a dependency** (`postgres` and `pg` drivers, Drizzle), so `LISTEN`/`NOTIFY` is available without new infrastructure.
- **Map decisions that shape this:** the player runs in Chrome on the venue PC and "playback never waits on the network" ([#280](https://github.com/thejoltjoker/kreacon/issues/280)), so publishing "now playing" must be fire-and-forget from the player; voters on the event network all leave through `158.174.191.112/29` ([#276](https://github.com/thejoltjoker/kreacon/issues/276)), so a few hundred connections arrive from a handful of IPs.

## App Service facts that apply to every option

- **Request/idle timeout.** "Azure Load Balancer has a default idle timeout setting of four minutes ... App Service returns a timeout to the client if your application doesn't return a response within approximately 240 seconds (230 seconds on a Windows app, 240 seconds on a Linux app)." The documented fix is background work, not a setting; no official page offers a way to raise it ([Web request times out in Azure App Service](https://learn.microsoft.com/en-us/troubleshoot/azure/app-service/web-request-times-out-app-service)). For a long-lived stream the practical rule is: send something more often than every four minutes.
- **WebSockets on Linux.** "WebSockets are supported on Linux apps. The `webSocketsEnabled` ARM setting doesn't apply to Linux apps since WebSockets are always enabled for Linux." On Free plans: "You can have up to five WebSocket connections. Exceeding this limit results in an HTTP 429" ([App Service on Linux FAQ](https://learn.microsoft.com/en-us/troubleshoot/azure/app-service/faqs-app-service-linux-new)). For Node: "disable `perMessageDeflate` in your server-side Node.js code" (same page).
- **WebSocket limits per instance** ([App Service limits](https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/azure-subscription-service-limits#azure-app-service-limits)):

  |                                   | Free     | Shared   | Basic | Standard  | Premium v1 to v4       |
  | --------------------------------- | -------- | -------- | ----- | --------- | ---------------------- |
  | WebSockets per instance (Linux)   | 5        | N/A      | ~50K  | ~50K      | ~50K                   |
  | WebSockets per instance (Windows) | 5        | 35       | 350   | Unlimited | Unlimited              |
  | Max instances                     | 1 shared | 1 shared | 3     | 10        | 20 (v1), 30 (v2 to v4) |

- **ARR affinity.** "Session affinity: In a multiple-instance deployment, ensure that the client is routed to the same instance for the life of the session" ([Configure an App Service app](https://learn.microsoft.com/en-us/azure/app-service/configure-common)). It is "On by default" for manual scale-out and should be disabled for automatic scaling ([Automatic scaling](https://learn.microsoft.com/en-us/azure/app-service/manage-automatic-scaling)). Affinity pins a _client_ to an instance; it does **not** make a broadcast from the player's instance reach phones held by another instance. That needs a backplane or an external service.
- **Always On.** With it off (default) "the app is unloaded after 20 minutes without any incoming requests" ([Configure an App Service app](https://learn.microsoft.com/en-us/azure/app-service/configure-common)). Open streams count as traffic during the show, but turn it on (or warm the app) before doors open so the first phones do not hit a cold start.
- **Plan prices** (Azure Retail Prices API, West Europe, Linux, pay-as-you-go, `prices.azure.com`): B1 $0.018/h, B2 $0.036/h, S1 $0.095/h, P0v3 $0.089/h, F1 free.

## Options

### A. Server-Sent Events from the app

How: a `GET /screening/[id]/live` `+server.ts` returns `new Response(readableStream, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'x-accel-buffering': 'no' } })`. An in-process broadcaster (a `Set` of stream controllers) writes `data: {...}` on each change and `: ping` every ~30 s. The player `POST`s state changes; phones `POST` Reactions; the player itself subscribes to a Reactions stream.

- **SvelteKit support:** documented. "The first argument to `Response` can be a `ReadableStream`, making it possible to stream large amounts of data or create server-sent events (unless deploying to platforms that buffer responses, like AWS Lambda)" ([SvelteKit: Routing, +server](https://svelte.dev/docs/kit/routing#server)). adapter-node adds no compression by default; if compression is ever added it must be `@polka/compression`, because "SvelteKit streams responses and the more popular `compression` package does not support streaming" ([adapter-node](https://svelte.dev/docs/kit/adapter-node)).
- **Behind App Service:** the four-minute idle timeout is avoided by the heartbeat; headers go out at once, so the "no response within 240 s" case does not apply. **Buffering is the open risk:** there is no official Microsoft statement either way for App Service Linux. Microsoft Q&A has reports of SSE arriving only when the response ends on Linux containers ([Q&A 1434500](https://learn.microsoft.com/es-es/answers/questions/1434500/server-sent-events-not-working-in-app-service-(lin), [Q&A 1692967](https://learn.microsoft.com/en-us/answers/questions/1692967/fastapi-sse-working-locally-but-not-in-azure-web-a)) and the opposite complaint, SSE connections staying open for hours ([Q&A 1344368](https://learn.microsoft.com/en-us/answers/questions/1344368/azure-app-service-not-closing-keep-alive-connectio)). These are unverified community reports; a 10-minute spike on `kreacon-beaconapp` settles it.
- **Connection limits:** SSE is plain HTTP, so the WebSocket caps above do not apply; a few hundred open responses is light for Node. With HTTP/1.1 a browser allows only six connections per host, which matters only if a phone opens several tabs; enabling HTTP 2.0 in App Service general settings removes that ([Configure an App Service app](https://learn.microsoft.com/en-us/azure/app-service/configure-common)).
- **Reconnects:** `EventSource` reconnects by itself and sends `Last-Event-ID`; since "now playing" is a single current state, the server just sends the current state on connect.
- **Multi-instance:** in-process fan-out only reaches phones on the same instance as the player's `POST`. Fix with Postgres: each instance holds one dedicated `LISTEN screening` connection and re-broadcasts locally; the player's `POST` does `NOTIFY`. `NOTIFY` reaches "each client application that has previously executed `LISTEN`", is delivered on commit, in commit order, with a payload "shorter than 8000 bytes" in the default configuration ([PostgreSQL: NOTIFY](https://www.postgresql.org/docs/current/sql-notify.html)). The listener needs its own session connection, not a transaction-pooled one.
- **Cost:** nothing beyond the current plan.

### B. WebSockets from the app

How: wrap adapter-node's `handler.js` in a custom Node server and attach `ws` to its `upgrade` event. adapter-node documents the `handler.js` entry for exactly this ("can be mounted in frameworks such as Express"), but then `PORT`/`HOST` handling is the custom server's job ([adapter-node](https://svelte.dev/docs/kit/adapter-node)). SvelteKit has no WebSocket API of its own; its docs mention WebSockets only as something an adapter author may handle in `setResponse` ([SvelteKit: Writing adapters](https://svelte.dev/docs/kit/writing-adapters)). Dev mode needs a Vite plugin to attach the same handler.

- **Behind App Service:** always enabled on Linux; ~50K per instance on Basic and up, **5 on Free** ([limits](https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/azure-subscription-service-limits#azure-app-service-limits), [Linux FAQ](https://learn.microsoft.com/en-us/troubleshoot/azure/app-service/faqs-app-service-linux-new)). Use protocol ping/pong under four minutes; disable `perMessageDeflate`.
- **Multi-instance:** same problem and same Postgres fix as SSE.
- **What it buys:** bidirectional Reactions on one socket. Reactions are low-rate and fine as `POST`s, so the extra server code is not earned here.
- **Cost:** nothing beyond the plan, plus a custom server to maintain.

### C. Azure Web PubSub (or Azure SignalR Service)

How: Kreacon's server publishes "now playing" to a Web PubSub hub/group with the `@azure/web-pubsub` SDK; phones and the player connect by WebSocket to Web PubSub with a short-lived client URL issued by Kreacon. Reactions still `POST` to Kreacon (so Ticket checks stay server-side), which publishes them to a player-only group. No long-lived connections touch App Service, and instance count stops mattering.

- **Tiers** ([Web PubSub pricing](https://azure.microsoft.com/en-us/pricing/details/web-pubsub/)): Free 20 concurrent connections, 20,000 messages/day, no SLA; Standard and Premium 1,000 connections per unit, first 1,000,000 messages per unit per day included, SLA 99.9 % / 99.95 %. **Free is too small for a few hundred phones.**
- **Prices** (Azure Retail Prices API, West Europe; the pricing page renders prices client-side): Standard unit **$1.61/day**, Premium unit $2.00/day, extra messages $1.00 per million. Units are "counted based on the number of units and the usage time in seconds, and billed daily" ([billing model](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/concept-billing-model)), so a resource created for the event week costs about $11; left running all year, about $590.
- **Message counting:** "the size of outbound traffic (bytes) in 2-KB increments"; "Only the outbound traffic is counted for billing" (broadcasts to receivers, upstream webhooks, live trace) ([billing model](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/concept-billing-model)). A 35-minute Screening with ~120 "now playing" changes to 400 phones is ~48,000 messages, plus Reactions to one player; well inside the 1M included.
- **SignalR Service:** same unit model, limits and prices ([SignalR pricing](https://azure.microsoft.com/en-us/pricing/details/signalr-service/), same Retail API meters). Microsoft positions it for apps "already using ASP.NET or ASP.NET Core SignalR" and Web PubSub for generic WebSocket publish-subscribe ([Web PubSub FAQ](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/resource-faq)); for a Node app, Web PubSub is the fit.
- **Costs beyond money:** a new Azure resource and connection string, an SDK, a negotiate endpoint, and a dependency on one more service during the show.

### D. Plain polling

How: phones `GET /screening/[id]/now` every 1 to 2 s; the response is a few hundred bytes served from an in-memory copy of the state (not a DB query per request), with `cache-control: no-store`.

- **Load:** 400 phones at a 2 s interval is ~200 requests/s; at 1 s, ~400/s. Each is tiny, but every one passes the App Service front end and SvelteKit's `handle` hook (session lookup included, unless the endpoint skips it). This is an estimate, not a measurement; a short load test against the real plan would confirm headroom.
- **Latency:** average delay is half the interval plus a round trip, so a 2 s poll meets "within a second or two" on average, not at worst.
- **Behind App Service:** no long-lived connections, so no timeout, buffering or WebSocket-cap questions.
- **Multi-instance:** works only if the state lives somewhere shared (the database, read on change and cached briefly), since an in-memory copy is per instance.
- **Cost:** nothing beyond the plan, but the most requests of any option.

## Comparison

|                        | SSE (A)                                  | WebSockets (B)                   | Web PubSub (C)                            | Polling (D)        |
| ---------------------- | ---------------------------------------- | -------------------------------- | ----------------------------------------- | ------------------ |
| Latency                | ~instant                                 | ~instant                         | ~instant                                  | half the interval  |
| New code               | one endpoint + broadcaster               | custom server + Vite plugin      | SDK + negotiate endpoint + Azure resource | one endpoint       |
| Works on Free plan     | yes (no WS cap)                          | no (5 connections)               | yes                                       | yes                |
| App Service risk       | buffering undocumented; heartbeat needed | ping needed                      | none (not on App Service)                 | none               |
| More than one instance | needs Postgres `LISTEN`/`NOTIFY`         | needs Postgres `LISTEN`/`NOTIFY` | works                                     | needs shared state |
| Extra cost             | none                                     | none                             | ~$1.61/day per unit                       | none               |

## Recommendation

Build **SSE with a polling fallback** on the existing app, single instance during the Screening, after a spike confirms the stream is not buffered on `kreacon-beaconapp`. Keep the transport behind one small client module (`subscribe(screeningId, onState)`) so swapping SSE for Web PubSub later touches one file. Move to **Web PubSub Standard (1 unit)** only if the spike shows buffering, or if the app must scale out and a Postgres listener is unwanted. Confirm the plan tier first: on Free, keep away from WebSockets and expect tight quotas.

## Open questions

- What App Service plan and instance count does `kreacon-beaconapp` run on? (Needs someone with `Microsoft.Web/sites/read` on `kreacon-dev`.)
- Does App Service Linux stream `text/event-stream` from Node unbuffered? (Spike: an endpoint that writes one event per second, watched with `curl -N` from outside.)
- Is anything else in front of the app (Front Door, Application Gateway, a CDN)? Each has its own buffering and idle timeouts. Nothing in the repo suggests one.
