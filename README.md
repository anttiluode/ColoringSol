# ColoringSol

An independent experiment seeded by the November 30 conversation about coloring, parallel readers, lateral comparisons, residue, and two learning clocks. No inspection of ColoringClaude.

## Round 1 — The residual chooses a computation

A graph coloring is a working hypothesis, not a proof until checked. A conflict is a question addressed to potentially different local readers. Readers can propose a change to one vertex, to an adjacent pair, or to a small neighborhood. Each sees the same coloring, but its accessible repairs differ. A fast clock applies a patch; a slow clock learns which reader is worth calling in a given residual context.

The hypothesis is **not** that graph coloring becomes polynomial, nor that this is a cortical simulation. It is that experience can make the allocation of further computation cheaper on unseen instances, rather than just make the existing solver more complicated.

First test: planted three-colorable graphs, held-out random seeds and a shifted graph family. Compare single, pair, neighborhood, uniform selection, and a learned selector using a common work budget. Charge local edge inspections, candidate evaluations, residual feature collection, and training probes. Report both online work and amortization of training work; a loss counts as a result. Verify successful colorings independently, and include impossible K4 controls (timeout is unknown, not UNSAT).

The first readers are deliberately simple instruments, not a proposed definition of intelligence. The next question is whether the machinery can discover new readers rather than merely route among hand-written ones.

Related established ideas include local search, large-neighborhood search, algorithm selection, and metareasoning. No novelty claim.
