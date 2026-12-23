# NPC neck and collar — 2026-12-23

The existing modeled parka already has an authored collar, but three overlapping procedural spheres were layered on top. This isolated pass removes those redundant shapes on detailed ordinary outdoor pedestrians and replaces the uniform neck cylinder with tapered sections that blend from the nape into the jaw. A fitted separate knit lining sits inside the authored collar. Existing face, material palettes, joint pivots, gait blend and game behavior are unchanged. Other avatar variants retain their previous clothing geometry.

Verification: 1280×720 hidden studio test completed with exit code 0; existing gait continuity and pose checks passed and before/after frames captured at matching gait samples. Side-by-side inspection shows the reduced collar bulk; change is subtle and characters remain stylized. This is not a new fully skinned portrait or full muscle simulation. No frame-rate benchmark was performed.
