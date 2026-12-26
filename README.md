# Translation Studio

A clean, privacy-friendly translation web app. Run it locally with [Ollama](https://ollama.com) and the **TranslateGemma** model for full translation across 580+ language codes, or let it fall back to a built-in **offline demo mode** that translates sample phrases and everyday words entirely in the browser. Because demo mode needs no backend and no secrets, the static build works standalone on any static host, including Vercel's Hobby plan.

## Highlights

- **Two modes, one UI**: uses a local Ollama TranslateGemma model when available and switches to the offline sample translator when it is not.
- **Works on static hosting**: no server, API keys, or environment variables required for the demo deployment.
- **580+ language codes** with a searchable, keyboard-friendly language picker.
- **Glassmorphic interface** with dark and light themes, remembered per browser.
- **Safe backend**: the Express server validates every request, builds the prompt itself, and exposes only two small JSON endpoints.
- **Zero front-end build tooling**: plain HTML, CSS, and ES modules. The build step simply validates and copies `public/` to `dist/`.
- **Tested**: 33 automated tests with the built-in `node:test` runner; no Ollama installation needed to run them.

## How it works

| Mode | When it is used | What translates the text |
| --- | --- | --- |
| **Local model** | The Express server is reachable, Ollama answers at `OLLAMA_URL`, and the model (default `translategemma`) is installed. | `server.js` builds the TranslateGemma prompt and forwards it to Ollama's `/api/chat`. |
| **Demo mode** | No local server is detected (for example on a static host), Ollama is not running, the model is missing, or `?demo=1` is set. | `public/demo-translate.js` translates offline from the bundled phrase table and glossary. |

The mode is shown in the badge next to the Translate button:

- **Local model** (green dot) means real translations through Ollama.
- **Demo mode** (amber dot) means offline sample translations. A notice below the card explains why demo mode is active.

If a local translation request fails because Ollama or the model is unavailable, the app switches to demo mode for the session and labels the result accordingly. Every result carries a small label (for example "Demo mode · sample phrase" or "Local model (translategemma) · 1.2 s") so users always know which engine produced the output.

URL switches for testing and demos:

- `?demo=1` forces demo mode even when the local model is ready.
- `?demo=0` disables the demo fallback, so only the local model is used and failures are shown as errors.

## Tech stack

- **Runtime**: Node.js 20 or newer, ES modules
- **Backend**: Express 5, native `fetch` with `AbortSignal.timeout`, in-memory rate limiting
- **Frontend**: vanilla JavaScript (ES modules), HTML5, CSS3, no framework and no bundler
- **Model runtime**: [Ollama](https://ollama.com) serving TranslateGemma (`translategemma`)
- **Tests**: `node:test` and `node:assert/strict`
- **Deployment (demo mode)**: any static host; `vercel.json` included

## Project structure

```text
translation-studio/
├── public/                  Static frontend (served by Express, copied to dist/ by the build)
│   ├── index.html           Page shell and metadata
│   ├── app.js               UI state, backend detection, local + demo translation flows
│   ├── style.css            Glassmorphic theme, light/dark variables, responsive layout
│   ├── languages.js         Language code/name list used by the picker and the server
│   ├── demo-data.js         Offline demo phrase table and glossary (9 languages)
│   ├── demo-translate.js    Offline demo translation engine (pure functions)
│   └── favicon.svg          App icon
├── lib/
│   └── translate.js         Prompt builder, request validation, Ollama response helpers
├── scripts/
│   └── build.js             Validates public/ and copies it to dist/
├── test/
│   ├── demo-translate.test.js
│   ├── server.test.js
│   └── translate.test.js
├── server.js                Express server: static files, /api/health, /api/translate
├── setup.js                 Setup check for Node, Ollama, and the model (npm run setup)
├── vercel.json              Static build settings and security headers for Vercel
├── .env.example             Documented environment variables with placeholder values
├── LICENSE                  ISC license text
└── package.json
```

## Prerequisites

- **Node.js 20 or newer** and npm (only needed to run the server, tests, or build locally).
- **Ollama** (optional, only for full translations) with the TranslateGemma model:
  ```bash
  ollama pull translategemma
  ```
  Install Ollama from <https://ollama.com/download>. Hardware requirements depend on the model variant you choose; smaller variants are better for laptops, and generation speed depends on your machine.

Demo mode has no prerequisites beyond a modern browser.

## Getting started

```bash
# 1. From the project folder, install dependencies
npm install

# 2. Optional: check Node, Ollama, the Ollama server, and the model
npm run setup

# 3. Optional: let the setup check pull the model for you
npm run setup -- --pull

# 4. Start the local server (default: http://127.0.0.1:3000)
npm start
```

`npm install` no longer runs any interactive setup or post-install scripts. Start Ollama before (or after) starting the server; the app detects it on page load whenever the page is opened or refreshed.

Useful environment options for local runs:

```bash
PORT=4000 OPEN_BROWSER=true npm start        # macOS / Linux
$env:PORT=4000; $env:OPEN_BROWSER="true"; npm start   # Windows PowerShell
```

To use a `.env` file, copy `.env.example` to `.env` and edit it. On Node.js 20.12+ the server loads `.env` automatically; variables already set in the environment take precedence. Never commit `.env`.

## Environment variables

All variables are optional. They are read only by `server.js` and `setup.js` and are never sent to the browser.

| Variable | Default | Placeholder example | Purpose |
| --- | --- | --- | --- |
| `PORT` | `3000` | `3000` | Port for the local Express server. |
| `HOST` | `127.0.0.1` | `127.0.0.1` | Interface to bind. Keep the loopback default for local-only access; use `0.0.0.0` only inside containers or trusted networks. |
| `OPEN_BROWSER` | `false` | `false` | Set to `true` to open the default browser when the server starts. |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | `http://127.0.0.1:11434` | Base URL of the Ollama instance used by the server. Never controlled by the browser. |
| `OLLAMA_MODEL` | `translategemma` | `translategemma` | Model name used for translations and by the setup check. |
| `OLLAMA_TIMEOUT_MS` | `120000` | `120000` | Maximum time to wait for one Ollama response. |
| `RATE_LIMIT_WINDOW_MS` | `60000` | `60000` | Window length for the in-memory rate limiter on `POST /api/translate`. |
| `RATE_LIMIT_MAX` | `30` | `30` | Maximum `POST /api/translate` requests per client IP per window. |

## Commands

| Command | What it does |
| --- | --- |
| `npm start` | Starts the Express server (static frontend + API) on `http://127.0.0.1:3000`. |
| `npm run dev` | Same as `npm start`, with `node --watch` restarting the server when server files change. |
| `npm run setup` | Non-interactive check of Node, the Ollama CLI, the Ollama server, and the model. Add `-- --pull` to download the model when it is missing. |
| `npm run build` | Validates `public/` and copies the static site to `dist/`. |
| `npm test` | Runs all test suites with `node --test`. No Ollama installation is required. |

## Offline demo mode and example data

Demo mode lives in `public/demo-data.js` (data) and `public/demo-translate.js` (logic). It is deterministic and makes no network requests. The result label in the output footer always names the quality of the match:

1. **Sample phrase** (`exact`): the input matches one of the 16 curated phrases in the selected source language, ignoring case and surrounding punctuation. The matching target-language translation is returned.
2. **Detected language** (`detected`): the input matches a sample phrase in another demo language (for example a Spanish phrase typed while the source is set to English). The detected language is shown in the label and the phrase is translated into the selected target language.
3. **Word glossary** (`glossary`): every word or expression in the input is found in the 55-entry glossary (longest match first, multi-word expressions supported). Word order and punctuation are preserved; unknown words are left unchanged.
4. **Partial glossary** (`partial`): some words were found in the glossary and the rest were left unchanged. A short explanation is shown in a toast.
5. **No sample match** (`none`): nothing matched. The original text is shown with the label "Demo mode · no sample match" and a toast explains that the offline sample set does not cover it.
6. **Same language** (`same-language`): source and target share the same base language, so the text is returned unchanged.

Demo languages (base codes): English (`en`), Spanish (`es`), French (`fr`), German (`de`), Hindi (`hi`), Portuguese (`pt`), Italian (`it`), Japanese (`ja`), and Simplified Chinese (`zh`). Regional and script variants such as `es-MX`, `pt-BR`, or `zh-Hans` map to their base language. If another language is selected while in demo mode, the app explains which languages demo mode supports and does not produce output.

Four English phrases are marked as examples and shown as "Try an example" chips under the editor:

- Hello, how are you?
- Thank you very much for your help.
- Where is the train station?
- I would like a cup of coffee, please.

To add demo data: add the phrase or glossary entry to every language in `DEMO_LANGUAGES`, then run `npm test`. The test suite fails if any entry is missing a language, so the demo data stays consistent.

## API reference

The API is served by `server.js` on the same origin as the frontend. It is not part of the static build, so on a static host `/api/*` returns the host's 404 response and the frontend smoothly falls back to demo mode.

### `GET /api/health`

Reports whether full translations are available. Never throws when Ollama is down.

```json
{
  "status": "ok",
  "service": "translation-studio",
  "ready": true,
  "ollama": {
    "reachable": true,
    "model": "translategemma",
    "modelInstalled": true
  }
}
```

`ready` is `true` only when Ollama is reachable and the configured model is installed (`model` or `model:latest` when no tag is configured).

### `POST /api/translate`

Request body (JSON, maximum 16 kB):

```json
{
  "text": "Hello, how are you?",
  "sourceLang": { "code": "en" },
  "targetLang": { "code": "es" }
}
```

- `text` must be a non-empty string of at most 5,000 characters after trimming.
- `sourceLang` and `targetLang` may be objects with a `code` field or plain code strings. Codes are matched case-insensitively against `public/languages.js`.
- Only `text` and the two language codes are used. Display names are resolved on the server, and client-supplied fields such as `model`, `messages`, or `stream` are ignored.

Success response (`200`):

```json
{
  "translation": "Hola, ¿cómo estás?",
  "model": "translategemma",
  "mode": "ollama",
  "sourceLang": { "code": "en", "name": "English" },
  "targetLang": { "code": "es", "name": "Spanish" }
}
```

When both languages resolve to the same code, the server returns the trimmed text with `"mode": "passthrough"` and `"model": null` without contacting Ollama.

Error responses have the shape `{ "error": "human readable message", "code": "machine_code" }`:

| HTTP | `code` | Meaning |
| --- | --- | --- |
| 400 | `invalid_json` | Body is not valid JSON. |
| 400 | `invalid_body` | Body is not a JSON object. |
| 400 | `invalid_text` | `text` is missing, not a string, or blank. |
| 400 | `text_too_long` | `text` exceeds 5,000 characters. |
| 400 | `unsupported_language` | A language code is not in the built-in list. |
| 413 | `payload_too_large` | Request body exceeds 16 kB. |
| 429 | `rate_limited` | Too many requests from this client IP; see the `Retry-After` header. |
| 502 | `ollama_error` | Ollama answered with an error or an unreadable response. |
| 502 | `empty_translation` | Ollama returned no text. |
| 503 | `ollama_unavailable` | Ollama is not reachable at `OLLAMA_URL`. |
| 503 | `model_not_found` | Ollama is reachable but the configured model is not installed. |
| 504 | `ollama_timeout` | Ollama did not answer within `OLLAMA_TIMEOUT_MS`. |

## Testing and smoke checks

```bash
npm test          # 33 tests: prompt/validation, demo engine + data integrity, HTTP API with a mock Ollama
npm run build     # validates public/ and writes dist/
```

Manual smoke checks against a running server (`npm start` in one terminal):

```bash
# Health (ready is false until Ollama and the model are available)
curl -s --max-time 5 http://127.0.0.1:3000/api/health

# Same-language passthrough (works without Ollama)
curl -s --max-time 8 -X POST http://127.0.0.1:3000/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello","sourceLang":{"code":"en"},"targetLang":{"code":"en"}}'

# Real translation (returns 503 ollama_unavailable if Ollama is not running)
curl -s --max-time 120 -X POST http://127.0.0.1:3000/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello, how are you?","sourceLang":{"code":"en"},"targetLang":{"code":"es"}}'

# Validation error
curl -s --max-time 8 -X POST http://127.0.0.1:3000/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"   ","sourceLang":{"code":"en"},"targetLang":{"code":"es"}}'
```

On Windows PowerShell, quote JSON payloads with a here-string or a file and `--data-binary "@payload.json"` if your shell strips quotes.

To view the static demo build exactly as a static host would serve it, run `npm run build`, then serve `dist/` with any static file server (for example `npx serve dist`) and open it in a browser. The badge shows "Demo mode" and no API is required.

## Deploying to Vercel (static demo mode)

The repository is ready to deploy as a static site. `vercel.json` sets the build command, output directory, and security headers, so no dashboard configuration beyond importing the repository is required. Hobby plan works as-is; the deployment is free of serverless functions, secrets, and environment variables.

| Setting | Value |
| --- | --- |
| Framework preset | Other |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` (default) |
| Node.js version | 20 or newer (Vercel's current default LTS is fine) |
| Output (Build Output API) | Not used; static output directory |
| Environment variables | None required. Server-only variables (`PORT`, `HOST`, `OPEN_BROWSER`, `OLLAMA_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS`, `RATE_LIMIT_*`) are not needed for the static deployment and have no effect there. |

Steps:

1. Push this project to a Git repository (GitHub, GitLab, or Bitbucket) or use the Vercel CLI.
2. In Vercel, choose **Add New → Project** and import the repository. Vercel reads `vercel.json`; confirm Framework Preset is **Other**, Build Command is `npm run build`, and Output Directory is `dist`.
3. Click **Deploy**. When the build finishes, open the deployment URL.

CLI alternative from the project folder:

```bash
npm install -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

What happens on the deployment:

- `public/` is validated and copied to `dist/` by `npm run build`. Nothing from `server.js`, `lib/`, `test/`, or local env files is included in the output.
- `vercel.json` adds the same security headers the Express server sends: Content-Security-Policy, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- The browser requests `/api/health`, receives a 404 from the static host, and the app enters demo mode with the notice "no local Translation Studio server was detected". Example chips, sample phrases, and glossary translations all work without any backend.
- To force demo mode on the deployment even if an API happens to be routed there, open `/?demo=1`.

Full local-model translations are not available on a static Vercel deployment: Ollama must run on a machine the server can reach. To use full translations in production, deploy `server.js` to a Node host that can reach your Ollama instance (or a secured remote `OLLAMA_URL`); that setup is outside the scope of this static deployment.

## Security notes

- **Same-origin only**: the server sends no CORS headers, so unrelated websites cannot read its responses from a browser.
- **No open proxy**: clients cannot choose the Ollama URL, model, messages, or streaming mode. The server validates the text and language codes and builds the prompt from a fixed template.
- **Bounded input**: JSON bodies are limited to 16 kB and translation text to 5,000 characters.
- **Rate limiting**: `POST /api/translate` uses a simple in-memory fixed-window limiter per client IP (`RATE_LIMIT_MAX` per `RATE_LIMIT_WINDOW_MS`), with `RateLimit-*` headers and `Retry-After` on 429 responses.
- **Browser hardening**: the HTML has no inline scripts or styles; responses include a restrictive Content-Security-Policy (scripts from self only, styles from self and Google Fonts, images from self and `data:`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and a minimal `Permissions-Policy`. `x-powered-by` is disabled.
- **Local by default**: the server binds `127.0.0.1`. There is no authentication; do not expose it to untrusted networks without a reverse proxy and access controls.
- **XSS-safe UI**: all user and model text is rendered with `textContent`, never as HTML.
- **No secrets in the repository**: `.env` files are git-ignored, `.env.example` contains placeholders only, and no API keys are used.

## Limitations

- **Demo mode is not a general translation engine.** It covers 9 languages and only the bundled 16 phrases and 55 glossary entries. Glossary output is word-for-word, does not reorder words for grammar, and leaves unknown words unchanged. For real translation across the full language list, use the local model.
- **Static deployments cannot use the local model.** The Vercel deployment always runs in demo mode because there is no `/api` backend and no Ollama instance.
- **The static deployment logs one 404 network entry** in the browser console for the `/api/health` probe. This is expected and harmless.
- **Ollama is required for full translations** and must have the model pulled (`ollama pull translategemma`). If the model is missing or the server is down, the UI falls back to demo mode and says why.
- **No streaming or batching**: each translation is a single request; only one translation runs at a time per tab; requests time out after `OLLAMA_TIMEOUT_MS` (default 2 minutes).
- **Rate limiting is per process and in memory.** Counters reset on restart, and proxy headers are not trusted, so it is intended for local or single-instance use.
- **Language coverage is not uniform.** `public/languages.js` contains 580+ codes including many regional variants; the model may treat a variant as its base language, and some demo-only languages are not supported offline.
- **Google Fonts dependency for ideal typography.** Inter and Outfit load from Google Fonts; offline the page falls back to the system sans-serif font and remains fully functional.
- **The `/api/health` check runs on page load.** A backend that starts after the page was loaded is picked up on the next refresh.

## License and attribution

- Released under the **ISC License**. See [LICENSE](LICENSE).
- **Gemma** and **TranslateGemma** are trademarks of Google LLC; this project uses the model through Ollama for identification and interoperability purposes only and is not affiliated with or endorsed by Google.
- **Ollama** is a trademark of Ollama; this project talks to a locally running Ollama server and is not affiliated with or endorsed by Ollama.
- **Inter** and **Outfit** fonts are served through Google Fonts and are licensed under the SIL Open Font License.
- Translation prompts follow the TranslateGemma instruction format recommended for the model.
- Third-party npm dependencies (Express, open, and their transitive dependencies) retain their own licenses; see `package-lock.json` and each package's license files.
