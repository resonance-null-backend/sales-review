# Resonance Null Ø • sales correctness review

Target [chantelle-lingerie/sales](https://github.com/chantelle-lingerie/sales/tree/5b6f317d85b07283de7091f2412f5c4435942198), package 2.0.5. Local candidate only, 19 Dec 2026. Prepared with OpenAI Codex. Synthetic documents only. No real purchases or live systems. The included pricing example is adapted from the upstream project under the included Apache-2.0 license.

## Start with the two calls in example.cjs

The comment in [order.ts L123](https://github.com/chantelle-lingerie/sales/blob/5b6f317d85b07283de7091f2412f5c4435942198/src/injectable/order.ts#L123) asks whether a per-item refund check is necessary. Use the repository's own examples/promo.js pricing rule. Order A × 1 at €5 and B × 3 at €10. Invoice only B × 3, then refund B × 3. Both document totals are €21. The original refund **line** is €30, violating [the nonnegative IR constraint](https://github.com/chantelle-lingerie/sales/blob/5b6f317d85b07283de7091f2412f5c4435942198/doc/invariants.md#invariantsitemstotal). The proposed change restores the €21 line. This proves an inconsistent line balance, with no evidence of an actual €9 payout.

    git clone https://github.com/chantelle-lingerie/sales.git sales
    git -C sales checkout --detach 5b6f317d85b07283de7091f2412f5c4435942198
    (cd sales && yarn install --frozen-lockfile --ignore-scripts && node_modules/.bin/tsc)
    node example.cjs sales
    node ledger.spec.js sales fail

## Run the paired review

Run in the unzipped directory, choosing a new destination directory. The script builds in temporary copies of the pinned files, using the checked-out project's node_modules. It neither edits the source checkout nor pushes anything. Keep Python assertions enabled. Use a disposable checkout if applying the patch manually.

    sha256sum -c SHA256SUMS
    python3 replay.py sales results
    # Alternative full run with Lean and CaDiCaL on PATH
    python3 replay.py sales formal-results --formal
    python3 mutations.py
    # Optional manual application on the pinned version
    git -C sales apply --check "$PWD/sales.patch"

Tested on Linux with Node 24.14.0, Yarn Classic 1.22.22, TypeScript 3.9.10, Jest 27.3.1, Python 3.13.7, Lean 4.36.0, CaDiCaL 2.1.2. The Lean source also compiled on 4.37.0-rc2. Normal replay consumes captured schedules. Formal replay regenerates them, typechecks Ledger.lean, runs Replay.lean and compares the case tables, traces and derived summaries to the archived bytes. For a separate local recheck, compile Ledger.lean with lean -o Ledger.olean Ledger.lean and use LEAN_PATH=. leanchecker --fresh Ledger. No additional Python packages required.

## Decision guide

20 red examples, grouped into eight findings. Some assert explicit product policy choices. Do not equate example count with distinct defects. Review the groups separately before adopting a patch. Priorities are review recommendations based on the observed output. No frequency estimates.

|Examples|Priority|Observed behavior and candidate rule|
|---|---|---|
|01–02|First|Refund line exceeds remaining invoice balance after promotion movement. Reselect requested units from the open invoiced balance for the affected SKU. Keep the document amount separate.|
|03–05|Review|Repricing yields negative merchandise lines. Proposed policy uses available merchandise instead. Confirm how the integrator represents promotional adjustments and signed lines.|
|06–07|First|Final product bill consumes deferred freight. Reserve the unbilled delivery amount while keeping order-level fees.|
|08–10|First|Proportional cart allocation divides by zero with free goods or after the last item. Allocate zero to goods when the allocation basis is empty.|
|11–15|Review|Inconsistent half-cent results. Adopt high/low complementary ties and round goods before adding freight. Exact cent shares require safely representable integer operands and product. Tie direction in 14 and 15 is a choice, not a stated contract.|
|16–17|First|A free product makes the forced adjustment nonfinite. Skip zero prices for inverse weighting. With all prices zero, allocate by quantity, subject to confirmation.|
|18–19|Review|Feeding a forced distribution back into a normal adjustment breaks the row bounds. Clamp rows and carry excess into the next adjustment. Assumes re-use of next() output is supported.|
|20|Review|The chosen lot misses a closer available combination. Sort the deferred units before taking the remaining quantity. Closest fit is a quality target, not a global optimality promise.|

The implementation keeps the existing public entry points. Inspect sales.patch before applying. In particular, reselecting invalid lines can change their order, grouping or auxiliary metadata. The test corpus does not settle custom promotion policies, mixed identifiers, arbitrary inputs, all stock keeping rules, extremely large magnitudes, or general performance. The patch changes monetary outcomes at ties. Confirm policy with the maintainer. There is no blanket statement about release readiness.

## How to read the experiments

- 55 original tests pass on the original. With the new test file alone, 20 fail and 59 pass. All 79 pass after the patch. Coverage is 100% in the measured Jest categories before and after. Executing code does not test every input.
- Every trace starts from scratch. A trace label like ib3 rb3 means invoice B × 3, refund B × 3. Lowercase i, c and r select invoice, cancellation and refund. D denotes delivery only. The three promotion profiles use (A,B) quantities (1,3), (3,3), (4,2) and prices (€5,€10). The two delivery profiles have one A (€10 or €0), one B (€5) and delivery €3. Each step requests one SKU or one whole freight charge. Promotions use the upstream pricing function verbatim. No mixed-SKU requests in the schedule experiment.
- schedules.py independently enumerates prefix-feasible histories and builds a one-hot state-transition formula. Every generated assignment satisfies the original CNF. Blocking every action trace leaves UNSAT. Removing one block recovers the omitted trace. This covers 18 length/profile combinations, lengths 1–6 for delivery, 1–4 for promotions. Delivery schedules are reused at two prices. The completeness claim depends on that encoding and the solver. No independent proof of UNSAT is claimed.
- histories.cjs freezes the inputs and invokes the compiled public API. oracle.py recomputes document, shipping, per-SKU amount and quantity balances in cents, checks requested quantities and simple non-promotional prices, and flags negative lines. 371 of 10,647 scenarios first violate a tested condition on their last step. Earlier failing prefixes are excluded from that count. Of these 371, 156 break a per-SKU IR, 134 are nonfinite, 10 bill deferred freight, 71 produce negative lines. Those last 71 depend on the no-negative-line policy. No such failures in the same scope after patching.
- Ledger.lean proves an integer model with 13 theorems, including preservation of valid balances on every prefix accepted by the checker. The backup must be within its own balance. columns.py projects actual compiled results onto six scalar histories. Replay.lean uses the checker on them. The original has 338 histories containing nonfinite values, including descendants. The finite columns accepted are 61,477 of 61,854. The patched run accepts 63,882 of 63,882. This validates observations. The mapping, JS implementation, runtime and compiler are outside the kernel proof.
- arithmetic.cjs separately checks 66,066 complementary splits, using independent integer formulas for 0–1,000 cents, quantities 2–12 and every proper split. The original misses 3,604 complements while divideTotal still conserves all 11,011 full sums. The two measurements answer different questions. 5,670 nearest-lot cases (four one-unit lots, totals 1–6, every requested quantity 1–3 and target 0 through the sum), and 1,044 two-row adjustment trials (prices 0–5, adjustments −14 through 14) have their own results. Do not add these counts to the history experiment.
- evidence/before and evidence/after contain one JSONL per profile, the explicit 20-case tables, first failure summaries, the Lean column output and arithmetic results. Nonfinite observations are written as strings, not null. The dated PDF embeds a copy of this evidence archive.
