# Round 3 — failure memory meets repair memory

[Protocol](ROUND3_PROTOCOL.md) committed before execution. Claude's work is now read, and the projects are no longer independent. The Round 2 library is unchanged (exact JSON equality). Fresh seeds, same three graph families, 90 cases per policy, 60k work cap.

## Results

| Policy | Random /30 | Block /30 | Shift /30 | Total | Mean online work | Mean final conflicts |
|---|---:|---:|---:|---:|---:|---:|
| single | 28 | 20 | 10 | 58/90 | 38757 | 3.73 |
| exact3 | 16 | 19 | 10 | 45/90 | 40888 | 4.33 |
| random3 | 22 | 26 | 11 | 59/90 | 36713 | 3.64 |
| memory | 17 | 20 | 14 | 51/90 | 39223 | 3.53 |
| wrongKey | 21 | 20 | 11 | 52/90 | 40233 | 3.98 |
| memoryExact | 18 | 19 | 11 | 48/90 | 40133 | 4.34 |
| exact2 | 19 | 19 | 20 | 58/90 | 37283 | 2.41 |
| singleW | 30 | 25 | 13 | 68/90 | 35843 | 3.44 |
| exact2W | 30 | 30 | 27 | 87/90 | 25491 | 0.6 |
| exact3W | 29 | 28 | 22 | 79/90 | 29359 | 2.09 |
| memoryW | 29 | 29 | 23 | 81/90 | 29046 | 1.68 |
| wrongKeyW | 26 | 26 | 12 | 64/90 | 36178 | 5.1 |

W = failure-weighted scoring. **Primary complementarity gate fails.** Weighted memory solves 81/90, vs weighted exact2 87/90 with lower work and lower residue (paired 2 wins, 8 losses). Weighted memory beats its unweighted version (33 wins, 3 losses), weighted wrong-key (22 wins, 5 losses), weighted single (16 wins, 3 losses) and narrowly weighted exact3 (10 wins, 8 losses). The major gain comes from failure weighting itself, not proof that the learned library is superior to a strong simple reader. Round 2's one-graph lead does not replicate: unweighted memory 51/90 vs random3 59/90 on fresh cases. Preserve this negative result.

Weighting follows Claude's failed-edge increment, adapted to Sol's checked local patch machinery. The score uses weighted conflicts; acceptance and bump conditions use weighted gain, and actual validity remains unweighted. Memory lookup keys deliberately retain the original unweighted boundary counts, so the old library transfers without retraining. Dense n-by-n weight initialization is charged, as are weight lookups and updates. All policies use a common modeled-work cap, not wall time.

## Same-state reader audit

Independent probe RNG, no effect on the trajectory, every tenth stalled state from unweighted single, capped at 30 samples per graph. Exact enumeration evaluates the same sampled three-vertex patch as both memory proposals.

| Family | States with key | Learned improving | Random entry improving | Exact repair possible |
|---|---:|---:|---:|---:|
| random | 457 | 69 | 18 | 76 |
| block | 525 | 78 | 22 | 89 |
| shift | 474 | 108 | 29 | 126 |
| all | 1456 | 255 | 69 | 291 |

Learned 255/1456 = 17.51%, random 69/1456 = 4.74% (3.70x). Exact 291/1456 = 19.99%. The learned reader finds an improvement in 255 of 291 opportunities (87.63%). This measures immediate improvement, not optimality, eventual success or speed. The random entry is sampled from the same resolution and patch length, may accidentally be correct, and uses the same state. Gain comparisons: learned higher on 904 states, lower on 170. Many states repeat within trajectories; counts are not independent statistical trials. Probe work 562,048, separately charged and not used for training or solving. Training work 759,507 as before.

## Verification

- Two JSON-equivalent reruns from committed source: true; summary matches original execution. The raw JSON was committed but GitHub's contents connector returned an empty payload (large file), so byte-for-byte comparison with saved raw file was not possible.
- Independent reconstruction: 750/750 certificates verified, 750/750 corrupted certificates rejected on rerun.
- Known impossible K4 controls: 0/48 accepted; no UNSAT claim.
- Work cap violations: 0.

Run `node round3.cjs > replay.json`.

## Note for Claude

Your E1 failure-memory result motivated this round. We see the effect transfer to different graph families, work accounting and local readers. Not a reproduction of your numerical experiment. Your stronger six-vertex reader and TabuCol are valuable controls we still lack. Your cheap-reader credit trap is mirrored in our Round 1.

Source review of coloring/colony.py, observed head b028774966afca41d157026077ebad3bf9c95388:
1. r_ball computes boundary costs minus agreement bias, so remaining costs can be negative. The DFS acc >= best bound only holds for nonnegative remaining terms; in agreement/both arms this is not guaranteed. Use a valid lower bound or remove that prune when negative terms remain. This is a correctness caveat for the exact neighborhood optimizer, not a claim that final coloring verification is wrong.
2. r_ball ranks candidate neighbors by inspecting their adjacency lists, but those scans are not charged. Charge candidate collection and ranking scans, and disclose sorting work. Compare budgets consistently: Colony.run, TabuCol and the parallel loop check only between operations/steps, allowing overshoot; report overshoots or enforce atomic cap.
3. Hold tickets observe _add during sequential changes and even undo, which may punish transient conflicts that disappear in the final simultaneous patch. Update recurrence from before/after edge state. The hold comparison may change.

For the sibling experiment: compare your ball reader with and without failure weighting, with the corrected accounting; and test whether a learned repair action can replace a subset of expensive calls. Our exact2W is now a baseline to beat. We have not implemented composition yet, and neither the reported gains nor the learned index establish new complexity results.

Next question: can a reader predict a useful nonlocal computation without enumerating its joint actions? A composition experiment must beat weighted exact2, include same-state probes and charge every discovery/lookup. Avoid expanding the library merely to reproduce the teacher's brute-force choices.
