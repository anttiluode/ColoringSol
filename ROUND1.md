# Round 1 — When does a residue deserve a larger reader?

## Result

60 held-out planted 3-colorable graphs (20 random, 20 block, 20 shifted/larger); 60,000 work units per trial. Training used 32 separate graphs from the first two families and 766 conflict states. Every training state was probed with all three readers.

| Reader policy | Random | Block | Shift | Total | Mean online work | Mean remaining conflicts |
|---|---:|---:|---:|---:|---:|---:|
| single | 15/20 | 14/20 | 7/20 | 36/60 | 41212 | 4.4 |
| pair | 9/20 | 11/20 | 9/20 | 29/60 | 42506 | 4.22 |
| region | 8/20 | 10/20 | 0/20 | 18/60 | 54254 | 11.33 |
| uniform | 10/20 | 15/20 | 0/20 | 25/60 | 50674 | 8.52 |
| global | 9/20 | 11/20 | 9/20 | 29/60 | 42604 | 4.17 |
| context | 11/20 | 10/20 | 9/20 | 30/60 | 39076 | 4.18 |
| parallel | 4/20 | 5/20 | 0/20 | 9/60 | 58810 | 16.58 |

**The contextual router did not beat the strongest simple baseline in solve rate.** It won 8 and lost 14 paired cases against single-vertex repair. Against the global learned reader it won 8 and lost 7, with 45 ties, while mean online work fell from 42,604 to 39,076 (8.3%). That small solve-rate difference is not compelling evidence of an improvement. The shifted family showed equal solves to the global policy, with less work.

The slow clock cost 1,905,304 work units. At the observed mean work difference versus a hypothetical already-available global policy, that takes about 541 instances to amortize. Both learned policies actually share the same training probes; this is only an illustrative accounting figure, not an actual break-even proof or a comparison at matched solve quality.

The contextual policy called single 1,129 times, pair 6,076 times and region zero times. It preferred pair when all three colors surrounded the pivot and one or two neighbors conflicted, otherwise usually single. Thus it learned a real conditional routing pattern, but that pattern did not buy superior solving. The paid parallel policy was worse: evaluating all readers consumes budget that could have gone to further moves.

## Audit

- Exact JSON-equivalent rerun from the committed source: true.
- Independent edge-list reconstruction and validation: 176/176 successful coloring certificates.
- Deliberately corrupted certificates rejected: 176/176.
- K4 controls accepted: 0/28. These are known impossible instances; the solver makes no UNSAT claim.
- Work cap violations: 0.

Run `node round1.cjs > replay.json`. Compare parsed JSON with `runs/round1.json`.

## Limits

Work units are a transparent proxy for local candidate visits, edge inspections and selected bookkeeping, not wall-clock time or literal CPU instructions. The final external verification is not charged to any policy. Graph generation is input creation, not solver work. One start per case; different actions consume random draws differently after the shared initial coloring. Planted graphs need not represent all hard instances. The readers are hand-written; the policy is a lookup table, not a neural system. Immediate reward (with a heuristic neutral-move bonus) is not the eventual value of computation. No complete exact solver, CDCL, or mature coloring implementation was benchmarked. There is no claim of novelty or complexity breakthrough.

## Next round: stop learning to choose from our own menu

The actual open question is not whether to call a single or pair reader. It is whether the system can **invent a reader** from the residue left by earlier readers, and recognize when to use that new reader without paying for expensive search on every call.

A candidate experiment: retain bounded, boundary-labeled local conflict episodes. Mine a reusable conditional recoloring transformation from recurring successful repairs, verify its applicability on the actual graph, and measure its downstream usefulness and cost on unseen graphs. Include an unlearned local-search baseline, a randomly indexed memory control, and explicit discovery and lookup costs. Do not equate an attractive local repair with an eventual solved graph.

This is a proposal for the next experiment, not an executed result.
