| Gate | Criteria | Outcome |
|---|---|---|
| G0 Literature | C0.1 project facts from primary documents (critical); C0.2 at least 8 air-rail city pairs; C0.3 written gap | Met. FEIS, ROD and Federal Register read directly; the USDOT April 2025 release was blocked (403) and is taken from a verbatim reprint, labeled secondary. 14 observations on 9 pairs. Gap in section 2. |
| G1 Data | C1.1 official Dallas-Houston air O&D for 2019 and the latest year (critical); C1.2 I-45 counts at 3 or more rural stations; C1.3 provenance and re-fetch scripts; C1.4 unobservables declared | Met. DOT Tables 1, 1a, 6 for 1996-2026; 35 rural I-45 stations; every raw file hashed with a provenance sidecar; car trips declared an estimated parameter. |
| G2 Baselines | C2.1 reproduce the sandbox exactly; C2.2 two baselines before the Bayesian model | Met (section 4; tested). |
| G3 Formulation | C3.1 every parameter classified with source; C3.2 appendix states every equation | Met (parameter table; appendix). |
| G4 Implementation | C4.1 tests pass (critical); C4.2 one command regenerates results from raw data | C4.1 met. C4.2 partly met: one command regenerates results from processed data; downloaded datasets are rebuilt by the acquisition scripts, but the hand-compiled literature tables are not (`notes/criteria_log.md`). |
| G5 Validation | C5.1 LOO covers at least 7 in 10 pairs; C5.2 one US out-of-sample check; C5.3 global sensitivity; C5.4 two demand structures | C5.1 met (8 of 9 pairs), but a curve that ignores travel time also passes, so the test is weak. C5.2 met as a plausibility check only. C5.3 and C5.4 met. |
| G6 Interventions | C6.1-C6.6 | C6.1, C6.3, C6.5 met. C6.2 answered as the saving required, since no project land cost is published. C6.4 partly met (discount-rate ceilings, no debt structuring). C6.6 a coarse screen. |
| G7 Adversarial review | C7.1 independent hostile review, findings verified, fixed or rejected | Met; see section 10. |
| G8 Publication | C8.1 deliverables; C8.2 draft on a branch, nothing pushed or merged | Draft prepared on a local branch of the site repository. Not pushed, deployed or merged. |
