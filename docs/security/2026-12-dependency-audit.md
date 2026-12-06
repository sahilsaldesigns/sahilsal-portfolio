# Dependency Security Audit — December 2026

**Branch:** `security/package-vuln-audit`
**Date:** 2026-12-06
**Tooling:** `pnpm audit` (GitHub Advisory Database), `pnpm outdated`, manual lockfile review, vendor advisories
**Runtime checked:** Node 20.17.0, pnpm 10.24.0

## TL;DR — status: fixed on this branch

| | Before | After (this branch) |
|---|---|---|
| Critical | **9** | **0** |
| High | **113** | 1 (see below) |
| Moderate | 108 | 0 |
| Low | 26 | 0 |
| **Total** | **256** | **1** |

Of the 256 findings, ~195 came from `@tinacms/cli` (2.1.8, which was two majors behind), ~38 from `next`, and the rest from `tinacms`, `eslint` 8 and `postcss`.

**The one remaining advisory** is [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) (zod memory exhaustion). It's in zod 3.25.76, which TinaCMS's own `@tinacms/schema-tools` depends on.
- **Can't fix yet:** zod has no patched 3.x release, and forcing zod 4 breaks Tina (`TypeError: z.function(...).args is not a function`, tested).
- **Not reachable:** zod is **not in the public site bundle** (verified in `.next/`). It ships only in `/admin`, where it validates our own `tina/config.js` schema and never visitor input.
- **Withdrawn on GitLab:** the [GitLab advisory mirror](https://advisories.gitlab.com/npm/zod/CVE-2023-54404/) marks this advisory as withdrawn.
- **Next step:** this clears when Tina moves to zod 4.

No supply-chain-compromised packages were found in the lockfile (see section 4).

### What was changed

- **Runtime:** Node 20.17 (EOL, unpatched for CVE-2026-111497) → **Node 24.23.0 LTS**. `package.json` now has `"engines": { "node": "24.x" }`, so Vercel uses the patched 24 line too.
- **Packages:**
  - `next` 15.5.29
  - `tinacms` 3.15.2
  - `@tinacms/cli` 4.0.5
  - `eslint` 9.39.5
  - `eslint-config-next` 15.5.29
  - `postcss` 8.5.34
  - `tailwindcss` / `@tailwindcss/postcss` 4.3.5
  - `autoprefixer` 10.7.1
  - The lockfile was regenerated from scratch, which also picked up minor bumps for react 19.3.1, gsap, lenis, react-icons and tailwind-merge.
- **Overrides:** see section 2. The final set also includes `postcss-selector-parser`, `katex`, `altair-*` and zod v4 (scoped to `>=4 <4.6.6`).
- **`next.config.js`:** image `remotePatterns` restricted to this repo and this Tina project (section 3).
- **Code fixes needed by the stricter tooling:**
  - ESLint 9 flags unused `catch (e)` bindings, so Header and Footer now use `catch {}`.
  - `@types/react` is now installed, so the ref in `StickyHeaderWrapper` needed a type.
  - `tina/tina-lock.json` was regenerated for the Tina GraphQL 4.1 schema.
- **Verified:**
  - `pnpm audit` passes, apart from the zod item above.
  - `tsc --noEmit` is clean.
  - Production build passes.
  - With the Tina content server running: `/`, `/about`, `/photography`, a case study, `/sitemap.xml`, `/admin` and `/_next/image` all return 200 with real content, and CSP headers are present.
  - The image optimizer now rejects foreign GitHub and Tina URLs.

---

## 0. Runtime zero-days: PHP2Shell and Node.js Brotli (October 2026)

- **PHP "PHP2Shell"** ([CVE-2026-109618 / CVE-2026-109619](https://www.govinfosecurity.com/attackers-exploit-leaked-zero-day-flaws-in-widely-used-php-a-33161)): attackers exploited leaked zero-days, and the NSA advised patching or taking affected systems offline ([TechCrunch](https://techcrunch.com/2026/10/21/the-internet-is-having-a-very-bad-cybersecurity-day/)). **Not applicable:** this site has no PHP anywhere.
- **Node.js Brotli decoder out-of-bounds write** ([CVE-2026-111497](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases), rated High by Node.js and remote code execution per the advisory). It was fixed in **22.23.4 / 24.22.1 / 26.12.1**. **End-of-life lines, including Node 20, never get a fix.** Updating npm packages doesn't help, because the bug is in the Node binary itself.
  - **Applicable:** the dev machine was on Node 20.17.0, and a second install was on 24.7.0. Both were unpatched.
  - **Fixed:** the machine is now on Node 24.23.0 LTS (2026-11-30), and `engines` is pinned to `24.x` for Vercel.
  - Also fixed in that release: a TLS hostname bypass (CVE-2026-106069, high) and a keep-alive socket issue (CVE-2026-105481, medium).
  - Further reading: [Checkmarx](https://checkmarx.com/zero-post/after-php-and-emudhra-here-comes-node-js/) · [Cybernews](https://cybernews.com/security/php-node-js-vulnerabilities-patch-exploit/) · [Node 26.12.1 release notes](https://nodejs.org/en/blog/release/v26.12.1)

---

## 1. Required updates (direct dependencies)

Each row's "Proof" links are the canonical GitHub advisories. Click through for the affected and patched ranges.

### 🔴 P0 — production-facing, critical

| Package | Current | Update to | Why | Proof |
|---|---|---|---|---|
| `next` | 15.5.14 | **^15.5.29** (stay on 15.x LTS) | 3 critical unauthenticated RCEs + 12 high (DoS, SSRF, middleware bypass, cache poisoning). | [GHSA-2xp9-vwfh-vxw4](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4) (AVIF image-opt RCE, fixed 15.5.24) · [GHSA-p293-qw3h-jr36 / CVE-2026-75604](https://github.com/advisories/GHSA-p293-qw3h-jr36) (Windows-hosted RCE) · [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw) (SVG image-opt RCE, fixed 15.5.28) · [GHSA-7qx7-33qx-rqx2](https://github.com/advisories/GHSA-7qx7-33qx-rqx2) (SVG rejection bypass, fixed 15.5.29) · [Next.js Aug 2026 security release](https://nextjs.org/blog/august-2026-security-release) · [Next.js Sep 2026 security release](https://nextjs.org/blog/september-2026-security-release) · [Vercel changelog](https://vercel.com/changelog/nextjs-august-2026-security-release) · [The Hacker News: Oct out-of-band patch](https://thehackernews.com/2026/10/nextjs-ships-out-of-band-patch-for-two.html) |
| `tinacms` | 3.3.0 | **3.15.2** | Critical: the admin preview iframe loads an attacker-controlled origin (`/admin` is publicly deployed). High: postMessage + rich-text URL sanitization bypass → stored XSS / session takeover. Moderate: `TinaMarkdown` doesn't sanitize `javascript:` URLs, and we render it on case-study and about pages. | [GHSA-x34j-47hf-4xg7 / CVE-2026-108261](https://github.com/advisories/GHSA-x34j-47hf-4xg7) (CVSS 9.3, fixed 3.14.0) · [GHSA-g5qx-h5f3-mp2f / CVE-2026-55660](https://github.com/advisories/GHSA-g5qx-h5f3-mp2f) · [GHSA-2vcc-5v34-9jc8 / CVE-2026-55661](https://github.com/advisories/GHSA-2vcc-5v34-9jc8) · [GitLab advisory mirror](https://advisories.gitlab.com/npm/tinacms/CVE-2026-108261/) |
| `@tinacms/cli` (dev) | 2.1.8 | **4.0.5** | It runs during the **Vercel build**. High: code injection via unescaped **git branch name** in the generated client. Our `tina/config.js` reads `NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF`, so a malicious branch name pushed to the repo executes at build time. Also bundles vulnerable `express`, `vite` 4, `@tinacms/graphql` (path traversal / arbitrary file write), `isomorphic-git`, `proxy-addr` (critical), etc. **Requires Node 22 or 24.** | [GHSA-pwhx-cvv3-qj5c / CVE-2026-108259](https://github.com/advisories/GHSA-pwhx-cvv3-qj5c) · [GHSA-4936-9hrh-qqpw / CVE-2026-54074](https://github.com/advisories/GHSA-4936-9hrh-qqpw) · [GHSA-rgr9-r7mj-mf6x](https://github.com/advisories/GHSA-rgr9-r7mj-mf6x) · [GHSA-v9p7-gf3q-h779](https://github.com/advisories/GHSA-v9p7-gf3q-h779) (graphql arbitrary file overwrite) · [GHSA-jqcg-44mw-7w3h](https://github.com/advisories/GHSA-jqcg-44mw-7w3h) (proxy-addr, critical) |

### 🟠 P1 — build-time and tooling

| Package | Current | Update to | Why | Proof |
|---|---|---|---|---|
| `postcss` (dev) | 8.5.6 | **^8.5.34** | High: arbitrary file read via `sourceMappingURL`. | [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q) · [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849) · [GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) |
| `eslint` (dev) | 8.57.1 | **^9** | ESLint 8 has been EOL since Oct 2024. Pulls in critical `cross-spawn` (Windows command injection, and this team develops on Windows) and high `flatted`. ESLint 9 is the highest version Next 15 supports. ESLint 10 needs Next 16. | [GHSA-ghv9-86vm-4v8m / CVE-2026-137199](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) · [GHSA-rf6f-7fwh-wjgh](https://github.com/advisories/GHSA-rf6f-7fwh-wjgh) · [ESLint version support](https://eslint.org/version-support) |
| `eslint-config-next` (dev) | 15.5.14 | **^15.5.29** | Keep in lockstep with `next`. Clears high `minimatch` ReDoS. | [GHSA-3ppc-4f35-3m26](https://github.com/advisories/GHSA-3ppc-4f35-3m26) · [GHSA-7r86-cg39-jmmj](https://github.com/advisories/GHSA-7r86-cg39-jmmj) |
| `@tailwindcss/postcss`, `tailwindcss` | 4.1.17 | **^4.3.5** | Pulls in `source-map-js` with a high DoS. | [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) |
| `autoprefixer` (dev) | 10.4.22 | ^10.7.1 | Pulls in `browserslist` with a high OOM/prototype-write issue. | [GHSA-c83g-rgw3-j3cx](https://github.com/advisories/GHSA-c83g-rgw3-j3cx) |

### 🟡 P2 — not security, but outdated

| Package | Current | Latest | Note |
|---|---|---|---|
| `react` / `react-dom` | 19.2.4 | 19.3.1 | Minor. Safe to take with the Next bump. |
| `gsap` | 3.14.2 | 3.15.1 | Minor. |
| `lenis` | 1.3.23 | 1.3.30 | Patch. |
| `react-icons` | 5.5.0 | 5.7.0 | Minor. |
| `tailwind-merge` | 3.5.0 | 3.7.3 | Minor. |
| `typescript` | 5.5.2 (pinned) | 7.0.2 | Go to ^5.9 now. TS 7 (the native compiler) is a separate project. |
| `framer-motion` | 12.23.25 | 15.0.1 | 3 majors behind. Do it separately because the animation API changed. |
| `@types/node` | 22.18.0 | 26.x | Match it to the Node version we deploy on (22 or 24). |
| `next` 16 / `eslint` 10 | — | 16.5.0 / 10.16.0 | Separate migration. `next lint` is removed in 16. |

---

## 2. Transitive packages: `pnpm.overrides` to update

The old overrides were no longer strong enough. Applied set (caret ranges, so they never jump a major):

```diff
 "pnpm": {
   "overrides": {
     "jsonpath-plus": ">=10.2.0",
-    "dompurify": ">=2.4.2",
-    "protobufjs": ">=7.5.5"
+    "dompurify": "^3.5.1",
+    "protobufjs": "^8.8.1",
+    "postcss": "^8.5.34",
+    "sharp": "^0.35.6",
+    "cross-spawn@^7": "^7.1.1",
+    "postcss-selector-parser@<6.1.5": "^6.1.5",
+    "katex": "^0.18.11",
+    "altair-express-middleware": "^8.5.12",
+    "altair-static": "^8.5.12",
+    "zod@>=4 <4.6.6": "^4.6.7"
   }
 }
```

The extra overrides clear advisories in packages that Tina pins to older versions:
- `postcss-selector-parser`: [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf)
- `katex`: [GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7)
- `altair-*`: [GHSA-752m-7p75-49gf](https://github.com/advisories/GHSA-752m-7p75-49gf)
- zod 4 pulled in by altair: [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)

| Override | Why | Proof |
|---|---|---|
| `dompurify >=3.5.0` | 3.3.2 is installed, which still matches `>=2.4.2`. It has 20 advisories, including a high SAFE_FOR_TEMPLATES bypass. | [GHSA-hrxw-jjj6-2g2j](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j) |
| `protobufjs >=8.6.6` | 8.0.1 is installed and has high code injection + DoS. | [GHSA-66ff-xgx4-vchm](https://github.com/advisories/GHSA-66ff-xgx4-vchm) · [GHSA-wcpc-wj8m-hjx6](https://github.com/advisories/GHSA-wcpc-wj8m-hjx6) |
| `postcss >=8.5.23` | `next@15.5.29` still hard-pins `postcss@8.4.31` internally. | [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q) |
| `sharp >=0.35.5` | Next's image optimizer uses sharp. 0.34.5 bundles vulnerable libvips/libheif/librsvg (the root cause of the SVG RCE). Next allows `^0.35.5`. | [GHSA-wq5f-xc86-pv6w](https://github.com/advisories/GHSA-wq5f-xc86-pv6w) · [GHSA-f88m-g3jw-g9cj](https://github.com/advisories/GHSA-f88m-g3jw-g9cj) · [GHSA-rgj7-g3m4-5g8c](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c) |
| `cross-spawn >=7.1.1` | Critical Windows command injection, which matters on our Windows dev machines. | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) · [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) |

**Important:** after changing versions, **regenerate the lockfile** (`rm pnpm-lock.yaml && pnpm install`, or `pnpm update --depth Infinity`). A plain `pnpm install` keeps old transitive versions wherever the existing ranges still allow them. In the dry run that left 90 advisories instead of 5.

---

## 3. Exposure on this site specifically

| Advisory | Applies to us? | Reasoning |
|---|---|---|
| Next.js AVIF image-optimization RCE | **Yes** | We use `next/image` in 10 components. `next.config.js` `remotePatterns` allows **all of `raw.githubusercontent.com`** with no path restriction, so `/_next/image?url=` will fetch images from *any* GitHub user's repo. That gives attackers a ready way to deliver a crafted file. |
| Next.js SVG image-optimization RCE | Low | `dangerouslyAllowSVG` isn't enabled. Fixed anyway by the Next + sharp bump. |
| Next.js Windows-hosted RCE | Low in prod | Hosted on Vercel (Linux). Applies to local `next start` on Windows. |
| Next.js middleware/proxy bypasses, Server Action issues | No | There is no `middleware.ts` and there are no server actions. |
| TinaCMS admin iframe / postMessage XSS | **Yes** | `/admin` is deployed publicly, and the admin route is deliberately excluded from CSP in `next.config.js`. |
| TinaCMS rich-text `javascript:` URL XSS | **Yes** | `TinaMarkdown` renders CMS content in `AboutHero`, the case-study pages and the catch-all pages. |
| @tinacms/cli branch-name code injection | **Yes** | `tinacms build` runs on Vercel and `tina/config.js` reads the branch name from `NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF`. |
| Vite / express / body-parser / launch-editor (via @tinacms/cli) | Dev only | Only while `pnpm dev` is running. Several are Windows-specific, and this team develops on Windows. |

### Hardening that isn't a version bump

*Status: items 1–3 are done on this branch.*

1. **Narrow `remotePatterns`** in `next.config.js` to this repo only:
   ```js
   { protocol: "https", hostname: "raw.githubusercontent.com", pathname: "/sahilsaldesigns/sahilsal-portfolio/**" }
   ```
   Also consider adding a `pathname` restriction to `assets.tina.io` (scope it to this Tina project's client ID).
2. **Bump the Node runtime to 22 or 24.** Node 20 reached end-of-life in April 2026, and `@tinacms/cli@4` requires `node: 22.x || 24.x`. Update the Vercel project setting, add `"engines": { "node": ">=22" }`, and update the README, which still says "Node.js 18+". Proof: [Node.js release schedule](https://nodejs.org/en/about/previous-releases).
3. **Widen Dependabot.** `.github/dependabot.yml` only allows `tinacms`/`@tinacms*`, which is why `next` drifted 15 patch releases behind. Add `next`, `eslint-config-next`, and a weekly security-updates group.

---

## 4. Supply-chain incidents in 2026 — lockfile check

Several worm-style npm compromises hit this year:

- **Axios impersonation**, Mar 31 — [Unit 42](https://unit42.paloaltonetworks.com/monitoring-npm-supply-chain-attacks/)
- **Mini Shai-Hulud / TanStack**, May 11–12, 84 malicious versions across 42 `@tanstack` packages — [Snyk](https://snyk.io/blog/tanstack-npm-packages-compromised/) · [Wiz](https://www.wiz.io/blog/mini-shai-hulud-strikes-again-tanstack-more-npm-packages-compromised) · [StepSecurity](https://www.stepsecurity.io/blog/mini-shai-hulud-is-back-a-self-spreading-supply-chain-attack-hits-the-npm-ecosystem)
- **Second Mini Shai-Hulud wave**, May 19, ~600 packages — [Cybernews](https://cybernews.com/security/shai-hulud-strikes-again-massive-npm-compromise/)
- **@redhat-cloud-services**, Jun 1 — [Unit 42](https://unit42.paloaltonetworks.com/monitoring-npm-supply-chain-attacks/)
- **ChainDrop worm**, Aug 4, 400+ packages — [Microsoft](https://www.microsoft.com/en-us/security/blog/2026/08/04/chaindrop-supply-chain-compromise-anatomy-self-propagating-worm/) · [Datadog](https://securitylabs.datadoghq.com/articles/npm-worm-compromises-popular-npm-packages/)

**Result for this repo:** ✅ clean.

- `pnpm audit` returned no malware advisories.
- The lockfile contains `@tanstack/react-table@8.21.3`, `@tanstack/table-core@8.21.3`, `@tanstack/react-virtual@3.13.21` and `@tanstack/virtual-core@3.13.21`, all pulled in by TinaCMS. They were published 2025-04-14 and 2026-03-06 and locked on 2026-03-08 (commit `c91899b`), all **before** the May 11 attack. None appear on the compromised-version lists, which cover the router/start packages.
- None of the 2025 `chalk`/`debug`/`nx`/`@ctrl/tinycolor` compromised versions are present.

**Precautions for the upgrade itself** (the upgrade will pull in ~1,270 fresh packages):
- Prefer versions that have been published for at least a few days. pnpm 10's `minimumReleaseAge` setting can enforce this.
- pnpm 10 blocks dependency install scripts by default (the lockfile currently has 0 `requiresBuild` entries). Only allowlist `sharp` via `onlyBuiltDependencies` if needed.
- Review the lockfile diff, and keep using frozen-lockfile installs in CI.

---

## 5. Proposed upgrade plan

1. Switch the Node runtime to 22 or 24, locally and on Vercel.
2. Apply the P0/P1 bumps and the new overrides (sections 1–2), then regenerate the lockfile.
3. `pnpm build-local`. Check that `scripts/patch-tina-client.js` is still needed and still matches the output of `@tinacms/cli@4`.
4. Smoke-test `/admin` editing, `TinaMarkdown` pages, the photo stack, the card slider and the intro animation.
5. Narrow `remotePatterns` and widen Dependabot.
6. Do the P2 items (framer-motion 15, Next 16, ESLint 10) in separate follow-up PRs.

## Appendix — reproduce

```bash
pnpm audit                 # 256 vulnerabilities (9 critical, 113 high, 108 moderate, 26 low)
pnpm audit --json > audit.json
pnpm outdated
```
