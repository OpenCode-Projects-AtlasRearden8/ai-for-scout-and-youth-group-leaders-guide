# AI for Scout and Youth-Group Leaders

A free, plain-English manual for the volunteer who runs the meeting. It shows you how to use AI for meeting plans, badge worksheets, packing lists, parent updates, and safety drills—without uploading a child's information, inventing safety rules, or trusting a chatbot to make decisions for you.

Written for Cub Scout den leaders, Scout troop adults, Girl Scout troop volunteers, 4-H volunteers, and community or faith-based youth leaders who have limited time and no paid staff.

**Read the manual:** start with [Chapter 1](docs/01-start-here-safely.md), or open the built site at [site/index.html](site/index.html).
**Print the pages:** [printable index](site/printables/index.html).
**Check the sources:** [Chapter 8](docs/08-sources-and-verification.md).

## What is inside

- **Nine chapters** (about 20,000 words) with warm, step-by-step guidance in plain English.
- **Copy-paste prompts** for meeting plans, practice worksheets, packing lists, parent emails, volunteer asks, and safety drills.
- **Six printable pages**: meeting plan, roster, trip checklist, packing list, parent update worksheet, and drill plan.
- **A static HTML site** with no external fonts, trackers, or CDN dependencies.
- **A source list** pointing to current official Scouting America, Girl Scouts, weather, first aid, and emergency-preparedness pages.
- **A no-overclaim rule** for safety language, with examples of what to say and what not to say.

## The safety promise

1. **Official guidance wins.** The Guide to Safe Scouting, Girl Scouts Safety Activity Checkpoints, your council, your charter organization, and your training outrank anything an AI tool says.
2. **No child data in a prompt.** Use roles such as "Tiger 1" or "the child who uses a wheelchair." Never paste names, medical details, addresses, or photos into a public chatbot.
3. **You are the editor.** Check every date, cost, ratio, allergy, access need, and safety claim. AI drafts; you decide.

This is an independent educational resource. It is not published, endorsed, or approved by Scouting America, Girl Scouts of the USA, 4-H, or any council. It is not medical or legal advice. It does not replace Youth Protection Training, first aid, aquatics training, or your council's approval process.

## Requirements

- Node.js 20 or newer (for the build, local server, and offline tests).
- No npm packages and no network connection are needed. The tests use only Node's built-in test runner.

Check your version:

```bash
node --version
```

## Usage

Open a terminal in this project folder, then run the commands below.

### Run the tests

```bash
npm test
```

This rebuilds the HTML site and runs the offline checks: document word counts, local link resolution, required printable fields, license text, the idea gate, and unfinished-content scans. You should see a pass message for every test.

### Build the static site

```bash
npm run build
```

This reads the Markdown in `docs/` and writes chapter pages to `site/docs/`. The hand-written pages in `site/` and `site/printables/` are left alone.

### Serve the site locally

```bash
npm run serve
```

Open [http://localhost:4173/](http://localhost:4173/) in your browser. Press `Ctrl+C` to stop. If port 4173 is busy, use `PORT=8080 npm run serve`.

### Read the Markdown without building

You can open any file in `docs/` directly in your editor or Markdown viewer. The source files are the canonical text. The site is generated from them.

### Print a page

Open [site/printables/index.html](site/printables/index.html) in a browser, choose a page, and use the **Print this page** button. Print in black and white on letter paper. The navigation and print buttons disappear automatically.

## Project layout

```text
.
├── docs/                    Markdown chapters and the printable guide
├── site/                    Static site, styles, print styles, and printables
│   ├── docs/                Generated chapter pages
│   └── printables/          Printable planning pages
├── scripts/
│   ├── build-site.js        Markdown-to-HTML build
│   ├── serve.js             Local static server
│   └── lib/markdown.js      Small Markdown renderer
├── tests/                   Offline Node tests
├── idea.md                  The project gate and verdict
├── STATUS.md                Build and verification notes
├── LICENSE                  MIT
└── package.json
```

## Chapters

1. [Start Here: Use AI Without Putting Kids at Risk](docs/01-start-here-safely.md)
2. [Meeting Plans That Work](docs/02-meeting-plans-that-work.md)
3. [Badges and Worksheets Without the Panic](docs/03-badges-and-worksheets.md)
4. [Trips, Forms, and Packing Without Last-Minute Chaos](docs/04-trips-forms-and-packing.md)
5. [Parent Updates People Actually Read](docs/05-parent-updates.md)
6. [Safety Drills and the No-Overclaim Rule](docs/06-safety-drills-and-no-overclaim.md)
7. [Prompt Library](docs/07-prompt-library.md)
8. [Sources and Verification](docs/08-sources-and-verification.md)
9. [Accessibility and Privacy in Practice](docs/09-accessibility-and-privacy.md)
10. [Printable Index](docs/printables.md)

## Verification

The automated tests check that:

- `idea.md` has the required labeled lines and a `VERDICT: BUILD`.
- `LICENSE` contains the exact copyright line and the MIT permission text.
- The README has a Usage section with runnable commands and credits Asdale Dynamics, LLC.
- At least three chapters have 3,000 or more words, and the manual exceeds 20,000 words total.
- Every local link in the Markdown and HTML resolves to a real file.
- Every generated page has a title, language, viewport, stylesheet, and description.
- The printable pages include the required roster and trip fields and print styles.
- No unfinished markers, secrets, or workflow files are present.

Run `npm test` to reproduce the results. See [STATUS.md](STATUS.md) for the latest verification record.

## Official sources

The manual points to current official pages rather than copying them. Key sources include the [Guide to Safe Scouting](https://www.scouting.org/health-and-safety/gss/), [Scouting America Youth Protection](https://www.scouting.org/youth-safety/youth-protection), [Girl Scouts Safety Activity Checkpoints](https://www.girlscouts.org/en/members/for-volunteers/safety-activity-checkpoints.html), the [National Weather Service](https://www.weather.gov/), and [Ready.gov Kids](https://www.ready.gov/kids). See [Chapter 8](docs/08-sources-and-verification.md) for the full list and a source-log template.

## Privacy and data

This repository contains no real rosters, child names, medical records, parent contacts, or personal data. All examples use fictional or generic descriptions. The printable pages are blank planning forms. Do not add real child data to this repository or to a public AI prompt.

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

Built and maintained by [Asdale Dynamics, LLC](https://dylanasdale.github.io). The manual is education, not medical or legal advice.
