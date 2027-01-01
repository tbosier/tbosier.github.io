# tbosier.github.io

Personal portfolio site for Taylor Bosier. Static HTML, CSS and vanilla JS.
No build step, no dependencies. GitHub Pages serves it straight from `main`.

## Layout

```
index.html            Personal homepage with links to work and contact details
trucking/index.html   Standalone simulation of a truckload carrier
cv.html               Resume page with an inline PDF viewer
404.html              Styled not-found page
about.html            Redirect to the home page (old links)
portfolio.html        Redirect to the home page (old links)
pre-ai/               The site as it stood in May 2025, kept verbatim.
                      Marked noindex.
robots.txt
sitemap.xml

assets/js/system/     The decision engine: world, forecast, price, commit,
                      dispatch, and pipeline.js, which runs them in order
assets/js/home/       Simulator UI with kit.js (shared drawing helpers),
                      sequence.js (the page), boot.js (runs and redraws it)
assets/css/profile.css  Homepage styles
assets/js/cats.js     The homepage cats: click them and Louie nuzzles Hamlet.
                      The drawing is assets/images/cats.svg
assets/fonts/         EB Garamond and its SIL Open Font License
assets/css/home.css   Simulator styles
assets/css/styles.css The older stylesheets and assets/js/main.js still serve
                      cv.html and 404.html
assets/css/door.css,  Unused since the home page changed; due for removal
assets/js/door.js
brain/                Taylor's Brain. A separate page with its own design
                      system; see below. Marked noindex.
resume/               The LaTeX source the PDF is built from
assets/resume/        The published resume PDF
assets/images/        Portrait, favicons, social card
tests/system/         Node tests for the engine
tools/verify/         Independent checks of the engine in Python
```

## Trucking simulator

The page invents a desert truckload carrier from a seed and runs it through
five stages, each drawn as a large word with a small diagram of what goes in
and what comes out:

- History: five years of weekly loads and brokered rates on nine lanes.
- Forecast: a Kalman filter with a posterior over its variances. Next
  quarter's loads, 50, 80 and 95% HDIs, and 400 scenarios. The HDIs are
  exact when the posterior has one hump; with more, `hdi` returns outer
  bounds that can hold more than their share, and the page says so.
- Price: lane rates a mile by empirical Bayes, pooled toward their region,
  and 400 rate scenarios paired with the demand scenarios.
- Commit: a two-stage stochastic program that promises a 700-truckload fleet
  across the lanes. When the fleet binds it bisects on the fleet's shadow
  price, and when it does not each lane takes its own best promise. A lane
  whose marginal values are not concave sends the whole plan to an exact
  dynamic program.
- Dispatch: a greedy first-week assignment, best of 40 randomized passes,
  with a simplified 11-hour driving limit and 10-hour rests.

The simulator's heading, links and footer are in `trucking/index.html` so
they appear before the engine runs and stay if a script fails. `boot.js`
runs the engine after the first paint. Keep the header in `sequence.js`
and the static copy in `trucking/index.html` in sync.

Every figure on the page is computed from the run. The fixed inputs are the
fleet, the own and idle truck costs, the driving rules and the counts of
scenarios and passes; the footer says so. If you change a model, run the
tests and the two checks:

```sh
node --test tests/system/*.test.js
python3 tools/verify/check_forecast.py 20261201
python3 tools/verify/check_handoff.py 20261201
```

The checks need numpy, scipy and statsmodels.

## Taylor's Brain

The archive remains available at `/brain/` for existing bookmarks.

`brain/` is a single page of eight rooms (two of them closed for now, see
below), one mounted at a time from
`data-room` on `<html>`, each an independently scrolling field with its own
ground, its own entrance and its own personality. It deliberately does **not**
share `styles.css`: a darkroom that followed your light-mode preference would
not be a darkroom.

- **Fig. 001**, the map. A branching ink drawing that is a fresh draw on every
  visit. The spine of each limb is a discrete Brownian bridge pinned at the
  origin and at that limb's terminal, with excursions past ±105 user units
  clipped so an unlucky draw cannot leave the plate — which is why the caption
  says *clipped* and not just *bridge*. The side growth is a branching process
  with Poisson(λ) offspring and λ = 1.75 × 0.62 per generation. Note that this
  is **not** subcritical: the first two generations have mean 1.75 and 1.09,
  and only from the third does the mean fall below one. Termination is
  guaranteed by the four-generation cap and a segment budget, not by the
  criticality, and the caption says so. The terminals, one per open room, are
  *not* sampled — they are the navigation. The seed is printed under the plate, and
  `?seed=<n>` reproduces a draw you liked.
- **Uncertainty** — a posterior that breathes. The pointer supplies the data:
  across is the sample mean, up is the sample size. Conjugate normal update
  with known variance: prior N(0,1), each observation carrying variance 1, so
  the posterior precision is 1+n and the mean is n·x̄/(1+n). The band is the
  central 89% interval, drawn at z = 1.5982, the 0.945 normal quantile. Four
  scraps carry real writing; a fifth is blank on purpose.
- **Photographs** (closed) — a contact sheet, cursor replaced by a working loupe.
- **Machines** — a schematic of a forecasting pipeline with components you can
  inspect. **Every figure on that plate is invented and the plate says so.**
  The shape is real; the numbers are not, and no employer's data belongs there.
- **Familiars** (closed) — the cats, hung as a formal exhibition.
- **Current obsession** — Rust, as a man page crossed with a photocopied zine.
  Replace this room when the obsession changes; that is the point of it.
- **Opinions nobody requested** — an index of opinions, newest first, and
  each opinion on its own page: `#/opinions` is the index and
  `#/opinions/002` is one piece. The room's `page()` hook shows the piece and
  hides the rest; an id with no piece behind it lands on the index. Each
  piece also links to its shareable page under `writing/` (below).

  Opinion 002, "Vibe coding is a skill issue", is a plain essay with no
  exhibit. It comes out of interviewing engineers who were allowed any AI tool
  in the open. An earlier version mocked candidates (their credentials, an
  overlay, "Windows-brained"); those lines were cut, and the essay now argues
  about tools and skill.

  Opinion 001 is argued properly, with the paper that supports it *and* the
  paper that complicates it, and a live exhibit that demonstrates the claim
  rather than asserting it.

  The claim is **not** "charts should have transitions". Bars that tween on a
  filter change are table stakes; Power BI and Tableau have shipped that for
  years, and the essay concedes it out loud as *act one*. The claim is that **a
  dashboard should be able to explain any number it shows, and an explanation
  is a sequence** — so *act two* lets you click any bar and watch it come apart
  into the four terms that produced it, one at a time, landing back on the
  height you started from. A BI tool will not do that, because its unit of
  composition is the chart and the thing being explained is one mark.

  Two rules keep the exhibit honest. **The series is generated from those four
  terms, not typed in** — see `COMP` and `SEASON` in the opinions module — so
  the waterfall cannot drift out of agreement with the bar; change a term and
  every total changes with it. And **both charts in act one carry the hover
  readout and the drill-down**, so the only difference between them is the
  transition. Giving the animated one exclusive access to exact values would
  stop the comparison isolating animation, which is the exact confound the
  Tversky review it cites is about.
- **Things which currently have no purpose** — a dead end, and a note to future
  Taylor kept in `localStorage` and sent nowhere.

There is also a curated shell on `` ` `` or the `$_` in the corner. `cd math`
and friends are real navigation. `sudo rm -rf self-doubt` asks for a password
and, whatever you type, reports that self-doubt remains installed.

**Closed rooms.** Photographs and Familiars are still stock: the contact sheet
pulls from `picsum.photos` and the cats from `cataas.com`. A room full of
strangers' photos and someone else's cats is the opposite of personal, so both
are closed until real ones exist. `CLOSED` at the top of the router in
`brain.js` lists them: a closed room has no branch on the map, no directory in
the shell, and its address opens the map. Delete its line there to open it
again, once the real photographs are in.

**Constraints that still apply in here.** Reduced motion collapses every
entrance and every transition — including, pointedly, the one chart that is
arguing in favour of animation, which then says on the page that it has just
undercut itself. Nothing uses `innerHTML` for text. No employer's data, corpus,
customer or commercial term appears anywhere, exactly as on the front of the
site.

## Working on it

There is nothing to install. To preview locally:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Open a file, edit it, refresh. That's the whole workflow.

## Updating the résumé

The résumé is authored in LaTeX at `resume/tbosier_resume2.tex`, in this repo,
so the source and the published PDF version together. Build it and copy the
result to where Pages serves it:

```sh
cd resume && pdflatex -interaction=nonstopmode tbosier_resume2.tex && cd ..
cp resume/tbosier_resume2.pdf assets/resume/tbosier_resume2.pdf
```

The build artifacts `pdflatex` leaves in `resume/` are gitignored; the PDF is
committed only at `assets/resume/`, so there is one published copy and no
second one drifting behind it.

**It fits on one page, and the preamble is tuned so it only just does.** Adding
a bullet will push Education onto page two. Check the page count before
committing:

```sh
pdfinfo assets/resume/tbosier_resume2.pdf | grep Pages
```

Then bump the "Last updated" line in `cv.html`. Both the nav button and the
hero's download button point at `assets/resume/tbosier_resume2.pdf`.

## Writing

`writing/` holds the math pieces and the shareable copy of the opinions room:
one static page per piece at a clean URL, with a canonical link, Open Graph and Twitter tags (each
essay has its own 1200x630 card), JSON-LD, a share button (`share.js`: the
share sheet on phones, the clipboard elsewhere), an RSS feed at
`writing/feed.xml`, and sitemap entries. These pages are the canonical ones;
the room in `brain/` keeps its own copy of the opinions for the art and links
to them.

`writing.css` copies sections 1, 2 and 11 of `brain/brain.css`, and
`exhibit.js` is Opinion 001's exhibit lifted from `brain/brain.js`. Change
either original and the copy here has to follow.

Publishing a new opinion:

1. Add the piece to the opinions room in `brain/index.html` (a
   `data-op-piece` block and a line in its index), with a `[ shareable page ]`
   link like the others.
2. Copy an existing `writing/<slug>/index.html`, change the slug, title,
   description, date, canonical and og:url, JSON-LD and the essay body.
3. Make its card: render a 1200x630 PNG to `writing/<slug>/card.png`.
4. Add it, newest first, to `writing/index.html`, `writing/feed.xml` (and bump
   `lastBuildDate`) and `sitemap.xml`.

A math piece skips step 1 and has three more files in its folder: a NumPy
script that runs every test in the text, the `results.json` it writes, and
a `figures.js` that draws them. `writing/math/` has the shared styles and the
browser's copy of the arithmetic. Equations and code blocks are filled in by a
build step, so readers load no math library and the code on the page is always
the code in the script:

```sh
cd tools/writing && npm ci && cd ../..
(cd writing/<slug> && python lanes.py --json)   # after changing the script
node tools/writing/build.mjs <slug>             # add --check to only compare
node --test tests/writing/
```

KaTeX's stylesheet and fonts are vendored in `assets/vendor/katex/` (woff2
only). Keep their version in step with `tools/writing/package.json`.



- **Nothing confidential.** No employer's corpus sizes, customer names,
  contract terms, or internal counts, on the page, in the résumé, or in a
  canvas constant. Describe the work and the method; leave the scale vague.

- **Colors, spacing, radii, easing** are CSS custom properties at the top of
  `styles.css`. Change a token, not a rule.
- **Dark mode** redefines only the tokens under `:root[data-theme="dark"]`.
  An inline script in each page's `<head>` sets the attribute before first
  paint so the page never flashes the wrong theme.
- **Animation** is opt-in per element: add `class="reveal"` and it fades up
  when scrolled into view. Wrap a group in `data-stagger="80"` to cascade its
  direct `.reveal` children 80ms apart.
- **Reduced motion** is honored globally: every animation collapses to its
  finished state under `prefers-reduced-motion: reduce`. Test it before adding
  anything new.
- **Metrics** count up from zero: `data-count="1200"` with optional
  `data-prefix`, `data-suffix`, and `data-decimals`.
- **Palettes** are token sets. Each one owns a light and a dark pair, written
  as `:root[data-palette="x"]:not([data-theme="dark"])` and
  `:root[data-palette="x"][data-theme="dark"]` so both sit at the same
  specificity. Anything filled with `--brand` takes its text color from
  `--on-brand`, never a hard-coded white: in dark palettes `--brand` is light.
- **Canvas modules** must survive being measured at zero size, because a panel
  inside a closed tab reports no dimensions. Defer first paint until a real
  measurement arrives rather than returning early.
