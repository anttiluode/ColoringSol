# Round 2 protocol (committed before execution)

Question: can a reader learned from previous residual episodes replace expensive local search, rather than only choose between hand-written solvers?

At a conflicting vertex, compute the best single recoloring. If it cannot improve the objective, permit a three-vertex repair (pivot, conflicting neighbor, sampled additional neighbor). Mine relative-color assignments from successful three-vertex repairs on training graphs. Index them by progressively coarsened boundary descriptions: internal topology, current relative colors, and preferred external colors. The stored action is a conditional simultaneous recoloring, not a stored full graph answer.

Use the same graph families and new seeds, 30 per family (random, block, shifted), plus four K4 controls. Training uses 48 separate graphs. Budget 60,000 modeled operations per run. Charge full graph scans, neighborhood construction, histogram building, feature construction, lookup, candidate scoring, updates, and offline discovery. Exclude input generation and independent final checking equally.

Policies: single; exact three-vertex search on non-improving single; random candidate on same trigger; learned patch with checked fallback to single; wrong-key control with the same lookup coverage and candidate count; learned patch with exact search fallback; exact two-vertex search on the same trigger. The exact patch baseline scores from boundary histograms, not by rescanning the graph for each candidate.

Primary gate: learned policy must exceed the strongest unlearned baseline in number solved at equal budget, or match it with lower mean work and no substantial increase in residue. Compare paired outcomes, report training costs, hit rates, accepted improvements and false proposals. A secondary gate compares learned and wrong-key memory. No novelty or complexity claim. A valid coloring must pass an independent checker; failure is unknown.

No inspection of ColoringClaude. No parameter tuning on the test set.