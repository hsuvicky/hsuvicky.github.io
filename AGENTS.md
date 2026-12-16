# AGENTS.md

## Cursor Cloud specific instructions

This repository is a static personal portfolio site (GitHub user site for
`hsuvicky.github.io`). It is plain HTML, CSS, and vanilla JavaScript with **no
build step, package manager, framework, or third-party dependency**.

### Services

There is a single "service": a static file server. Serve the repository root and
open the site in a browser:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Section URLs such as
<http://localhost:8000/#projects> and preserved paths like `/about/` and
`/hobbies/` resolve as they do on GitHub Pages.

### Lint / test / build

- There is no build step. GitHub Pages publishes the static files directly; the
  `.nojekyll` file disables Jekyll processing.
- There is no automated test suite or linter configured in the repo. Validate
  changes by loading the affected pages in a browser and exercising the
  interactive behavior (theme toggle, mobile nav, active section highlighting)
  defined in `script.js`.

### Non-obvious notes

- `index.html` references `styles.css` and `script.js` with cache-busting query
  strings (e.g. `styles.css?v=20260730-50`). When editing those files, the
  version query string does not need to change for local dev, but a hard refresh
  may be required to bypass browser caching.
- Interactive behavior (theme persistence via `localStorage`, mobile navigation,
  active-section state) lives in `script.js`; the site must remain usable with
  JavaScript disabled, so content and anchor navigation should not depend on it.

## Permanent editorial voice

Write like a thoughtful, accomplished, slightly opinionated 30-year-old product leader living in New York who has a personality outside work. Sound conversational, intelligent, understated, self-aware and occasionally dry. A senior executive should find it professional and a friend should recognize Vicky. She is comfortable with her accomplishments and has nothing to prove.

### Writing rules

- Use natural, complete sentences of varied lengths and contractions where they sound right.
- Prefer specific personal details to abstract descriptions. Let accomplishments establish credibility without embellishment.
- Preserve the author's own words, opinions, quirks and individuality. Trust readers to infer competence and personality. Use subtle humor sparingly and never force a punchline.
- Never invent experiences, preferences, motives or anecdotes. Verify factual claims and distinguish planned work from delivered work.
- Write about hobbies as you would over coffee with a colleague you like. Sometimes people simply enjoy things. Do not make boxing teach resilience, gaming demonstrate strategic thinking, travel broaden perspectives, pets teach patience or side projects prove entrepreneurial spirit.

### Interface copy

Treat every word as taking up valuable space. Text must communicate necessary information or enable an action. Audit all visible text before committing. Delete copy that adds no information or personality. If removing interface text preserves comprehension, navigation and functionality, delete it. Do not rewrite unnecessary copy or invent copy to fill space. Prefer whitespace.

Use a single descriptive heading. No eyebrow headings, uppercase labels above headings, decorative metadata, badges, category labels, numbered sections, taglines, promotional descriptions, motivational statements, redundant subtitles, clever headings for ordinary things, explanations of obvious controls or invented terminology. Keep accessible names for controls.

### Strictly avoid

- Inspirational LinkedIn language, corporate marketing copy, personal branding clichés and artificial profundity.
- Forced wit, excessive sass, manufactured relatability and tying hobbies to professional skills.
- Never use interpuncts or em dashes in site copy, browser titles or print layouts. Use spacing for distinct fields and “to” for date ranges. Keep hyphens in names like EY-Parthenon.
- Excessive punctuation, formulaic AI sentences, contrastive framing such as “It's not X, it's Y,” dramatic fragments, rhythmic three-part lists and generic closing summaries.
- “At the intersection of,” “deeply passionate,” “when I'm not,” “my journey,” “fuel my curiosity,” “constantly evolving,” “intentional,” “grounded in,” “driven by” and “a little bit of everything.”

### Before committing any copy

1. Would a real person actually say this out loud?
2. Could this sentence appear on thousands of other personal websites?
3. Is this trying too hard to make the author sound interesting?
4. Does this detail tell us something specific about her?
5. Would removing this sentence improve the page?

Rewrite or delete anything that fails these checks. Preserve facts and the visual design unless a layout adjustment is necessary for the writing. Keep the blobs in the header and preserve the jumping video and animated contact link on About.
