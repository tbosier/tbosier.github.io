# One system: the home page as a single decision pipeline

Date: 2026-12-03. Status: draft for Taylor's approval.

## Intent

Taylor's worry is that the home page reads as a multi tool: five unrelated
demos (a rebate forecast, freight capacity, freight pricing, a depot routing
toy, an agents walkthrough, a contracts walkthrough). The audience is a
hiring panel for a forecasting role at a frontier AI lab, or a PhD admissions
committee. What sells to them is one coherent system whose parts depend on
each other, shown more than described.

So the home page becomes one invented truckload carrier, run end to end in
the browser. Two estimates feed one decision, and the decision is carried
out: Forecast says how many loads each lane will want next quarter, Price
says what the market will charge for a load on each lane, Commit decides
how much of the carrier's own fleet to promise each lane given both, and
Dispatch runs the first week of that plan. The numbers really pass from
stage to stage: draw a different history and everything downstream moves.

Taylor also asked for:

- No "data scientist" title in the introduction. The line is "I enjoy
  building decision systems." (his words, kept close).
- The About line "I like problems where someone has to act on the answer,
  which narrows things down a lot." goes.
- Far fewer words. More show, less tell. Pretentious on purpose and very
  well made, like a portfolio submitted to OpenAI or to a PhD program.

## Approaches considered

1. **One business, one pipeline (chosen by Taylor).** One invented carrier,
   four stages, numbers flow between them. Biggest build. The rebate cash
   forecast is replaced by a freight demand forecast.
2. **One frame, same studies.** A drawn system map hosting the existing
   studies as stations. Cheap, but the numbers do not connect, so a careful
   reader still sees separate demos. Rejected for that reason.

## Goals

- One seeded, invented world shared by every stage.
- Four stages, each a live computation on what earlier stages produced:
  Forecast and Price (two estimates), then Commit (the decision), then
  Dispatch (the first week of it).
- A visible handoff: at every boundary the page shows what was passed on,
  such as loads forecast with an interval, the market rate with an interval,
  loads committed to the own fleet, loads expected to go to outside
  carriers, and the week's loads and empty miles. These figures are
  computed, never typed.
- One control: "Draw another history" reseeds the invented past (the noise,
  not the lanes' density or the contract terms) and every stage refits and
  recomputes. It shows the pipeline is general rather than tuned to one
  picture.
- Prose above the work record under about 350 words, not counting figure
  labels and folded method notes.

## Non-goals

- Real data of any kind. Everything in the pipeline is invented and labeled
  so.
- The résumé page (`cv.html`), the résumé PDF, `/brain/`, `/writing/` and the
  `pre-ai` archive. They keep the current catalogue look.
- A general simulation tool. The world is fixed except for the one control.

## Anti-goals (failure even if it works)

- Numbers that only look connected: any handoff figure that is typed in, or
  computed separately from what the next stage actually uses.
- A claim the code does not support, or anything that implies the pipeline is
  a production system or uses employer data.
- The generic generated look (see the house rules in `~/.claude/CLAUDE.md`):
  centered hero with a pill, three equal cards, stat bars, count-ups,
  coloured-left-border cards, fade-in on every scroll, "01 / 02 / 03".
- Precision the data lacks: every estimate drawn as a dot or line with its
  interval; axes that do not start at zero say so.
- Unreadable on a phone.

## Constraints

- Static GitHub Pages site, no build step, vanilla JS, no new dependencies.
- No dollar figures or IP from Stryker. Rust and TypeScript are never
  presented as hand written; Taylor's languages are Python and SQL.
- WCAG AA contrast, computed with
  `~/code/claude-config/skills/catalogue-design/check-contrast.mjs`.
- Every changed asset link carries a `?v=` version so a returning browser
  cannot pair new markup with an old `main.js` (this happened on
  2026-12-01).
- Total compute on load under about 300 ms on a laptop; nothing blocks first
  paint.

## The world

One invented carrier on nine lanes, the nine already shared by the Capacity
and Pricing studies: LAX to PHX, CHI to ATL, DFW to DEN, PHX to SLC, DET to
CLE, OAK to LAS, HOU to MEM, ATL to JAX, MSP to OMA. A fleet that can carry
700 loads a quarter.

The business: the carrier's customers tender loads on these lanes. The
carrier promises some of its own fleet to each lane under contract for the
quarter. A load beyond that promise is brokered to an outside carrier at the
market rate. A promised truck the lane does not fill costs the carrier
anyway (it sits or repositions empty). So for each lane: `c` is the own
fleet's cost per load, `s` is the market rate for a brokered load, and `p`
is the cost of a promised truck left unused. `c` and `p` are contract and
operating terms, typed in as inputs and labeled so. `s` is not typed: it is
Price's estimate.

One seeded generator (`assets/js/system/world.js` or similar) produces five
years of weekly history: loads per lane per week and the market rate paid on
each brokered load. Dense lanes run every week; thin lanes move only now and then (PHX to
SLC opened this quarter). One market path is shared by every lane, so lanes
move together. The generator's true parameters are never read by any stage.

## The four stages

Order of computation: Forecast and Price are independent; Commit needs both;
Dispatch needs Commit and one drawn week.

**Forecast.** Next quarter's demand per lane, as a joint distribution.
The network total is forecast with the structural time series model already
built and checked against statsmodels (`assets/js/forecast-model.js`: level
with drift, stochastic seasonal, noise; Kalman filter; variances by maximum
likelihood over a grid), on monthly network volume. Each lane's share of the
total is partially pooled: dense lanes are pinned by their own history, thin
lanes borrow from the network. Output: 400 joint scenarios of next-quarter
loads by lane, correlated through the shared total. The backtest stays
(network level, against the run rate and a seasonal naive forecast).

**Price.** The market rate per lane, from the existing Pricing model
(hierarchical rates, thin lanes shrunk toward their region, a band that
widens with the horizon), fitted on the generated rate history. Output: each
lane's expected market rate for next quarter with its interval. The expected
rate is Commit's `s`; the interval is drawn into Commit's scenarios, so a
lane whose rate is poorly known is riskier to leave to the market.

**Commit.** The existing Capacity program (two-stage recourse, sample
average approximation, Lagrangian decomposition on the fleet constraint),
unchanged in method. Its 400 scenarios now pair Forecast's demand scenarios
with Price's rate draws, instead of its own spread formula and typed spot
costs. Output: own-fleet loads promised per lane, the shadow price on the
fleet, expected loads brokered out, expected unused promises, and the value
of planning on the distribution rather than the mean.

**Dispatch.** The first week of the quarter, drawn from the Forecast
scenarios: on each lane, the own fleet hauls up to a thirteenth of its
promise and the rest is brokered. The own fleet's loads have pickup days and
cities. Tractors start the week at their domiciles; each load goes to a
tractor, and a tractor that ends one load in one city drives empty to the
next pickup. The assignment that cuts empty miles is found with a chaining
heuristic (the current randomized-insertion and greedy-cover code, adapted),
labeled as a heuristic with no bound. Drawn as a time and distance graph in
the manner of Marey's train schedule: one line per tractor across the week,
solid when loaded, dotted when empty. Output: loads hauled, loaded and empty
miles, tractors used. The tractor count matches the fleet's 700 loads a
quarter.

## The visual direction

Lineage: the *Album de Statistique Graphique*, published by the French
Ministry of Public Works from 1879 to 1899. It charted freight tonnage on
railways and canals as flow maps on cream paper, in Charles Minard's
tradition, and it sits next to Étienne-Jules Marey's train schedule graph as
the founding work of logistics graphics. The subject here is freight flow,
so the reference is earned, and it gives the page a reason to be a set of
large printed plates rather than a web app.

- **Palette:** the approved catalogue tokens, unchanged. Paper `#eeede9`,
  ink `#141414`, muted `#46433e`, faint `#5f5b54`, International Klein Blue
  `#002fa7` as the only colour, with its soft tint `#dde3f1` for interval
  bands. Flow widths are Klein at graded tints; uncertainty is the paler
  outer band of a flow.
- **Type:** Bodoni Moda for titles, Spectral for text, IBM Plex Mono for
  figures and method lines. Approved on 2026-12-01.
- **Layout:** the page is a folio of plates.
  - Opening plate: "Taylor Bosier" and "I enjoy building decision systems."
    beside the system map itself, large and live. The map is the nine lanes
    drawn as flows whose widths are the forecast, with the handoff figures
    set along the edge like a plate's legend.
  - Four plates, one per stage, in the order Forecast, Price, Commit,
    Dispatch. Each is one large figure at full measure, a
    title of two to five words, one sentence, and a mono line with the
    method and "invented data". The longer method note is folded under
    "Method" and closed by default.
  - A thin handoff ribbon between plates carries the figure passed on.
  - Then a compact work record (employers, years, two lines each, the full
    record folded), a short "Elsewhere" list (rustmc, writing, the brain
    page) and contact.
- **Cut:** the About section and its prose, the six-tab box, the separate
  Agents and Contracts walkthroughs (Contracts survives as a line in the
  record; Agents is not shown), the skills grid, the education section
  (folded into the record), and the hero eyebrow "Lead Data Scientist at
  Stryker". The title appears only in the work record and the résumé.
- **Motion:** one orchestrated moment. On first view, and after "Draw
  another history", the handoff runs once through the stages: forecast
  flows and market rates settle, then commitments, then the week's routes. Each plate also keeps
  its opt-in "Watch it run" replay. No scroll fades.
- **Phone:** plates stack, figures go full width at a taller ratio, the map
  becomes a list of flows if the network cannot stay legible at 390 px.

## Delivery

Two PRs, each one thing:

1. **The pipeline engine.** The world generator and the four stages wired
   together as plain functions, with no page change. Checked in node, the
   forecast against statsmodels again, and every handoff figure recomputed
   independently in Python. The verification scripts are committed under
   `tools/verify/` (run with `uv run --with numpy --with statsmodels`) so
   the checks can be repeated; the 2026-12-01 checks lived only in /tmp.
2. **The page.** The folio layout, the plates, the map, the copy and the
   cuts, on top of the engine.

The branches `forecast-study` and `studies-one-claim` are superseded. Their
model file and verification carry over; the branches are closed unmerged.

## Left to the builder

- Module layout, function names, and whether stages live in `main.js` or
  their own files.
- The generator's parameters, the seed, scenario count (400 unless timing
  forces fewer), and the drawn week.
- Exact map projection, label placement and figure proportions.
- Dispatch heuristic tuning, as long as it stays honestly labeled.
