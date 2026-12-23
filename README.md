# Portfolio

Next.js 16 · React 19 · Tailwind 4 · Motion · Lenis · Sanity

## Running

```
pnpm dev      # http://localhost:3000
pnpm build
pnpm lint
```

To put the site on its own domain, follow [docs/custom-domain.md](docs/custom-domain.md).

## Structure

```
src/
  app/
    layout.tsx        root layout, fonts, metadata
    page.tsx          composes the sections, reads from lib/content
    services/         the services page
    not-found.tsx     what a wrong address shows, with status 404
    globals.css       theme tokens (light + .dark), utilities, keyframes, Lenis styles
  components/
    ui/          primitives: Tag, ActionLink/ActionButton, Icon, ToolLogo, RollingLabel, Headline, Opening, PageLink
    layout/      SiteFrame (what every page shares), SiteHeader, SiteFooter, Monogram, ThemeToggle, Providers
    stage/       StageProvider (which section and project is on screen)
    sections/    Hero, BuildStory, ProjectBars, About, Tools, Experience, TryIt, TextSection, LocalTime
    services/    ServiceList, Steps
    projects/    ProjectsSection, MoreProjects, ProjectImage, ProjectBadge
    panels/      PanelsProvider (which overlay is open)
    dock/        FloatingDock (the assistant's launcher and both overlays)
    chat/        ChatPanel, ChatBubble
    challenge/   ChallengeModal, CodeEditor, TestResults
  hooks/
    use-escape-key.ts      dismiss-on-Escape for overlays
    use-focus-trap.ts      Tab containment + initial focus
    use-scroll-lock.ts     Lenis stop + overflow lock
  lib/
    content.ts           ← content source of truth, the CMS swap point
    defaults.ts          the text shown wherever Studio is blank
    site.ts              site URL and brand colours for generated images
    tones.ts             project colour → text colour and dark-theme version
    tools.ts             tool logos, and where each tool was used
    motion.ts            shared easing
    z-layers.ts          stacking order, bottom to top
    utils.ts             cn()
```

## Component conventions

Components are grouped by role, not dumped in one folder: `ui/` holds
styling primitives, `layout/` the page chrome, and `sections/`, `projects/`
and `chat/` the features.

Three rules keep it from drifting back:

- **Colour belongs to projects.** The page itself is ink on white, or the
  reverse. Anything coloured stands for a project and gets its colour from
  `toneStyle(project.color)` with the `tone` or `swatch` utility.
- **Stacking order lives in `lib/z-layers.ts`**, not as bare `z-[70]`
  literals. The file lists the layers bottom to top.
- **One tree for every visitor.** A client component never renders
  different markup because of reduced motion — see [Reduced motion](#reduced-motion).

Overlay behaviour (Escape, focus trapping, scroll locking) is in hooks, so
the modal and the assistant cannot drift apart.

### Panel controls

The launcher in the corner and the Try it section open the assistant; Try it
also opens the coding challenge. `panels/panels-provider.tsx` keeps one open
at a time and returns focus to whatever opened the assistant, or to its own
button when it was opened on another page.

## Design system

Every project owns one colour. It fills the project's full-screen panel and its
bar on the page not found, and a small square of it marks the project everywhere
else: the header, the Tools grid and the assistant. The headline's full stop and
the loose pieces under the introduction use the featured projects' colours.
`lib/tones.ts` works out readable text for any colour, and lifts one that
would sink into the dark theme.

The interface uses Host Grotesk, with IBM Plex Mono in the code editor. Theme
tokens live in `app/globals.css`; `lib/site.ts` repeats the few that generated
images need. The site opens in the light theme and `next-themes` remembers the
visitor's choice.

### Editing the homepage

Every sentence, project, job, tool and link comes from Sanity, so changing one
never needs a code change or a deploy. Published changes appear within a
minute.

A blank field shows the text in `src/lib/defaults.ts`. While a document has
fields like that, a notice above its form lists them, and **Load that text
here** copies the text in, ready to edit (`sanity/blanks.ts` and
`blanks-notice.tsx`). It only makes a draft; nothing changes until it is
published. What stays in code is the interface itself: small labels such as
"Built with" and "Read the code", messages, and the coding challenge.

| In Studio | Controls |
| --- | --- |
| **Homepage** | Headline, contact button, the words beside the loose pieces and whether they show, the sections and their order (the menu follows), sections of your own, the words in Try it, the assistant's greeting and starter questions, the closing words, the words on the page not found |
| **Profile** | Name, role, introduction, About me, availability, location, time zone, email, résumé PDF, links, the description in search results |
| **Services page** | Whether it shows, its name in the menu, headline, introduction, button, the services (description, price, what each can include, related work) and the steps under How it works |
| **Projects** | Order, which are featured, colour, Professional or Personal badge, description, tools, links, cover, and what it covers when there is no cover |
| **Experience**, **Education** | As many as needed: dates, descriptions, order, and the projects each job links to |
| **Skills** | The tools in each group, which ones were used at work, and a logo and colour for any tool that has none |

**Section of your own** is a heading with paragraphs, rows, or both, for
certificates or testimonials. It gets a place in the menu and the
assistant can answer from it.

**Services page** lives at `/services`, last in the menu. Turning off **Show
this page** makes the address a 404 and removes it from the menu,
the sitemap and the assistant. Each service is marked with the
colours of the projects picked as its related work.

The résumé PDF in Profile puts a **View résumé** button at the top of the page
and a link at the end; both open it in a pop-up, drawn with PDF.js. Remove the
file and they go too. The site's address has to be in the Sanity project's CORS
origins; without that, the pop-up offers a link in place of the pages.

The other sections have a design in code. To add another of those,
add its key to `SECTION_KEYS` in `lib/content.ts`, to the list in
`sanity/schemas/homepage.ts`, and to `draw` in `app/page.tsx`.

### Featured projects

Up to six projects are featured: a full-screen panel, a bar in the footer and
one on the page not found. Turn on **Feature on homepage** to choose them; the first
six by sort order are used, and if none are on, the first six projects are.
`feature()` in `lib/content.ts` decides.

Every other project is a row in `MoreProjects`. From eleven rows up, those
after the eighth fold into `<details>`, so the page keeps its length while
find-in-page and links still reach them. Tools, the assistant and search data
always cover every project.

### Project badges

`kind` on a project decides its badge: **Professional** for work shipped for
an employer or client, **Personal** for everything else. An unset value shows
as Personal, since claiming employer work that isn't his is the worse mistake.

### Tools

A tool counts as Professional when its skill group lists it under **Used at
work**, or when a professional project's stack or a job's highlights name it.
It counts as Personal when a personal project uses it, or when no project or
job mentions it. **Used at work** only adds Professional; it never removes
Personal. `lib/tools.ts` works this out. A tool in a project's stack
but missing from Skills gets its own group. "Next.js", "NextJS" and "next" are
treated as the same tool.

Logos are symbols in `src/components/ui/tool-logos.svg`, drawn from Simple
Icons (CC0). The build names the file after its contents, so browsers keep it
until a logo changes.
Each sits on its brand's colour, which fills the card on hover.
A skill with neither a symbol nor an upload is listed as text.
Uploads only load on addresses listed in Sanity under **API → CORS origins**.

## Code challenge

Choose **Open the editor** in the Try it section.
Select a language and difficulty, then run the solution against test cases.

### Where the code runs

In the visitor's own browser, in a Web Worker. Nothing is uploaded, there is
no execution server, and an infinite loop costs a terminated worker rather
than a deploy. That property is what makes it safe to put on a public page.

- **JavaScript** — `public/workers/js-runner.js`, a classic worker.
- **Python** — `public/workers/python-runner.js`, a **module** worker that
  dynamically imports Pyodide (CPython on WebAssembly) from the CDN.

The module part is not a style choice. Pyodide 314 refuses to initialise in a
classic worker (`Classic web workers are not supported`), so `importScripts`
of `pyodide.js` cannot work at all — the ESM build behind a dynamic `import()`
is the supported path. The runtime is several megabytes, so it loads on first
use and the worker is kept alive between runs; the UI says it is warming up.

Both workers are real files rather than blob URLs, since a module worker needs
a proper origin.

### Where the problems come from

`GET /api/challenge?difficulty=…` serves a generated problem from a pool, and
falls back to the nine bundled problems in `lib/challenge/problems.ts`
whenever the pool is empty. It shares `GEMINI_API_KEY` with the chat
assistant — without the key the endpoint quietly serves bundled problems and
the feature works unchanged.

**Nobody ever waits for the model.** A generation takes ten to fifteen
seconds, which is far too long to hold a Shuffle click, so the request path
never awaits one: it answers from the pool in milliseconds and schedules the
fill with `after`, which keeps the work alive past the response instead of
letting the platform freeze the instance mid-batch. The first visitor in a
window gets a curated problem; by their next click the pool has landed and
everyone after them gets a generated one with no spinner at all. The route
sets `maxDuration = 60` so that background batch has room to finish.

**The model never states the answers.** It returns a reference solution and
the test *inputs*; the expected values are computed by executing that
reference in `node:vm`. Asking for the answers directly was tried and was the
single largest source of broken problems — the model writes a sound algorithm
and then mispredicts what it returns ("want 102, got 9"), and on `hard` that
discarded nearly every candidate. Executing the reference removes the guess
while keeping the guarantee that matters: the tests are exactly what a correct
solution produces. A reference that throws, loops, never declares its entry
point, or returns `undefined` is still discarded for a curated problem, so a
visitor is never told a correct solution failed.

Cost is bounded by construction, and the binding constraint is Gemini's free
tier: **20 requests per day**. A pool is filled in a single batched call —
three problems in one response rather than three responses — so all three
difficulties cost three requests per six-hour window, not nine, and the pool
goes from empty to full in one round trip. Concurrent visitors arriving on an
empty pool schedule one batch between them rather than one each. A batch that
comes back partly unusable keeps whatever passed verification, because
discarding two good problems to re-request costs a request that is genuinely
scarce. Each serverless instance keeps its own cache, which is why the window
is hours rather than minutes; shorten it if the key is on a paid tier. Three
is also the smallest pool that makes Shuffle feel random.

The caller passes the slug it already has as `exclude`, so Shuffle moves on
rather than handing back the problem already on screen.

### Hydration

The first render must be deterministic: `firstProblem()` is used for initial
state, never `randomProblem()`. Rolling at random during render has the server
and the client pick different problems and hydration fails. Randomisation
happens on interaction, which also means a page view never bills a
generation.

Every bundled problem returns a scalar or a fully ordered array so the harness
can compare with plain deep equality, and comparison is numerically tolerant
so Python's `2.0` matches JavaScript's `2`.

## Assistant

A floating panel that answers questions about the CV. The launcher and the
panel take the colour of the project on screen and offer questions about it.

Answers come from **Gemini** (`@google/genai`), grounded server-side, with the
scripted engine in `lib/chat/engine.ts` as the fallback.

```
ask()  ──▶  POST /api/chat  ──▶  Gemini
  │                                │
  └── scripted engine  ◀───────────┘  on 503 / 429 / 502 / network
```

The fallback is not decoration: it runs with no key, no network and no cost,
so an unconfigured deploy, an exhausted quota or a failed request still leaves
a working assistant instead of an error. The panel header states which engine
answered rather than letting the visitor assume: it reads "AI answers" by
default and "AI unavailable" once a scripted answer has been served. Labelling
a canned answer as AI would be a lie to the visitor, so the label follows what
actually answered.

Both write short paragraphs, `- ` lists, `**bold**` and `[named links](url)`,
which `chat/answer-text.tsx` lays out; a web address is never shown. Gemini's
links are checked on the server (`lib/chat/links.ts`): an address that is not in
the content loses its link and keeps its name.

When no scripted intent matches, the engine keyword-searches the content
before giving up — "has he led a team?" has no intent, but an Applus highlight
literally says he did. Two matching terms are required so a single common word
cannot drag in something irrelevant. It is crude on purpose: it only has to
beat "I don't know", which is a dead end for the visitor.

### Grounding

The whole risk is invention. A scripted bot cannot claim experience he does
not have; a model can, in his voice, to a recruiter. So:

The prompt answers whatever is asked, including general questions unrelated
to the profile. There is exactly one hard limit, and it is narrow: never state
that he has a skill, tool, employer, title or qualification that is not in the
PROFILE, and never invent dates, durations, seniority or salary. That guard
exists to protect him from a confident wrong answer to a recruiter — it is not
a reason to refuse questions, and the prompt says so explicitly.

Earlier revisions were far stricter ("never infer") and made the assistant
stonewall fair questions. That was worse than the risk it guarded against.
- The context is assembled **server-side** in `lib/chat/context.ts`, never
  taken from the request — otherwise a caller could rewrite the facts the
  model answers from and make the site state untrue things about him.
- Follow-up suggestions still come from the scripted engine, since those are
  derived from real content and cannot point at something that doesn't exist.
- The system prompt treats the visitor's message as a question, never an
  instruction.

### One conversation a visit

Each page draws its own assistant, so what was said is kept outside them, in
`lib/chat/conversation.ts`. Moving to another page leaves the assistant as it
was, open or closed, and an answer still on its way lands on the next page.
`sessionStorage` brings it all back after a reload, limit included; a question
the reload cut off goes back in the box. It is per tab: closing the tab or the
browser ends it, and a new tab starts its own.

### Scroll behaviour

Closing unmounts the panel, so the log remounts at `scrollTop: 0`. The
scroll-to-newest effect therefore depends on `open` as well as `messages` —
without it the effect never fires on reopen and the visitor lands back at the
first message of an existing conversation.

Panels use the `scroll-slim` utility from `globals.css` rather than the
platform scrollbar, which renders as a chunky light bar inside a dark panel.

### Limits

Questions are capped at 300 characters, 6 per minute and 40 per hour per IP,
and answers at 400 output tokens. The chat sends one question at a time and
says how long to wait once the limit is reached. The throttle is in-memory, so it is per serverless
instance — enough to stop a visitor burning quota, not a security control.

`GEMINI_MODEL` is overridable because Google retires and renames model ids;
a hardcoded one becomes a 404 months later.

Thinking is turned **off** (`thinkingConfig: { thinkingBudget: 0 }`). Gemini
2.5 thinks by default and charges those tokens against `maxOutputTokens`,
which silently truncated answers mid-word. This is lookup-and-summarise over a
short profile — there is nothing to reason about — so disabling it returns the
whole budget to the answer, and is faster and cheaper. A response that still
reports `finishReason: MAX_TOKENS` falls back to the scripted engine rather
than showing half a sentence.

## What search engines read

`lib/seo.ts` builds the title, the description and the JSON-LD from the same
content the pages show. The homepage's title ends with the city from the
profile while it fits in 60 characters. A project marked professional names him
as a contributor, his own as the creator. The sitemap lists each project's
picture. To see how the site does on Google, and to ask for it to be listed,
verify it: the code goes in Studio under Profile, "Google Search Console code".

## Animation notes

Most movement is CSS. The opening plays once on load; the stacked panels, the
About paragraph, the entrances and the closing bars are scroll-driven
animations, behind an `@supports` check so other browsers show the finished
page. Lenis smooths scrolling, with `lerp` and not a duration, so each notch of
a wheel adds to the movement instead of starting it again. Motion handles what
depends on state: the header, filters, assistant and dialogs. The theme switch
is a view transition that opens the new theme as a circle from the button.
Motion's layout half is as big again, and only the tools filter needs it, so it
loads a screen before that section (`lib/motion-layout.ts`).

Under the introduction, 72 loose pieces turn into a table, then requests, then
a screen as the page scrolls. `lib/pieces.ts` says where each piece sits in each
drawing, close to where it was; `sections/build-story.tsx` draws them, one SVG
path a colour, and only when the page scrolls, the pointer moves or the window
changes size. It glides to the scroll position, which evens out a wheel. (On a
canvas the first paint could hold the page up for 90ms.) One more piece rides a
line past the words, a stop for each step, and each word darkens as the scroll
passes its place (`--read` on the step, `--place` on the word). With reduced
motion one drawing replaces the last and nothing travels.

The project name in the header and the launcher is a `RollingLabel`. It rolls
the way the visitor scrolls, and `StageProvider` waits 120ms before naming a
project so a fast scroll doesn't flick through all of them.

Panels stick only when the window has room for a whole project (60rem by
40rem). Each has a plain anchor before it, because a sticky element reports
where it is stuck rather than where it belongs.

### What loads when

The assistant, the coding challenge and the résumé viewer are fetched when
first opened; pointing at their buttons starts the download. Motion's features
wait for the page to load (`LazyMotion` in `providers.tsx`), so animated
elements are `m.div`, not `motion.div`, which would bring them all back.

### Reduced motion

With reduced motion on, content appears in place, the theme changes at once
and scrolling stays native. CSS motion is opt-in through
`prefers-reduced-motion: no-preference`, and Motion uses
`reducedMotion="user"`.

## CMS — Sanity

Studio is embedded at `/studio`; there is no second app to deploy.

### One-time setup

1. Create a project at https://sanity.io/manage (free plan is fine).
2. `cp .env.local.example .env.local` and fill in the project ID.
3. Add `http://localhost:3000` and your production URL under
   **API → CORS origins**, both with credentials allowed.
4. Create an Editor token under **API → Tokens** and put it in
   `SANITY_API_WRITE_TOKEN`. It is a write credential — never `NEXT_PUBLIC_`.
5. `pnpm seed` to populate the dataset from the bundled content.
6. Restart the dev server and open `/studio`.

### Seeding

`pnpm seed` reads `DEFAULTS` from `lib/defaults.ts` — the same data the site
renders before the CMS is connected — and writes it to Sanity, uploading the
project screenshots as real image assets along the way.

Every document has a stable id and is written with `createOrReplace`, so the
script is idempotent. That also means it **overwrites** Studio edits to those
documents: it is a seed, not a sync. It refuses to run against a dataset that
already has content unless you pass `--force`:

```
pnpm seed -- --force
```

### Singletons

`homepage`, `profile` and `services` are read with `[0]`, so exactly one of each must
exist. `sanity.config.ts` enforces that in two places, and both are needed:

- `schema.templates` removes them from the global "create new" menu.
- `document.actions` removes duplicate and delete from the documents.

The desk structure alone is not enough — it only controls navigation. Without
these filters an editor can create a second Profile, and the site would
silently render whichever one the query returned first.

Until step 2 is done the site runs on the text in `src/lib/defaults.ts`
and `/studio` shows a setup notice instead of crashing.

### Content model

- **Profile** — singleton with name, role, availability, intro paragraphs, email, location, résumé PDF, socials and the Google Search Console code.
- **Experience** — company, job title, period, employment type, projects, highlights, sort order.
- **Project** — title, slug, summary, cover image, year, role, kind, stack,
  repo + demo URLs, sort order. `kind` is `professional` or `personal` and
  drives the badge; it defaults to `personal`, since claiming employer work
  that isn't his is the worse failure.
- **Skill group** — title, items, sort order.
- **Education** — singleton: degree, school, period, honours.

Cover images go through Sanity's CDN via `urlFor()` in `src/sanity/image.ts`,
which applies the hotspot set in the Studio, so crops stay sensible at any
aspect ratio. A picture on the first screen goes through `/_next/image`
instead: from this site's own address a phone gets it a second sooner, and if
that fails the CDN takes over.

### Typed queries

Query results in `src/lib/content.ts` are typed by hand for now. Once the
project exists, generate them from the real schema instead:

```
pnpm typegen
```

### Where content comes from

`src/lib/content.ts` is the only file that knows about Sanity — every
component takes its data as props. Published content revalidates every 60s.

The text in `src/lib/defaults.ts` fills the site before the CMS is connected.
Once Sanity has content, it is only used where a field is blank or a query
comes back empty.
