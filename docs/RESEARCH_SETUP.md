# Research setup, testing and workflow

**Research only.** Everything in this repository is for research. It must never be pushed, merged or cherry-picked into the hackathon repository `RahulBonala/Caretaker`, and never deployed to its Vercel project.

This repository (`RahulBonala/Caretaker_research`) is the research copy of Caretaker. It is separate from the hackathon repository (`RahulBonala/Caretaker`) so the two never collide: separate code, separate Vercel project, separate data.

> Sample data only. Not tested with patients. Not medical advice. Needs ethics review before any use with real people.

## 1. Where this came from

- Copied from the `research` branch of `RahulBonala/Caretaker` at commit `8ad2dad`, with its full history (first commit 27 Nov 2026).
- One commit added on top before the move: `ALLOW_RESET` (hides "Reset sample data" on the shared site, see section 3).
- Then this guide, the recordings archive (`recordings/`) and README updates.
- Nothing from the hackathon `main` branch was merged in, apart from the 42 archived MP4 clips in `recordings/hackathon-mp4/`.
- The hackathon repository and its live demo (`caretaker-seven.vercel.app`) are unchanged. Changes here never flow there, and changes there never flow here. If the hackathon build ever needs the same fix, its owner makes it there separately. Nothing is copied from here into it.

## 2. What is in the repository

| Path | What |
|---|---|
| `server/` | Express app: call flow, reply understanding (`intents.js`), store, study API, optional keyed services in `adapters/` |
| `server/lang/*.json` | Call lines, reply keywords and app wording for English and ten Indian languages |
| `public/` | The website and the five role screens (desk, nurse, patient phone, family, doctor) |
| `public/audio/{lang}/` | **308 recorded MP3 clips** the app plays (28 per language, 11 languages). Each folder's `README.md` lists every file and its exact line |
| `recordings/hackathon-mp4/` | 42 older MP4 clips from the hackathon build. Archived, not played. See `recordings/README.md` |
| `tests/` | About 620 automated tests (section 5) |
| `scripts/` | `check`, `smoke`, `ui-check`, `review-sheet`, `build-deck`, `copy-assets` |
| `docs/LANGUAGE_REVIEW.md` | Line-by-line sheet for native speakers to review the ten AI-translated languages |
| `docs/DECISIONS.md`, `docs/DESIGN.md` | Why things are built the way they are, and the design system |
| `Dockerfile`, `docker-compose.yml`, `vercel.json` | Local container run, and Vercel settings (region `bom1`, Mumbai) |

## 3. Environment variables

The app needs exactly two keys to start. Everything else is optional or set by the host. `.env.example` lists every variable with a placeholder.

### Local run (`.env`, never committed)

```
DATA_ENC_KEY=   # openssl rand -base64 32
ID_HASH_KEY=    # openssl rand -base64 32
```

Optional locally: `STUDY_PASSWORD` (to open the `#study` page), `ALLOW_RESET` (default on).

### Hosted research site (Vercel project for this repository, Production)

| Variable | Value | Why |
|---|---|---|
| `DATA_ENC_KEY` | new random value, sensitive | Encrypts names, phone numbers, medicines and free text at rest. **Never change it once the site has data**: data sealed with one key cannot be read with another |
| `ID_HASH_KEY` | new random value, sensitive | Pseudonymous IDs in study logs |
| `STUDY_PASSWORD` | chosen by the study lead, sensitive | Opens the hidden `#study` settings page. Unset keeps it locked |
| `STORE_PREFIX` | `research:` | Prefix for this site's keys in Redis |
| `ALLOW_RESET` | `0` | Hides "Reset sample data" and refuses `POST /api/reset`, so a visitor cannot wipe the data |
| `PUBLIC_URL` | the site's public address, for example `https://caretaker-research.vercel.app` | Used for links and phone webhooks |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` (and the other `KV_*` keys) | added automatically when a Redis store is connected in Vercel Storage | Shared state for every visitor. Without them each server instance keeps its own copy and data looks random |

**Do not add** `TWILIO_*` on the research site. It places no real calls, and those keys would let anyone with the link start paid calls.

Optional: `SARVAM_API_KEY` (spelled exactly like that) for Sarvam voices. Without it the app plays the recorded MP3 clips and the browser voice.

Data is stored in Redis under `research:production:db`. It is created and filled with the sample patients (Lakshmi Devi 67, Arjun 72, Meena 79) on the first request.

## 4. Deploying on Vercel

1. Vercel, Add New, Project, import `RahulBonala/Caretaker_research`. Leave the framework preset as Vercel detects it (the hackathon project shows `container`: it builds from the `Dockerfile`). Production branch: `main`.
2. Add the variables in section 3 for **Production**.
3. Storage, connect a Redis store (Upstash), ticking Production.
4. Deploy. Every push to `main` then updates the live site.
5. Settings, Deployment Protection: keep **Standard Protection**. The production domain stays public; previews of other branches stay behind a Vercel login.
6. Open the production address in a private window and check: home page, Nurse board (three patients, no reset button), Patient phone (one dose call that asks for a yes before logging).

### Resetting the live data

The reset button is off on the live site on purpose. To reset: set `ALLOW_RESET=1`, redeploy, click Reset sample data on the Nurse board, set `ALLOW_RESET=0`, redeploy.

## 5. Testing

Run all three before every merge to `main`. Each prints pass or fail.

```bash
npm test        # about 620 unit and API tests, makes its own throwaway keys
npm run check   # syntax, pure-JS dependencies, env list, secrets, banned characters, design tokens, notices, tests
npm run smoke   # starts the app, loads every page and module, checks "key not set", runs one dose call
```

What the tests cover:

- **Safety rules:** a dose is never logged as taken without a spoken or pressed yes (`no-taken-without-yes`, `confirm-flow`). Wrong, double or unsure doses go to the nurse, never logged as taken (`twice`, `flow`).
- **Reply understanding:** acceptance tests plus one file per language (`intents.*.test.js`), and language detection.
- **Call flow and clips:** which lines may use a recorded clip (`clips`), slot-specific lines, tablets wording.
- **Data:** encryption at rest (`crypto`), shared Redis store with version checks (`shared-store`), reset lock (`reset-lock`).
- **Research features:** study conditions, pseudonymous IDs, the locked study page (`research-api`, `research-prototype`).
- **Repo rules:** notices on every page, `.env.example` complete, no em or en dashes (`repo-rules`).

Browser check (needs the pre-installed Chromium): `npm run ui-check` tests every screen at phone, tablet and desktop widths, slow network, reduced motion and long Indian scripts.

Language review: `npm run review-sheet` rebuilds `docs/LANGUAGE_REVIEW.md` for native speakers. Only English is reviewed; the other ten languages are AI translated and say so on the site.

Last full run before the move (6 Dec 2026): `npm test` 619 of 619 passed, `npm run check` passed, `npm run smoke` passed, and a browser check confirmed the Nurse board shows no reset button with `ALLOW_RESET=0` and one without it.

## 6. Intended workflow

1. `main` is the live research site. Do not push to it directly.
2. Make a branch, change it, run the three commands in section 5.
3. Open a pull request into `main`. Vercel builds a preview (behind a Vercel login) so the change can be checked first.
4. Merge. Vercel deploys `main` to the public address within a few minutes.
5. Before sharing the link with participants or reviewers, open it in a private window.

Research questions the build is set up to study (details in `README.md`):

- **Tone:** warm or neutral call lines.
- **Initiative:** care team sets call times, or the patient chooses them.
- **Sharing:** patient-controlled family report.

Per-participant conditions are set on the hidden `#study` page (needs `STUDY_PASSWORD`). Each call and dose log records the condition in force, under a pseudonymous ID.

## 7. Known gaps

- Not tested with older adults. Every call so far used sample data.
- Needs ethics review before any real participant.
- Ten of eleven languages are AI translated and not yet reviewed by native speakers.
- The free Redis plan may pause a database that sees no traffic for a long time. Open the site every couple of weeks, or check the plan's limits.
