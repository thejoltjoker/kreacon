# How can Kreacon tell a request comes from the event network?

Research for [#271](https://github.com/thejoltjoker/kreacon/issues/271), part of the **Screening** map [#266](https://github.com/thejoltjoker/kreacon/issues/266). Researched 2026-12-19.

## Question

A QR code shown during the **Screening** should send devices on the venue network to an instant voting page and everyone else to the normal **Entry** page. A later ticket ([#274](https://github.com/thejoltjoker/kreacon/issues/274)) decides whether event-network devices may **Vote** without being a **User**, so how easily each signal is faked matters.

## TL;DR

- Kreacon runs on **Azure App Service (Linux, built-in Node)** with `@sveltejs/adapter-node`, with **no CDN or own reverse proxy** in front. The only trustworthy client-IP signal is the one the App Service front end sets. Today the app does not read it: `event.getClientAddress()` returns the socket address of the App Service front end, not the visitor.
- **Recommended:** match the visitor's public IP (read from the App Service-set `X-Client-IP` header via `ADDRESS_HEADER`) against a per-**Event**, **Admin**-managed list of the venue's egress IPv4 addresses and IPv6 prefixes. It can't be spoofed from off-site, because the IP comes from a completed TCP/TLS connection and the front end overwrites any client-supplied value.
- **It proves "behind the venue's NAT", not "a person in the hall".** Anyone who shares that egress (guest Wi-Fi, a VPN exit, a CGNAT-shared IP, a teammate's tunnel) passes. Anyone at the venue on mobile data, iCloud Private Relay or a VPN fails. Use it to route the QR, and to gate anonymous **Votes** only if #274 accepts that boundary. It identifies a network, not a person, so it gives no one-vote-per-person guarantee.
- DNS tricks and captive-portal hints add operator work and are no harder to spoof (the `Host` header and DNS answers are client-controlled). An on-site relay is only worth it if the venue can't give a stable public IP.

## What actually reaches the app (repo facts)

| Fact                                                                                                                                                                                                                  | Source                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Adapter is `@sveltejs/adapter-node` (configured in `vite.config.ts`; there is no `svelte.config.js`).                                                                                                                 | `vite.config.ts`, `package.json`                                                                                   |
| Deployed by `azure/webapps-deploy@v3` to the App Service app `kreacon-beaconapp`. No Dockerfile; runs on the built-in Node runtime.                                                                                   | `.github/workflows/deploy.yml`                                                                                     |
| `kreacon.beaconlan.se` is a CNAME to `kreacon-beaconapp.azurewebsites.net` → `waws-prod-sec-051…swedencentral.cloudapp.azure.com` (51.12.31.26). DNS is Azure DNS. No Cloudflare/Front Door. **No AAAA record.**      | `dig` on 2026-12-19                                                                                                |
| Responses carry `ARRAffinity` cookies, which is the App Service front end (ARR).                                                                                                                                      | `curl -I https://kreacon.beaconlan.se`                                                                             |
| `swa-cli.config.json` (Static Web Apps) exists but isn't used by the deploy workflow.                                                                                                                                 | repo                                                                                                               |
| `src/hooks.server.ts` does nothing with client addresses. `getClientAddress()` is used once (logging in `api/report-error`). `entries/create` logs the raw `x-forwarded-for`, which is client-influenced (see below). | `src/hooks.server.ts`, `src/routes/api/report-error/+server.ts`, `src/routes/(app)/entries/create/+page.server.ts` |
| No `ADDRESS_HEADER` / `XFF_DEPTH` is set in the repo. App settings in Azure weren't inspected.                                                                                                                        | grep of repo                                                                                                       |

Path of a request: **device → venue NAT/firewall → internet → App Service front end (TLS termination, ARR) → Node container (`adapter-node`)**.

- App Service terminates TLS at the front end and forwards to the container over plain HTTP. The original scheme arrives in `X-Forwarded-Proto` ([Configure Node.js apps: Detect HTTPS session](https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs)).
- The front end adds a `client-ip` header (`X-Client-IP`) and "will overwrite any existing header so they cannot be spoofed for a different IP address" ([Azure/app-service-linux-docs: headers.md](https://github.com/Azure/app-service-linux-docs/blob/master/Things_You_Should_Know/headers.md); restated by a Microsoft moderator on [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/819540/documentation-on-x-client-ip-http-header)). This is a GitHub doc in Microsoft's org, not a Learn page, so treat it as first-party but lightly maintained.
- The front end also forwards `X-Forwarded-For`; App Service access restrictions can filter on it ([Access restrictions: HTTP header filtering](https://learn.microsoft.com/en-us/azure/app-service/overview-access-restrictions)). No first-party doc found states its exact format on App Service Linux (whether the client value is kept and appended, and whether the port is included). **Verify empirically** before relying on it.

### SvelteKit / adapter-node behaviour

- Without `ADDRESS_HEADER`, `getClientAddress()` returns the socket's `remoteAddress` ([adapter-node `handler.js`](https://github.com/sveltejs/kit/blob/main/packages/adapter-node/src/handler.js)). Behind App Service that is the front end, so every visitor looks the same.
- With `ADDRESS_HEADER` set, the address is read from that header. For `X-Forwarded-For`, `XFF_DEPTH` (default `1`) says how many trusted proxies sit in front, and the address is read **from the right**. The docs warn that reading the left-most entry "leaves you vulnerable to spoofing" and that "headers can easily be spoofed… you should know what you're doing before setting these" ([SvelteKit docs: adapter-node, Environment variables](https://svelte.dev/docs/kit/adapter-node)).
- RFC 7239 says the same of the standard `Forwarded` header: it "cannot be relied upon to be correct", and each proxy appends to the list ([RFC 7239 §4, §8.1](https://www.rfc-editor.org/rfc/rfc7239.html)).

**Consequence:** set the App Service app setting `ADDRESS_HEADER=x-client-ip`. This uses the single value the front end overwrites and avoids the XFF format question. Then use `event.getClientAddress()` everywhere. Before relying on it, deploy a temporary Admin-only page that echoes `getClientAddress()`, `x-client-ip` and `x-forwarded-for`, and hit it with a forged `X-Client-IP`/`X-Forwarded-For` to confirm the overwrite in this app's actual deployment.

## Options

### A. Match the venue's public egress IP against an Admin list (recommended)

How it works: an **Admin** enters the venue's public egress addresses on the **Event** (IPv4 addresses, IPv6 prefixes in CIDR form). On each request to the QR route, Kreacon compares `getClientAddress()` to the list. A match goes to the instant voting page, anything else to the **Entry** page.

Spoofing:

- **Off-site attacker:** can't choose their source IP for a completed TCP + TLS connection. With the header the front end sets, no client-supplied header wins. **Robust.**
- **Anyone sharing the venue's egress:** passes. This includes every device on the venue network (wired, guest Wi-Fi, a visitor's laptop) and any VPN or tunnel someone runs from inside the venue and later uses remotely (e.g. a WireGuard box left on the LAN). Whether that's acceptable is a decision for #274.
- **Copied link:** the routing decision is made server-side on each request, so a forwarded QR URL opened off-site falls back to the **Entry** page.

Gaps and edge cases:

- **IPv6:** Kreacon currently has **no AAAA record**, so all clients reach it over IPv4 and only the venue's IPv4 egress matters today. App Service can receive IPv6 on every Basic/Standard/Premium plan, and DNS returns AAAA only when `IPMode` is `IPv6` or `IPv4AndIPv6` ([Inbound/outbound IPs: Inbound IPv6 support](https://learn.microsoft.com/en-us/azure/app-service/overview-inbound-outbound-ips)). If someone enables it later, venue clients get per-device IPv6 addresses, often rotating privacy addresses. The list must then hold the venue's **delegated IPv6 prefix** (e.g. a /56 or /48), not single addresses. The implementation should accept CIDR for both families from the start.
- **CGNAT on the venue uplink:** if the venue's ISP puts it behind carrier-grade NAT (the venue router gets an address in `100.64.0.0/10`, the shared address space reserved for CGN, [RFC 6598](https://www.rfc-editor.org/rfc/rfc6598.html)), the public IP Kreacon sees is **shared with other ISP subscribers** and may change. That gives false positives, and the list can't be set up in advance. The operator must confirm the uplink has a public IP of its own.
- **Multiple uplinks / load balancing:** each uplink's public IP must be on the list. With per-connection load balancing a device may switch IPs between requests; that's fine as long as all are listed.
- **Dynamic IP:** if the ISP lease can change during the Event, the **Admin** must be able to edit the list live. A "use my current IP" button on the Admin page (taking `getClientAddress()` while the Admin is on the venue network) removes guesswork.
- **Devices that won't match** despite being in the hall: phones on mobile data (Wi-Fi off or weak), VPN users, and Safari users with **iCloud Private Relay**. Private Relay "replaces the user's original IP address with one assigned from the range of IP addresses used by the service" and covers Safari browsing ([Apple: Prepare your network for iCloud Private Relay](https://developer.apple.com/support/prepare-your-network-for-icloud-private-relay/)). Opening a QR on iOS usually goes to Safari. The venue can make these users fall back to their real IP by returning NXDOMAIN (or "no error no answer") for `mask.icloud.com` and `mask-h2.icloud.com`. Apple says the user is then "alerted that they need to either disable Private Relay for your network or choose another network" (same source). The fallback (normal **Entry** page) stays usable for everyone who doesn't match.
- **Kreacon's own outbound IPs are unrelated:** Azure's outbound IP set (or its absence on Premium V4) affects only Kreacon calling out, not detecting visitors ([same Azure doc](https://learn.microsoft.com/en-us/azure/app-service/overview-inbound-outbound-ips)).

What it costs to build: one per-Event list field, a CIDR matcher, one app setting (`ADDRESS_HEADER`), and a verification step. No venue hardware.

### B. Local DNS override / split-horizon

How it works: the venue's resolver answers differently for some name. Two variants:

1. **Override `kreacon.beaconlan.se`** to point at something on-site. The device still validates the TLS certificate for that name, so the on-site target needs a valid certificate for `kreacon.beaconlan.se`. In practice that means a relay (option D), not just DNS.
2. **A dedicated name** (e.g. `vote.<event domain>`) that resolves only on the venue network, or resolves to Kreacon in both places but carries a different `Host`. The server can't see which resolver the client used. All it sees is the `Host` header and the source IP. `Host` is chosen by the client, so this signal is **trivially spoofable** (`curl -H 'Host: …'` or a hosts-file entry). A name that only resolves on-site just makes off-site visitors' QR scans fail, which is worse than option A's fallback.

Also: browsers and OSes that use encrypted DNS (DoH/DoT, Android Private DNS, iCloud Private Relay's DNS) can bypass the venue resolver, so the override is not reliably seen even by honest devices. Treat this as a known behaviour of encrypted DNS, not a verified per-vendor matrix.

Verdict: adds venue DNS work and gives a **weaker** trust signal than A. Not recommended as the detection mechanism. The one useful DNS action is the Private Relay block above, which strengthens A.

### C. Captive-portal hint

The standard way for a network to tell a device about a portal is the Captive-Portal option (DHCPv4 option 114, DHCPv6 option 103, IPv6 RA option 37) carrying the URI of a captive-portal API ([RFC 8910](https://www.rfc-editor.org/rfc/rfc8910.html)). The OS reads it and may show the portal. Nothing in RFC 8910 says the device tells **third-party websites** it is on that network. The browser visiting Kreacon carries no "I'm on the venue Wi-Fi" signal.

A captive portal could still be used as a **join step**: on connect, the portal page links to Kreacon with a one-time token, and Kreacon sets a cookie. That's a separate login flow and needs a portal the operator controls. The cookie then outlives the network (it works from home afterwards) unless Kreacon also checks IP, which brings you back to A. Captive-portal mini-browsers often have isolated cookie jars, so the cookie may not reach the user's real browser. Not recommended.

### D. On-site relay or local service

How it works: a small box on the venue LAN, either (a) a reverse proxy that venue DNS points to (needs a valid certificate, e.g. a real hostname with a DNS-01 ACME certificate), or (b) a local page/service that signs a short-lived token for any LAN client, which Kreacon verifies with a shared secret.

Spoofing: the relay talks to Kreacon from the venue's egress anyway. Unless it authenticates itself to Kreacon (a secret header or mTLS), Kreacon can't tell it apart from any other venue device. With a secret, it gives the same guarantee as A ("reached via the venue LAN") plus control over who counts (e.g. only the event VLAN, not staff or guest Wi-Fi). It also adds a single point of failure during the **Screening** and something the venue operator has to run.

Verdict: only worth it if the venue **can't** give a stable, non-CGNAT public IP, or if the event must tell its own VLANs apart. Otherwise it's A with extra hardware.

## Comparison

| Option            | Off-site spoofing                  | On-site false negatives                     | Venue operator work                                            | Kreacon work                        |
| ----------------- | ---------------------------------- | ------------------------------------------- | -------------------------------------------------------------- | ----------------------------------- |
| A. Egress IP list | Hard (source IP)                   | Mobile data, VPN, Private Relay (mitigable) | Give public IPv4 (and IPv6 prefix); no CGNAT                   | List field, CIDR match, app setting |
| B. DNS override   | Trivial (`Host` header)            | Encrypted-DNS clients                       | Run/override resolver; certificate if overriding the real name | Host-based routing                  |
| C. Captive portal | Token-based; cookie leaks off-site | Isolated portal browsers                    | Run a portal                                                   | Token issue/verify flow             |
| D. On-site relay  | Hard if relay authenticates        | Same as A unless DNS-routed                 | Run a box, certificate, DNS                                    | Secret/mTLS check                   |

## Recommendation

1. Use **option A**. Set `ADDRESS_HEADER=x-client-ip` in the App Service app settings and use `event.getClientAddress()`. Never read the left-most `X-Forwarded-For` for anything trust-related. The existing `entries/create` log line should switch too.
2. Store a per-**Event** list of CIDRs (IPv4 and IPv6) that an **Admin** edits, with a "add my current IP" action. Route the QR server-side on every request; the fallback is the normal **Entry** page.
3. Verify on the live deployment, once, that a forged `X-Client-IP` and `X-Forwarded-For` don't change `getClientAddress()`.
4. For #274: this detection means "request left through the venue's NAT". It does **not** identify a person or a device. Without a **User**, any per-voter limit has to rest on something else (a device cookie, which a user can clear, or rate limits per IP, which is one IP for the whole hall). Plan for that.

## What the venue network operator must do

- Provide the venue's **public egress IPv4 address(es)**, one per uplink, and confirm the uplink is **not behind CGNAT** (the WAN interface must not hold a `100.64.0.0/10` or other private address).
- Say whether the IP is **static for the whole Event**. If not, someone on-site must update the list when it changes.
- If the venue has IPv6, give the **delegated prefix**. It's unused while Kreacon has no AAAA record, but this future-proofs the list.
- Make sure guest/visitor and staff networks leave through the same listed IPs (or deliberately not, if they shouldn't count).
- Optionally return **NXDOMAIN for `mask.icloud.com` and `mask-h2.icloud.com`** so iPhone/Mac users with Private Relay fall back to the venue IP.
- Make sure Wi-Fi coverage in the Screening room is good enough that phones don't fall back to mobile data.

## Open questions

- Does the BeaconLAN venue uplink have a static, non-CGNAT public IPv4, and how many uplinks are there?
- Exact `X-Forwarded-For` format on this App Service (port included? client value kept?). Settled by the verification step above; matters only if `X-Client-IP` is ever not available.
- #274 needs to decide what limits anonymous voting per person, since the network signal can't.

## Sources

- SvelteKit docs, adapter-node environment variables (`ADDRESS_HEADER`, `XFF_DEPTH`): <https://svelte.dev/docs/kit/adapter-node>
- adapter-node `handler.js` source: <https://github.com/sveltejs/kit/blob/main/packages/adapter-node/src/handler.js>
- Azure App Service Linux docs, headers (`client-ip`): <https://github.com/Azure/app-service-linux-docs/blob/master/Things_You_Should_Know/headers.md>
- Microsoft Q&A, X-Client-IP answer by a Microsoft moderator: <https://learn.microsoft.com/en-us/answers/questions/819540/documentation-on-x-client-ip-http-header>
- Azure App Service, Configure Node.js apps (TLS termination, `X-Forwarded-Proto`): <https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs>
- Azure App Service, Inbound/outbound IP addresses (IPv6, IPMode): <https://learn.microsoft.com/en-us/azure/app-service/overview-inbound-outbound-ips>
- Azure App Service, Access restrictions (X-Forwarded-For header filtering): <https://learn.microsoft.com/en-us/azure/app-service/overview-access-restrictions>
- RFC 7239, Forwarded HTTP Extension: <https://www.rfc-editor.org/rfc/rfc7239.html>
- RFC 6598, Shared Address Space for CGN: <https://www.rfc-editor.org/rfc/rfc6598.html>
- RFC 8910, Captive-Portal Identification in DHCP and Router Advertisements: <https://www.rfc-editor.org/rfc/rfc8910.html>
- Apple, Prepare your network for iCloud Private Relay: <https://developer.apple.com/support/prepare-your-network-for-icloud-private-relay/>
