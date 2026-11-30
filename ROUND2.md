# Round 2 — Learned recoloring readers

Protocol: [ROUND2_PROTOCOL.md](ROUND2_PROTOCOL.md), frozen before executing the test. Independent of ColoringClaude.

## Result

| Policy | Random | Block | Shift | Total | Mean online work | Mean remaining conflicts |
|---|---:|---:|---:|---:|---:|---:|
| single | 23/30 | 25/30 | 12/30 | 60/90 | 36263 | 3.66 |
| exact3 | 19/30 | 17/30 | 18/30 | 54/90 | 39436 | 2.89 |
| random3 | 23/30 | 22/30 | 16/30 | 61/90 | 38849 | 3.28 |
| memory | 25/30 | 18/30 | 19/30 | 62/90 | 34386 | 2.43 |
| wrongKey | 23/30 | 23/30 | 11/30 | 57/90 | 38329 | 3.67 |
| memoryExact | 18/30 | 14/30 | 13/30 | 45/90 | 43420 | 4.46 |
| exact2 | 20/30 | 18/30 | 19/30 | 57/90 | 35556 | 2.39 |

Memory is first by solve count, but its margin over random3 is one graph (paired wins/losses 14/13). Against single it wins 17 and loses 15, with 58 ties. This is a preliminary pass of the numerical primary gate, not evidence of a robust solve-rate advantage.

Against single, mean work is 5.2% lower and mean residue falls from 3.66 to 2.43. On the shifted family, memory solves 19/30 vs 12/30 for single, 16/30 for random3 and 19/30 for exact2. Exact2 is cheaper and leaves fewer conflicts than memory on this family. On block, memory loses to single (18/30 vs 25/30). Transfer is not uniformly favorable.

## What was learned?

48 training graphs supplied 1581 stalled episodes; 436 had a positive exact local repair. The learner recorded relative simultaneous recolorings under three progressively coarser keys. The resulting library has 341, 187, 12 keys at the three levels (not that many unique operations). No full graph answers are stored. The exact action is a finite three-vertex assignment drawn from an enumerated action space, not yet autonomously synthesized executable logic.

The correct memory produced 1361/10793 (12.61%) improving proposals; randomly indexed memory produced 569/11553 (4.93%). Ratio 2.56. Both inspect approximately one proposal per stalled step and validate its exact local gain. This is the clearest mechanistic signal: the keys convey information about useful repairs, rather than merely injecting extra moves. These are trajectory-dependent counts, not independent samples or a same-state causal comparison. A future paired probe must measure both on identical states. The wrong-key control samples the library at the matched resolution, so it can occasionally sample the correct entry; it is not guaranteed different. Coverage is matched conditional on each policy's own state, not globally identical.

The learned policy with an exact fallback loses badly. A library lookup followed by expensive computation when the library fails consumes too much budget. Almost 87% of retrieved memory actions are not improving; most triggers still waste computation.

Training cost 759,507 modeled work. Illustrative break-even versus single at the observed mean difference: 405 graphs, or versus random3 171. These estimates are not validated deployment economics; quality, problem mix and cost units differ, and the sample is small.

## Audit

- JSON-equivalent rerun from committed source: true.
- Independently reconstructed graph certificates: 396/396.
- Corrupt certificates rejected: 396/396.
- K4 controls accepted: 0/28; timeout is not an UNSAT proof.
- Work cap violations: 0.

Run `node round2.cjs > replay.json`.

## Limits and next step

Local scoring is optimized with boundary histograms. Work is still a modeled operation count, not measured wall time; it does not count every JavaScript allocation or hash operation. Inputs are planted graphs, one start each. This is supervised local repair mining from an exact teacher, not yet open-ended rule invention. No CDCL or mature solver baseline. No statistical claim from the one-graph lead, no novelty claim.

Round 3 should be a same-state audit and a cheap silence gate: predict whether a retrieved action is worth evaluating, especially where the observed residue repeatedly defeats it. Mine both successful and failed episodes, not just successes, and compare the learned gate against simple hand-written opportunity tests at matched budgets. Crucially, test whether memorized local operations can be composed to make new operations without requiring the exact teacher to enumerate their joint action space. This remains a proposed experiment.
