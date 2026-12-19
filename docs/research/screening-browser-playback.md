# Screening: which Entry media formats play reliably in a browser?

Research for [#269](https://github.com/thejoltjoker/kreacon/issues/269), part of the **Screening** map ([#266](https://github.com/thejoltjoker/kreacon/issues/266)). Researched 2026-12-19.

## Answer

- **H.264/AAC in `.mp4`, MP3, 16-bit PCM WAV and every accepted image type play natively in Chrome, Safari and Firefox on desktop.** All real 2026 Entries are in these formats.
- **H.264/AAC in `.mov` plays in all three in practice**, but only Safari officially supports `video/quicktime`. Chrome plays it because it sniffs the container. `canPlayType('video/quicktime')` returns `""` in Chrome, so don't use it as a gate.
- **`.mpg`/`.mpeg` (MPEG-1/2 program stream) does not play in Chrome or Firefox.** It would need transcoding. No 2026 Entry used it.
- **Autoplay with sound is blocked by default in all three browsers.** A venue page can get around it with one operator click to start the session, or by configuring the kiosk browser (Chrome `AutoplayAllowed` policy, Safari per-site "Allow All Auto-Play", Firefox per-site "Allow Audio and Video").
- **Preloading:** `preload="auto"` on a hidden second `<video>` buffers about the first 10 s in Chrome (2–50 MiB), which is enough for a clean cut to the next Entry. It does **not** cache the whole file, so it gives no protection against the network dropping mid-Entry.
- **Streaming from Azure Blob URLs:** bitrates are at most ~10 Mbit/s, and Azure serves HTTP range requests. The weak link is the venue's internet uplink, not the format.
- **Recommendation:** upload-time transcoding is **not needed** for the formats people actually submit. Add a cheap upload-time **validation/normalisation** step instead (ffprobe; remux `.mov` → `.mp4` with `-movflags +faststart`, no re-encode; reject or transcode the rare outlier such as `.mpg`, HEVC or ProRes). For resilience, a live player should **pre-cache every Entry locally before the show** rather than stream live from Azure.

## What Kreacon accepts and stores (repo facts)

- Accepted types: `src/lib/types/mediaTypes.ts`. Video `video/mp4`, `video/quicktime`, `video/mpeg` (`mp4`, `mov`, `mpg`, `mpeg`); audio `audio/mpeg`, `audio/wav`; image `png`, `jpeg`, `gif`, `bmp`, `webp`.
- Entry files go straight from the browser to Azure Blob Storage. `src/lib/services/upload.ts` does a `PUT` to a SAS URL from `src/routes/api/uploads/get-url/+server.ts`, with `Content-Type: file.type` (the browser's guess from the extension). The DB `file.url` (`src/lib/server/db/schema/file.ts`) is the SAS URL without its query string, i.e. a plain public blob URL on `stokreacon.blob.core.windows.net`. Containers are created with `access: 'blob'` (anonymous read) in `src/lib/server/azure/storage.ts`.
- No `Cache-Control` is set on uploaded blobs, so browser caching is heuristic.
- There is no transcoding in the upload path today. `src/lib/server/services/bitmovin.ts` is an unused sample VOD workflow (H.264 → DASH); nothing calls it.

## The real 2026 Entries (ffprobe, `kreacon/entries/`)

| Entry file                      | Container / brand | Video                                         | Audio                        | Size / bitrate      | `moov` position            |
| ------------------------------- | ----------------- | --------------------------------------------- | ---------------------------- | ------------------- | -------------------------- |
| wild/…img_1292.mov              | MOV (`qt  `)      | H.264 Baseline L3.1, 854×480, 28 fps, yuv420p | AAC-LC 44.1 kHz stereo       | 9.9 MB, 1.9 Mbit/s  | before `mdat` (fast start) |
| stopMotion/…lego_8_bit_trip.mp4 | MP4 (`mp42`)      | H.264 Main L4.0, 1920×1080, 24 fps            | AAC-LC 48 kHz                | 242 MB, 9.1 Mbit/s  | **after** `mdat`           |
| wild/…t2_20_years.mp4           | MP4 (`mp42`)      | H.264 Main L4.0, 1920×1080, 25 fps            | AAC-LC 48 kHz                | 210 MB, 5.7 Mbit/s  | **after** `mdat`           |
| wild/…dhw18_day02.mp4           | MP4 (`mp42`)      | H.264 Main L4.1, 1280×720, 59.94 fps          | AAC-LC 48 kHz                | 269 MB, 10.1 Mbit/s | before `mdat`              |
| prerenderedMusic ×2             | MP3               | —                                             | MP3 44.1 kHz, 256–320 kbit/s | 7–9 MB              | —                          |
| trackedMusic                    | MP3               | —                                             | MP3 48 kHz, 320 kbit/s       | 8 MB                | —                          |
| prerenderedMusic                | WAV               | —                                             | PCM s16le 48 kHz mono        | 3.5 MB              | —                          |
| trackedMusic                    | WAV               | —                                             | PCM s16le 44.1 kHz stereo    | 42 MB               | —                          |

Every 2026 video is H.264 8-bit 4:2:0 with AAC-LC. That is the most widely supported web video combination. No `.mpg`, HEVC, ProRes or 10-bit files were submitted. The other 2026 files are images (png, jpg, webp) and one zip archive.

## Per-format support

| Format                    | Chrome / Edge                 | Safari (macOS)                        | Firefox                                              | Notes                                                                                                                                                                 |
| ------------------------- | ----------------------------- | ------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MP4, H.264 + AAC          | Yes                           | Yes                                   | Yes (uses the OS decoder)                            | MDN: MP4 "All browsers"; "Firefox support for H.264 relies upon the operating system's media infrastructure, so it is available as long as the OS supports it." [1]   |
| MOV, H.264 + AAC          | Plays (sniffed as MP4 family) | Yes (native)                          | Plays (`video/quicktime` handled by the MP4 decoder) | See below                                                                                                                                                             |
| MPG/MPEG (MPEG-1/2 PS)    | **No**                        | No primary source found; treat as no  | **No**                                               | MDN lists MPEG-1/2 video codecs as "No" [1]; Chromium has no MPEG-PS/TS demuxer [3]                                                                                   |
| MP3                       | Yes                           | Yes                                   | Yes                                                  | Chromium registers `audio/mpeg` [2]; MDN [1]                                                                                                                          |
| WAV (LPCM)                | Yes                           | Yes                                   | Yes                                                  | Chromium registers `audio/wav` with PCM [2]; Firefox `WaveDecoder` handles `audio/wav`, `audio/x-wav`, `audio/wave` [5]; MDN: LPCM "Yes", other WAV codecs sparse [1] |
| PNG, JPEG, GIF, BMP, WebP | Yes                           | Yes (WebP needs Safari 14 + macOS 11) | Yes                                                  | MDN: "All versions of Chrome, Edge, Firefox, Opera, and Safari" [6]                                                                                                   |

### The `.mov` pitfall

- MDN describes QuickTime as supported by "only older versions of Safari, plus other browsers that supported Apple's QuickTime plugin" and lists it under Safari only [1].
- **Chrome:** `video/quicktime` is not in the playable-MIME table of `media/base/mime_util_internal.cc` [2], so `canPlayType('video/quicktime')` returns `""`. For `<video src>`, Chrome sniffs the bytes instead. FFmpeg's `mov` demuxer, which covers mov/mp4/m4a/3gp, is on Chrome's demuxer allowlist (`"ogg,matroska,wav,flac,mp3,mov"` + `aac`), and Chrome maps it to `kContainerMOV` "QuickTime / MOV / MPEG4" [3]. A `.mov` holding H.264/AAC therefore plays. A `.mov` holding ProRes, HEVC (platform-dependent), DV or another QuickTime-only codec does not.
- **Firefox:** `MP4Decoder::IsSupportedType` accepts `video/quicktime` alongside `video/mp4` and `video/x-m4v` [4], so H.264/AAC in `.mov` plays.
- **Practical rule:** what matters is the codecs inside the `.mov`, not the extension. Probe the codecs at upload time. Remuxing to `.mp4` (`ffmpeg -i in.mov -c copy -movflags +faststart out.mp4`) loses nothing and removes the ambiguity.

### The `.mpg` pitfall

Chrome's demuxer allowlist has no `mpeg`/`mpegts` demuxer [3], and MDN marks the MPEG-1 and MPEG-2 video codecs "No" [1]. An `.mpg` Entry cannot be screened in a browser without transcoding. It's probably simplest to stop accepting `video/mpeg`, or transcode it on upload.

### Other things that can still go wrong with "supported" formats

- **`moov` at the end of the file:** two of the four 2026 videos have it there. Over HTTP the browser must first issue a range request for the end of the file before it can start. That works, because Azure and all three browsers do ranges, but it adds a round-trip and fails badly on servers without range support. `-movflags +faststart` fixes it without re-encoding.
- **Range requests are mandatory for Safari:** "HTTP servers hosting media files … must support byte-range requests" [7]. Azure Blob returns `206 Partial Content` for `Range: bytes=start-end` on all service versions. Open-ended `bytes=start-` only works with service version 2011-08-18 or newer [8]. Anonymous requests to a general-purpose account without a configured `DefaultServiceVersion` are processed with **version 2009-09-19** [9], which predates open-ended ranges. **Action:** check (or set, via Set Blob Service Properties) `DefaultServiceVersion` on `stokreacon`, and test seeking in Safari. Reaching the account from the research sandbox failed, so this is unverified.
- **Odd frame rates (28, 59.94 fps)** play fine, but no browser converts frame rates, so on a 50 or 60 Hz venue display some judder is expected. A pre-render conforms every Entry to one frame rate (2026 used 25 fps). A live player shows each Entry at its native rate. This is a visual trade-off, not a playback failure.

## Autoplay with sound on a venue page

All three browsers block unmuted autoplay by default. `play()` rejects with `NotAllowedError` when it is blocked [10][11].

- **General rule (MDN):** media may autoplay if it is muted, or "the user has interacted with the site (by clicking, tapping, pressing keys, etc.)", or the site is allowlisted (automatically or in preferences), or the Permissions Policy grants it to an iframe [11].
- **Chrome:** autoplay with sound is allowed after a user interaction with the domain, at a high Media Engagement Index (desktop), or for an installed PWA. Muted autoplay is always allowed [10]. For an unattended machine, the enterprise policy `AutoplayAllowed = true` (Windows, macOS, Linux, ChromeOS since Chrome 66) makes Chrome autoplay media. `AutoplayAllowlist` limits that to URL patterns [12]. `--autoplay-policy=no-user-gesture-required` turns the policy off, though Google presents it as a testing switch [10].
- **Safari (macOS):** an inference engine blocks media with sound "on most websites" by default. The user can allow it per site under Settings for This Website / the Websites preferences pane [13].
- **Firefox:** the default for audible media is per-site configuration (`media.autoplay.default` = 0); the user can allow a site [11].
- **Detecting the policy:** `navigator.getAutoplayPolicy('mediaelement')` returns `allowed`, `allowed-muted` or `disallowed` [11]. Browser support is limited, so also catch the `play()` rejection.
- **What this means for Kreacon:** sticky activation holds for the life of the page. One operator click on a "Start Screening" button, followed by in-page `src` swaps (no navigation), keeps sound working for the whole show in all three browsers without any browser configuration. Reloading the page needs another click, or the kiosk setting above. Media inside a cross-origin iframe needs `allow="autoplay"` [10][11].

## Preloading the next Entry for seamless transitions

- `preload` is "a mere hint"; `none | metadata | auto`, and the default differs by browser [14].
- In Chrome, `preload="auto"` buffers about **10 seconds of data ahead, clamped between 2 MiB and 50 MiB**, then stops until playback consumes it (`kMinBufferPreload`, `kMaxBufferPreload`, "Preload 10 seconds of data" in `multi_buffer_data_source.cc`) [15]. A hidden second `<video preload="auto">` with the next Entry's `src` is ready to start instantly. That is the usual double-buffer pattern: two elements, swap visibility on `ended`.
- A paused element does **not** download the whole file. If the show must survive a network drop mid-Entry, the whole file has to be fetched first: `fetch()` → `Blob` → `URL.createObjectURL`, the Cache API with a service worker that serves range requests, or simply a local copy on the playback machine.
- Still images and title cards are DOM, so they swap instantly. Gapless cuts are a layout problem, not a codec problem.

## Streaming from storage URLs on a venue network

- The heaviest 2026 Entry is ~10 Mbit/s and the total video payload was ~730 MB. On wired gigabit LAN to a local file this is trivial.
- The real risk is the path from Azure (public internet) to the venue: a LAN-party uplink shared with every attendee, possibly saturated during the show. Neither the bitrates nor Azure's per-blob throughput are the bottleneck. The uplink is, and the format cannot fix that.
- **Recommendation:** whichever player is chosen, download every Entry to the playback machine (or a venue-local cache) before the Screening starts. That also answers the map's "Venue offline / resilience" question for media. Live streaming from Azure should be a fallback only.

## Recommendation on upload-time transcoding

1. **No full transcode pipeline is needed.** Every format actually submitted in 2026 (H.264/AAC mp4/mov, MP3, PCM WAV, standard images) plays natively in all three desktop browsers.
2. **Add upload-time probing** (ffprobe or `mediainfo`): accept video only when it is H.264 (or another web-safe codec) with AAC/MP3/Opus audio in an MP4/MOV container. Flag or reject the rest.
3. **Normalise cheaply:** remux `.mov` → `.mp4` and apply `+faststart` (stream copy, seconds per file, lossless). This removes the `.mov` MIME ambiguity and the moov-at-end round-trip.
4. **Drop `video/mpeg` from accepted types**, or transcode `.mpg`/HEVC/ProRes outliers with ffmpeg (`libx264` + `aac`). The unused Bitmovin sample would be overkill for this.
5. **For live-vs-pre-render:** format support does **not** force a pre-render. A pre-render still gives you a uniform frame rate and one file to copy offline. A live player gives native frame rates, live reactions/QR state, and needs a pre-show cache plus one operator click (or a kiosk policy) for sound.

## Open questions

- Is `DefaultServiceVersion` set on the `stokreacon` storage account? If not, anonymous range handling uses 2009-09-19 semantics, and Safari seeking/progressive playback should be tested.
- Which browser/OS will drive the venue screen? Firefox on Linux needs system FFmpeg for H.264. Chrome/Edge on any desktop OS is the safest choice.

## Sources

1. MDN, "Media container formats (file types)": https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Containers
2. Chromium source, `media/base/mime_util_internal.cc` (container/codec table): https://source.chromium.org/chromium/chromium/src/+/main:media/base/mime_util_internal.cc
3. Chromium source, `media/filters/ffmpeg_glue.cc` (`kAllowedDemuxers`) and `media/base/container_names.h`: https://source.chromium.org/chromium/chromium/src/+/main:media/filters/ffmpeg_glue.cc
4. Firefox source, `dom/media/mp4/MP4Decoder.cpp`: https://searchfox.org/mozilla-central/source/dom/media/mp4/MP4Decoder.cpp
5. Firefox source, `dom/media/wave/WaveDecoder.cpp`: https://searchfox.org/mozilla-central/source/dom/media/wave/WaveDecoder.cpp
6. MDN, "Image file type and format guide": https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types
7. Apple, Safari Web Content Guide, "Creating Video" / "Configuring Your Server": https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/CreatingVideoforSafarioniPhone/CreatingVideoforSafarioniPhone.html
8. Microsoft Learn, "Specifying the range header for Blob service operations": https://learn.microsoft.com/en-us/rest/api/storageservices/specifying-the-range-header-for-blob-service-operations
9. Microsoft Learn, "Versioning for Azure Storage" (anonymous requests): https://learn.microsoft.com/en-us/rest/api/storageservices/versioning-for-the-azure-storage-services
10. Chrome for Developers, "Autoplay policy in Chrome": https://developer.chrome.com/blog/autoplay
11. MDN, "Autoplay guide for media and Web Audio APIs": https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
12. Chromium policy definition, `AutoplayAllowed.yaml`: https://source.chromium.org/chromium/chromium/src/+/main:components/policy/resources/templates/policy_definitions/Miscellaneous/AutoplayAllowed.yaml
13. WebKit blog, "Auto-Play Policy Changes for macOS": https://webkit.org/blog/7734/auto-play-policy-changes-for-macos/
14. MDN, `<video>` element, `preload` attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video
15. Chromium source, `third_party/blink/renderer/platform/media/multi_buffer_data_source.cc`: https://source.chromium.org/chromium/chromium/src/+/main:third_party/blink/renderer/platform/media/multi_buffer_data_source.cc
