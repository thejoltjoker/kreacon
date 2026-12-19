# How can a Screening be rendered to one video file?

Research for [#270](https://github.com/thejoltjoker/kreacon/issues/270), part of the Screening map [#266](https://github.com/thejoltjoker/kreacon/issues/266). Researched 2026-12-19.

## Question

What are the options for rendering a Screening into a single video file, the way the 2026 Resolve export was (1920×768, 25 fps, ~33 min: title cards, an entry card with QR over a blurred copy of the image, the Entry with a QR + ID in the margin, music under stills), and what does each cost?

## Short answer

Use a **hybrid**: capture each static card **once** as a PNG with headless Chromium (Playwright, already in the repo) from the existing Svelte card pages, then assemble the whole Screening with an **ffmpeg** filter graph that normalises every Entry to 1920×768 @ 25 fps, overlays the margin QR, lays music under stills and draws a visualisation for audio-only Entries. Because Kreacon itself plans the sequence and knows every segment's duration before rendering, it can emit an exact **timecode map** (and embed it as chapters). Run it as an **Admin's local CLI** first; on the current Azure App Service it needs a background worker, not a request handler. Remotion is a poor fit (React-only, so the Svelte cards cannot be reused, and it requires a paid licence once the organisation exceeds three people). Frame-by-frame headless-browser recording is only worth it if the cards become animated.

## Repo facts that constrain the answer

- **Hosting is Azure App Service, Node.** `vite.config.ts` uses `@sveltejs/adapter-node`; `.github/workflows/deploy.yml` zips the build and deploys with `azure/webapps-deploy@v3` to the app `kreacon-beaconapp`. There is no Dockerfile; `docker-compose.yml` only runs Postgres locally. Media lives in Azure Blob Storage (`AZURE_STORAGE_ACCOUNT_*` secrets).
- **The card pages are static.** `src/routes/(app)/entries/[id]/cover/+page.svelte` is a full-viewport (`h-screen w-screen`) layout: QR (generated client-side with `qrcode` in `onMount`), title, author and Category over the Entry's Media blurred with CSS `blur-[25px]` at 25 % opacity. `/entries/[id]/qr` is the margin QR. Nothing animates, so one screenshot per card is a lossless capture. A capture must wait for the QR `<img>` to load, since it is set after mount.
- **Playwright is already a dependency** (v1.66 in the lockfile; `postinstall` runs `npx playwright install --with-deps chromium`).
- **Media types** (`src/lib/types/mediaTypes.ts`): `image` (png, jpeg, gif, bmp, webp), `video` (mp4, mov, mpg/mpeg), `audio` (mp3, wav), `archive`. ffmpeg demuxes all the image, video and audio formats listed.

## Options

### A. ffmpeg filter-graph pipeline (with cards captured once by Playwright)

How: Kreacon (or a CLI calling Kreacon's API) builds the ordered Screening plan, downloads Media, screenshots each card page at a 1920×768 viewport, renders one normalised segment per plan item, and concatenates them.

- **Reuses the Svelte cards:** yes, as one PNG per card via Playwright `page.screenshot`. The blurred-background card can also be built natively in ffmpeg (`scale`/`crop` + `gblur` + `overlay`) if the cards ever need the Entry's own frames behind them.
- **Mixed frame rates (24/25/28/59.94):** the `fps` filter "convert[s] the video to specified constant frame rate by duplicating or dropping frames as necessary" ([ffmpeg-filters: fps](https://ffmpeg.org/ffmpeg-filters.html#fps)). Normalise every segment with `fps=25,scale=…:force_original_aspect_ratio=decrease,pad=1920:768`. This must be explicit: the `concat` filter says "other settings, such as resolution, must be converted explicitly by the user" and "different frame rates are acceptable but will result in variable frame rate at output" ([ffmpeg-filters: concat](https://ffmpeg.org/ffmpeg-filters.html#concat)); `xfade` requires both inputs to "be constant frame-rate and have the same resolution, pixel format, frame rate and timebase" ([xfade](https://ffmpeg.org/ffmpeg-filters.html#xfade)). 59.94 → 25 drops frames; motion looks the same as Resolve's default conform without optical flow.
- **Audio-only Entries:** `showcqt` (musical-scale spectrum, default 1920×1080, settable `size` and `fps`) and `showwaves` "convert input audio to a video output" ([showcqt](https://ffmpeg.org/ffmpeg-filters.html#showcqt), [showwaves](https://ffmpeg.org/ffmpeg-filters.html#showwaves)), and can be overlaid on the Preview or a blurred Preview. A "pixel-art visualisation in Kreacon colours" would be a custom look: either a styled `showcqt`/`showfreqs` or a Svelte page captured frame by frame (option C) for those segments only.
- **Music beds under stills:** loop the Admin's music with `-stream_loop` / `aloop`, cut it to the still block's length, fade with `afade`/`acrossfade`, and mix with `amix` ("mixes multiple audio inputs into a single output", [amix](https://ffmpeg.org/ffmpeg-filters.html#amix)); `sidechaincompress` can duck the bed under a voice-over ([sidechaincompress](https://ffmpeg.org/ffmpeg-filters.html#sidechaincompress)).
- **Margin QR during the Entry:** `overlay` of the `/qr` PNG at a fixed position.
- **Timecode map:** yes, and exact. Kreacon decides every segment's duration (still duration from configuration, video/audio duration from `ffprobe`), so the map is computed _before_ rendering, then optionally written into the file as chapters with an `FFMETADATA` file ([ffmpeg-formats: metadata](https://ffmpeg.org/ffmpeg-formats.html#metadata)). Since every segment is conformed to 25 fps, frame-accurate in-points are `round(t × 25)`.
- **Render time:** measured on an Apple M1 Max (10 cores), ffmpeg 9.1, libx264 `-preset medium -crf 18`:

  | Segment                                                   | Wall time | Speed vs real time | CPU-seconds per output second |
  | --------------------------------------------------------- | --------- | ------------------ | ----------------------------- |
  | 60 s 1080p 59.94 fps video → 1920×768 25 fps + QR overlay | 8.1 s     | 7.4×               | 0.8                           |
  | 20 s still with per-frame `gblur` background              | 5.1 s     | 3.9×               | 1.3                           |
  | 60 s audio → `showcqt` 1920×768 25 fps                    | 3.1 s     | 19×                | 0.25                          |

  A ~35 min (2,100 s) Screening is therefore roughly **5–10 min** on a modern laptop and about **30–45 CPU-minutes** in total, i.e. 30–60 min on a 1–2 vCPU cloud worker. Stills get cheaper still if the blurred card is a pre-rendered PNG (the Playwright capture) rather than blurred per frame. Segments are independent, so they can be rendered in parallel and the final join is a stream copy.

- **Where it runs:** anywhere ffmpeg runs. Locally: an Admin CLI (`npx kreacon-screening render <event>`) that pulls the plan and Media from Kreacon's API. On Azure: **not** inside a request handler. App Service "returns a timeout to the client if your application doesn't return a response within approximately 240 seconds (230 seconds on a Windows app, 240 seconds on a Linux app)" and Microsoft's resolution is "If your web app requires background processing, use Azure WebJobs" ([Web request times out in App Service](https://learn.microsoft.com/en-us/troubleshoot/azure/app-service/web-request-times-out-app-service)). An Azure Container Apps **job** (Manual trigger, `replicaTimeout` in seconds, "tasks that start, run for a finite duration, and stop") is the cleaner fit for a container with ffmpeg + Chromium ([Jobs in Azure Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/jobs)); that page also warns that platform maintenance can interrupt long replicas, so set a retry limit of at least 1. Output goes to Blob Storage.
- **Licensing/cost:** ffmpeg is LGPL 2.1+, but builds that include libx264 are GPL ([ffmpeg legal](https://ffmpeg.org/legal.html)). Running it as a separate process (not linking it into Kreacon) and not distributing it keeps this a non-issue for Kreacon's own licence. Cost is compute only.

### B. Remotion

How: write the Screening as a React composition; `renderMedia()` in Node drives a headless Chrome ("`chromeMode` defaults to `headless-shell`") frame by frame and stitches with ffmpeg, with an `onProgress` callback ([renderMedia](https://www.remotion.dev/docs/renderer/render-media)). A composition is defined by "width, height, duration in frames, and frames per second" ([fundamentals](https://www.remotion.dev/docs/the-fundamentals)).

- **Reuses the Svelte cards:** no. Remotion components are React; the cards would be rewritten (or embedded as pre-captured PNGs, at which point Remotion adds little over option A).
- **Mixed frame rates:** the composition has one fps; `<OffthreadVideo>` "extracts the exact frame from the video" for each composition frame "outside the browser using FFmpeg" ([OffthreadVideo](https://www.remotion.dev/docs/offthreadvideo)), which effectively resamples to 25 fps.
- **Audio-only Entries:** `visualizeAudio()` from `@remotion/media-utils` processes audio data "for displaying as bars" ([visualizeAudio](https://www.remotion.dev/docs/visualize-audio)), so a pixel-art visualiser in Kreacon colours is easy to style.
- **Music beds:** `<Audio>` with volume curves; straightforward.
- **Timecode map:** yes, since `<Sequence from durationInFrames>` positions are known up front.
- **Render time:** every one of ~52,500 frames (35 min × 25 fps) is a browser screenshot plus video frame extraction. Remotion's own guidance: "Video rendering is one of the most heavy workloads", "Higher resolutions will make the render slower", cloud instances without a GPU "may take a long time to render" GPU effects such as blur, and it "aims to at least perform similarly than traditional video editing programs" ([performance](https://www.remotion.dev/docs/performance)). A rough local measurement of headless Chromium (Playwright, one tab, simple page at 1920×768, JPEG) gave ~58 screenshots/s, i.e. ~15 min for 52,500 frames before any video decoding or encoding; expect tens of minutes locally and hours on a small cloud worker. Benchmark with `npx remotion benchmark` if pursued.
- **Where it runs:** Node + Chrome; same Azure constraints as option A (background job, not App Service request). Remotion's managed serverless renderer targets AWS Lambda, which Kreacon does not use.
- **Licensing/cost:** Remotion is "free to use for individuals and companies up to three people"; otherwise a Company License is "Required if you do not qualify for the Free License" ("Remotion for Creators … $25/mo per seat", "Remotion for Automators … $0.01 per render, $100/mo minimum") ([remotion.dev/license](https://www.remotion.dev/license)). Whether Beacon/Kreacon qualifies for the free tier needs checking; the page does not mention non-profits.

### C. Headless-browser recording of a Svelte "Screening player" page

How: build the Screening as a Svelte page and record it.

- **Real-time screencast** (Playwright `recordVideo`, Puppeteer `page.screencast`): Playwright's video "defaults to the viewport size scaled down to fit 800x800" and exposes no frame-rate option ([Playwright videos](https://playwright.dev/docs/videos)); Puppeteer's `screencast()` is marked obsolete in favour of `Page.record()`, records WebM/VP9 at 30 FPS, and "You must have ffmpeg installed" ([Puppeteer Page.screencast](https://pptr.dev/api/puppeteer.page.screencast)). Real-time capture drops frames under load, is not 25 fps, and takes the full 35 min. Not suitable for a master file.
- **Deterministic frame-by-frame capture** (advance a virtual clock, screenshot each frame, pipe into ffmpeg): this is what Remotion does internally, done by hand. Reuses Svelte directly, but videos inside the page must be seeked frame-accurately (`<video>` seeking is not frame-exact across codecs), so in practice the video frames still come from ffmpeg. Render time as option B.
- **Timecode map:** yes, from the player's own plan.
- **Verdict:** worthwhile only if the cards themselves animate. For static cards, one screenshot per card (option A) gives the same pixels.

## Comparison

| Concern                     | A. ffmpeg + card PNGs              | B. Remotion                    | C. Browser recording      |
| --------------------------- | ---------------------------------- | ------------------------------ | ------------------------- |
| Reuses Svelte cards         | Yes (one screenshot per card)      | No (React rewrite)             | Yes                       |
| 35 min render, laptop       | ~5–10 min                          | Tens of minutes (estimate)     | 35 min real time, or as B |
| Runs on current App Service | Only as a background job/WebJob    | Same                           | Same                      |
| Mixed fps → 25              | `fps` filter, explicit             | Implicit via OffthreadVideo    | Real-time: drops frames   |
| Audio-only Entries          | `showcqt`/`showwaves` over Preview | `visualizeAudio`, fully styled | Any Svelte visualiser     |
| Music under stills          | `aloop` + `amix` + fades           | `<Audio>` with volume          | Web Audio, real time      |
| Timecode map                | Exact, computed before render      | Exact                          | Exact                     |
| Licence                     | LGPL/GPL tool, run as process      | Paid above three people        | Apache-2.0 (Playwright)   |

## Recommendation

1. **Option A**, packaged as an **Admin CLI** first: Kreacon owns the Screening plan (order, seed, durations) and exposes it plus the card URLs; the CLI captures cards with Playwright, renders normalised 1920×768/25 fps segments with ffmpeg, concatenates, and writes `screening.mp4` plus `screening.timecodes.json` (Entry id, Category, in/out in seconds and frames). The same code can later run as an Azure Container Apps job triggered from an admin page, writing to Blob Storage, without changing the pipeline.
2. Make the **plan** (not the renderer) the source of truth for the timecode map, so the companion's "now playing" works identically for a pre-render (map + playback clock) and a live player (player state).
3. Skip Remotion unless animated, React-authored graphics become a goal; the licence and the card rewrite cost more than they give.

## Open questions

- Does the 2026 look need any **animation** (transitions, animated title cards, pixel-art visualiser)? If yes, those segments alone could use frame-by-frame browser capture (option C) and be concatenated like any other segment.
- **Archive Entries** with a pre-recorded video slot in as normal video segments; a live show-and-tell pause cannot exist in a single file and would need a separate file or a hold card.
- Which **delivery codec/container** the venue playback machine wants (H.264 MP4 vs ProRes MOV as in 2026).
- Whether the companion syncs to a pre-render via an operator pressing "start" (map + clock) or via the playback software reporting its position.
