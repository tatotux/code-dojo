# code-dojo · Code practice from tatotux.dev

Free exercises to learn programming from scratch, in JavaScript and Python
(more languages later). It is a static site: **there is no server that runs
code, no database and no accounts.** Each learner's code runs in their own
browser, and their progress stays in that browser.

The interface and every exercise come in English and Spanish. English is the
default; Spanish is picked automatically when the browser is set to Spanish,
and anyone can switch in the top bar.

## How it works

- **Exercises:** files in `site/exercises/`, in this public repository.
  Adding an exercise means opening a pull request.
- **JavaScript:** runs in a fresh Web Worker for every attempt. If it takes
  more than 3 seconds (for example, an infinite loop), the page stops it.
- **Python:** runs with [Pyodide](https://pyodide.org) (Python compiled to
  WebAssembly) inside a Web Worker. It loads once (about 12 MB) and is reused.
  An attempt that takes more than 5 seconds is interrupted.
- **Friendly results:** every test shows what was expected, what the code
  returned, the line of the error and a plain explanation (for example, "did
  you use print instead of return?").
- **Progress:** kept in the browser's `localStorage`. No email, no password.

## Run it locally

Use the Node version in .node-version.

```bash
npm ci --ignore-scripts
npm run setup      # copies the locked Pyodide files into site/vendor/pyodide
npm run dev        # http://localhost:8788 with the same headers as production
npm run validate   # checks every exercise and runs the reference solutions
npm test           # tests the harnesses with typical beginner mistakes
```

## Layout

```
site/                    ← what gets published (Cloudflare Pages output directory)
  index.html, app.js     ← the page
  i18n.js                ← interface text and error explanations (en/es)
  md.js                  ← Markdown → DOM, never HTML (no code injection)
  runner.js              ← creates the workers, keeps time and stops runs
  runner/                ← the workers and the test harnesses
  exercises/             ← the exercises
  vendor/pyodide/        ← Pyodide (downloaded by npm run setup, not in git)
  _headers               ← security headers for Cloudflare Pages
solutions/               ← reference solutions (not published)
scripts/                 ← validate, test, local server, Pyodide download
```

## Exercise format

Each exercise is a folder `site/exercises/NNN-name/`:

| File | Contents |
|---|---|
| `exercise.json` | Level, titles, function name per language, and the tests |
| `README.en.md`, `README.es.md` | The statement in English and Spanish |
| `starter.js`, `starter.py` | The code the learner starts from |
| `solutions/NNN-name/solution.js`, `.py` | The reference solution. The guided mode publishes its lines. |

Example `exercise.json` for a function exercise:

```json
{
  "id": "003-is-even",
  "level": 1,
  "title": { "en": "Is it even?", "es": "¿Es par?" },
  "languages": ["javascript", "python"],
  "kind": "function",
  "function": { "javascript": "isEven", "python": "is_even" },
  "tests": [
    { "args": [4], "expected": true },
    { "args": [0], "expected": true, "hint": { "en": "Zero is even too.", "es": "El cero también es par." } }
  ]
}
```

For the very first exercises, where learners practice printing text, use
`"kind": "stdout"` and give each test the text to print:
`{ "stdout": "Hello, world" }`.

- `level`: 1 First steps, 2 Basic, 3 Intermediate, 4 Advanced, 5 Expert.
- `args` and `expected` are JSON, so they work the same for every language.
- `hint` is optional and shows when that test fails.
- Statements accept simple Markdown: headings, lists, quotes, code and
  `https` links. Never HTML.

### Adding an exercise

1. Copy a similar folder and change the number and the name.
2. Write the statement (English and Spanish), the starter code and the
   solution for each language.
3. Run `npm run index` and `npm run validate`.
4. Open a pull request. GitHub Actions validates everything again.

## Security

The core idea: **there is nothing on a server to attack.** It is static files
on Cloudflare, and the only code that runs is each learner's, in their own
browser.

What is in place:

- **No backend, no database, no accounts, no secrets.** There are no
  passwords to steal and no user data to leak.
- **Learner code runs in a Web Worker**, which has no access to the page,
  cookies or `localStorage`. The workers' security policy
  (`connect-src 'self'`) also stops them from sending data to other sites.
- **Strict Content Security Policy on the page:** only local scripts and the versioned Cloudflare Web Analytics beacon, no `eval`, no iframes, and the page can't be embedded elsewhere
  (`frame-ancestors 'none'`).
- **Trusted Types:** the browser blocks any attempt to inject HTML through
  `innerHTML`, and workers can only be created from the two URLs in `runner/`.
- **Statements are never turned into HTML.** `md.js` builds elements with
  `textContent`, so a `<script>` in a statement shows up as text.
- **Nobody sees anyone else's code.** There are no links to share code, so
  nobody can craft a link that runs something in another person's browser.
- **Pyodide is served from the same site**, pinned to one version and
  downloaded from the official npm registry (which checks package integrity).
  No third-party CDN.
- **Cross-origin isolation (COOP/COEP)** so Python can be interrupted without
  reloading it, plus headers such as `nosniff`, `no-referrer` and a
  `Permissions-Policy` that turns off camera, microphone and location.
- **Limits:** a time limit per attempt and a maximum output size, so an
  infinite loop or an endless `print` can't freeze the tab.

What an attacker **can't** do:

- Break into a server or a database: there are none.
- Steal accounts or user data: there are none.
- Use the site to run code in someone else's browser.
- Inject scripts through a statement or a title.

What **could** happen, and how to guard against it:

- **Someone takes over your GitHub or Cloudflare account.** This is the
  most real risk. Use passkeys or 2FA on both.
- **A malicious pull request gets merged.** Protect `main` (pull request
  required, your review, validation passing) and review changes to
  `site/*.js`, `site/runner/` and `site/_headers` more carefully than a new
  exercise.
- **Someone fakes their progress.** They can, but they only fool themselves:
  there are no rankings or prizes.
- **Traffic attacks (DDoS).** Cloudflare absorbs them; a static site has no
  server to bring down.

If rankings, accounts or code sharing are ever added, this changes and the
security needs a new review.

## Adding more languages

Each language needs: a worker in `site/runner/`, a harness that takes the
code and the `exercise.json` and sends the same messages (`test_start`,
`test_result`, `done`, etc.), its file extension in `app.js` and
`scripts/validate.mjs`, and `starter.*` and `solution.*` files for each
exercise.

Options that run in the browser (WebAssembly), from easiest to hardest:

| Language | How | Approx. size | Notes |
|---|---|---|---|
| TypeScript | Transpile to JS (sucrase or esbuild-wasm) and reuse the JS worker | 0.2–10 MB | The easiest |
| SQL | sql.js or the official SQLite WebAssembly build | 1 MB | Great for beginners |
| Lua | wasmoon | 0.3 MB | Light |
| Ruby | ruby.wasm | 25–40 MB | Works well, heavy |
| PHP | php-wasm | 10–20 MB | Works, heavy |
| C / C++ | clang compiled to WebAssembly | 30+ MB | Slow the first time |
| Java, Go, Rust, C# | Compilers in WebAssembly (CheerpJ, TinyGo, etc.) | Very heavy | Better with an external runner |

**External runner (Judge0, Piston, etc.):** supports any language, but it
means running a server that executes strangers' code. That brings back
everything this design avoids: isolating every run (containers with gVisor
or Firecracker), CPU and memory limits, per-person limits (for example with
Turnstile), monthly costs, and watching for abuse such as crypto mining. Stay
in the browser as long as possible; if a language requires a runner, put it
on a separate domain with no secrets.

## Publishing on Cloudflare Pages

A subdomain such as `dojo.tatotux.dev` is recommended: it stays separate
from the main site, so nothing in the practice area can touch tatotux.dev.

1. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** and
   pick `tatotux/code-dojo`.
2. Build command: `npm run build`. Output directory: `site`. Use the checked-in .node-version without a NODE_VERSION override.
3. In the project: **Custom domains → Set up a custom domain** →
   `dojo.tatotux.dev`. Since the domain is already on Cloudflare, the DNS
   record is created automatically.
4. Every change on `main` publishes automatically, and every pull request
   gets its own preview URL to review first.
5. Check the headers in production with
   `curl -sI https://dojo.tatotux.dev/ | grep -i content-security`.

If you'd rather use a path like `tatotux.dev/practica`, the page uses
relative paths and works under a subfolder, but `site/` has to be copied into
the main site's project (merging the `_headers`) or a Worker has to route
that path. The subdomain is simpler and safer.

## License

MIT. See `LICENSE`.

## Daily Dojo

Run `npm run year` to regenerate the 360 bilingual workshops, 12 practical missions and the guided
blocks for the original exercises. Setup, development, validation and Pages
builds do this automatically. The output in site/year is disposable.
The daily selection uses local calendar dates. Each first solve earns 10 XP
per programming language. Basic mode assembles a reference solution, medium
reveals lines on demand, and advanced keeps a free editor. Guided solutions
are public practice aids. Progress is local to each device and browser.

## Learning path and badges

The catalog has 400 exercises. The 40-lesson path links the 28 originals
and the 12 practical missions in seven stages. The other 360 workshops are
available for practice. Each mission has a bilingual hint, two solutions
and hand-authored test cases in `scripts/missions.mjs`.

The weekly trio rotates on Monday at local midnight. It draws one foundation
exercise, one workshop and one mission. Pass all three within one week in
the same language to earn 30 bonus XP once. Replays count toward the week
and streak. The first-solve date, existing drafts, and base XP stay intact.
Nine badges track milestones. All progress including the dates of successful
practice sessions stays in the same browser storage as before.
