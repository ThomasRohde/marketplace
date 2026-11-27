# Screening guide

For comparisons score the reference and candidate under the same viewing conditions. Select frames by their role (first picture, reveal, consequence, ending), not by equal elapsed seconds. Cover every chapter. Inspect at least one demanding sequence in motion, including its lead-in and landing. Compare the weak half of the candidate as well as the hero shot.

| Look for | Evidence at the screen |
| --- | --- |
| Argument made visible | A viewer can describe what changed and why it matters with notes hidden. Scale, quantity and assumptions agree with the talk. |
| Composition and type | The intended subject reads in a thumbnail. Important labels remain legible when projected. Text and objects share a designed space. |
| Material or graphic craft | Lighting, depth and texture agree across a shot, or a flat composition shows deliberate print, type and edge relationships. |
| Motion and continuity | The intermediate frame explains the action. Events are staged, have an aftermath, and land on an intentional hold. A major handoff carries something one can point to. |
| Range and payoff | Shots differ in scale, composition and pace. The final image gives new meaning to an earlier one or resolves the central question. |
| Presenter reliability | Replay, notes, overview jump, resize, reduced motion, controls and a full forward/back pass work in the delivered build. |

Rate each visual dimension as below, comparable or stronger with the frame/beat that supports it. A failing dimension needs an actual change and a repeat screening. Test navigation separately so functional success cannot wash out a weak picture. Record material limits such as a missing projector or GPU test. Keep review artifacts internal unless examples or evidence will help the requester.

For decks using the bundled player, run the optional capture helper with Python, Pillow and Playwright installed. The last two integers select the scene and beat to sample at five points, starting with 1 for each. Pass an existing Chromium executable with --browser when needed. Open the resulting sheets and inspect questionable frames at actual size. Timed seeking verifies images; also play the sequence with normal input to judge timing and detect dropped frames.

    python scripts/screen.py path/to/deck.html path/to/review --action 2 2

Two failure signatures are easy to miss in stills. At 50% of a page-wide dissolve, both titles and duplicated subjects may be visible. Carry one actual subject between its two coordinate systems, mask it through a plausible occluding surface, or cut on a held pose. A convincing printed texture on static frames also cannot explain a process on its own. Ask which visible surface touched which other surface, and what trace remained after they separated. These checks apply when continuity or transfer is central to the idea.

On a long-form pass, count the clicks between new views of a mechanism. If one silhouette supplies several successive explanations, ask what hidden working surface or different scale the next claim needs. Listen for an unearned pause when the deck changes chapters. Give a cut immediate response, then reserve longer transition time for visible activity. For interactive sound, operate both the physical control and keyboard path, and verify a change in the actual output signal.
