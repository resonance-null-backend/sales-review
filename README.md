# Sales · Which line produced the negative €9 balance?

[Linked PDF in Ukrainian](https://github.com/resonance-null-backend/audits/blob/main/sales/2026-12-19/booklets/sales-uk.pdf?raw=1) · [Українською](README.uk.md) · [Original source](https://github.com/chantelle-lingerie/sales/tree/5b6f317d85b07283de7091f2412f5c4435942198) · [Two-operation example](proof/example.cjs)

Invoice three units of B and refund them under the promotion in the project's example. Both documents total €21, but the original refund line shows €30. The remaining invoiced amount for B becomes −€9. These are synthetic inputs. No customer loss was measured.

Four independent proposals address twenty examples in eight groups. The tables record the observed output and the proposed result. Signed lines, tie direction, all-free weighting, reusing forced adjustments and the closest-lot objective need maintainer judgment.

| ID | Example | Observed → proposed | Sales PR | Test |
|---|---|---|---|---|
| 01 | full B refund leaves no negative IR | `[21, 30, -9]` → `[21, 21, 0]` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#1](https://github.com/resonance-null-backend/sales-review/pull/1) |
| 02 | cancel then refund stays within the A invoice | `-4` → `0` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#2](https://github.com/resonance-null-backend/sales-review/pull/2) |
| 03 | cancellation uses open A balance after B leaves | `-3` → `2.33` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#3](https://github.com/resonance-null-backend/sales-review/pull/3) |
| 04 | refund does not increase billed A balance | `8` → `0` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#4](https://github.com/resonance-null-backend/sales-review/pull/4) |
| 05 | next invoice avoids a negative merchandise line | `-3` → `1` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#5](https://github.com/resonance-null-backend/sales-review/pull/5) |
| 06 | deferred shipping is not included in the goods bill | `13` → `10` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#6](https://github.com/resonance-null-backend/sales-review/pull/6) |
| 07 | separate shipping bill after goods are invoiced | `0` → `3` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#7](https://github.com/resonance-null-backend/sales-review/pull/7) |
| 08 | shipping refund after a full merchandise refund | `NaN` → `3` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#8](https://github.com/resonance-null-backend/sales-review/pull/8) |
| 09 | cancel shipping after canceling the only item | `NaN` → `3` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#9](https://github.com/resonance-null-backend/sales-review/pull/9) |
| 10 | fully discounted gift with payable freight | `NaN` → `3` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#10](https://github.com/resonance-null-backend/sales-review/pull/10) |
| 11 | high half of 113 cents | `0.56` → `0.57` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#11](https://github.com/resonance-null-backend/sales-review/pull/11) |
| 12 | low half of 109 cents | `0.55` → `0.54` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#12](https://github.com/resonance-null-backend/sales-review/pull/12) |
| 13 | fixed freight cannot move the goods share | `[0.51, 1.5]` → `[0.51, 1.51]` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#13](https://github.com/resonance-null-backend/sales-review/pull/13) |
| 14 | cumulative split tie follows high convention | `[0.56, 0.57]` → `[0.57, 0.56]` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#14](https://github.com/resonance-null-backend/sales-review/pull/14) |
| 15 | equal-weight discount tie is rounded away from zero | `[1.96, 1.95]` → `[1.95, 1.96]` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#15](https://github.com/resonance-null-backend/sales-review/pull/15) |
| 16 | a gift does not invalidate a forced surcharge | `[NaN, NaN]` → `[0, 11]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#16](https://github.com/resonance-null-backend/sales-review/pull/16) |
| 17 | all-free forced amount uses quantities | `[NaN, NaN]` → `[1, 3]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#17](https://github.com/resonance-null-backend/sales-review/pull/17) |
| 18 | undo forced surcharge restores row ceilings | `[5.83, 9.17]` → `[5, 10]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#18](https://github.com/resonance-null-backend/sales-review/pull/18) |
| 19 | undo forced negative balances restores row floors | `[-0.29, 0.29]` → `[0, 0]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#19](https://github.com/resonance-null-backend/sales-review/pull/19) |
| 20 | preserve closest lot for a low target | `[3]` → `[4]` | [#36](https://github.com/chantelle-lingerie/sales/pull/36) | [#20](https://github.com/resonance-null-backend/sales-review/pull/20) |

## Reproduce

[Instructions](proof/README.md) · [Before](proof/evidence/before/cases.json) · [After](proof/evidence/after/cases.json) · [Lean](proof/Ledger.lean) · [SAT](proof/schedules.py)

The `proof` directory preserves the original local review captured before submission. The combined library source matches the patch. The proposals distribute the tests across four files for independent review. Build Sales as documented, then run from this directory

```sh
node proof/example.cjs /path/to/sales
node proof/ledger.spec.js /path/to/sales fail
```

Lean checks an integer model and exported observations. SAT covers a bounded schedule encoding. The TypeScript implementation is outside the formal proof. Each upstream PR shows its own review status.

Resonance Null Ø · Prepared with OpenAI Codex · [License](LICENSE)
