# Sales · Which line produced the negative €9 balance?

[Українською](README.uk.md) · [Original source](https://github.com/chantelle-lingerie/sales/tree/5b6f317d85b07283de7091f2412f5c4435942198) · [Two-operation example](proof/example.cjs)

Invoice three units of B and refund them under the promotion in the project's example. Both documents total €21, but the original refund line shows €30. The remaining invoiced amount for B becomes −€9. These are synthetic inputs. No customer loss was measured.

Four independent proposals address twenty examples in eight groups. The tables record the observed output and the proposed result. Signed lines, tie direction, all-free weighting, reusing forced adjustments and the closest-lot objective need maintainer judgment.

[order-balances #33](https://github.com/chantelle-lingerie/sales/pull/33) · [proportional-cents #34](https://github.com/chantelle-lingerie/sales/pull/34) · [forced-adjustments #35](https://github.com/chantelle-lingerie/sales/pull/35) · [deferred-lots #36](https://github.com/chantelle-lingerie/sales/pull/36)

## Reproduce

[Instructions](proof/README.md) · [Before](proof/evidence/before/cases.json) · [After](proof/evidence/after/cases.json) · [Lean](proof/Ledger.lean) · [SAT](proof/schedules.py)

The `proof` directory preserves the original local review captured before submission. The combined library source matches the patch. The proposals distribute the tests across four files for independent review. Build Sales as documented, then run from this directory

```sh
node proof/example.cjs /path/to/sales
node proof/ledger.spec.js /path/to/sales fail
```

Lean checks an integer model and exported observations. SAT covers a bounded schedule encoding. The TypeScript implementation is outside the formal proof. Each upstream PR shows its own review status.

Resonance Null Ø · Prepared with OpenAI Codex · [License](LICENSE)
