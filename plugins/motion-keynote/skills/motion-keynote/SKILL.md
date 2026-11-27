---
name: motion-keynote
description: Create cinematic, presenter-driven motion graphics presentations, including interactive standalone HTML decks in the spirit of The Last Boring Slide. Use for a keynote whose ideas unfold through animated scenes, data, physical metaphors and staged reveals.
---

# Motion Keynote

Build a talk someone can perform live. Give the audience a specific thing to watch during each explanation. Let the presenter decide when the next idea arrives. Honor requested formats. For a reference-style browser deck, deliver a local HTML with its assets embedded or packaged alongside it.

## Direct the talk

1. Write the talk's central question and the last image first. For each chapter, write the spoken claim, what evidence or assumption supports it, what the audience should watch change, and what they can infer in the resulting hold. Put a derivation or a caveat beside the beat that needs it. Use notes for context that the picture can carry on its own.
2. Storyboard at least the decisive frames of the major sequence. Establish a baseline, change one condition, then spend a beat on its consequence. Choose the stagecraft from the subject. A chart can become a space the camera enters. A mechanism can bear weight or fail. A comparison can put the same place under two conditions with a movable boundary. A factual talk can include a clearly identified model. Preserve values, units and scale through the move.
3. Compose the major holds as full-bleed pictures. Assign a focal point, silhouette and light direction. Decide what occupies the foreground, where the eye can rest and how a distant seat will read the indispensable words or numbers. Put secondary detail in materials, shadows, repeated geometry, or notes. Give the major chapters distinct visual languages. A change of medium (print to stage miniature, diagram to landscape) can signal a change in reasoning. Reserve the largest contrast or longest camera move for the intellectual turn.
4. Give important movement a cause and aftermath. Separate the cue, the main action, the response, and the hold. Give weight to heavy elements, propagation time to a signal, and a different settling speed to fine details. The audience should be able to predict something at the start and discover something by the end. Keep legible still frames at every presenter stop. Use a shared contour, material, axis, camera destination or sound to hand off between chapters. A hard cut can serve a deliberate surprise.
5. Spend craft effort where it is visible. Build one demanding sequence to finished quality early. Inspect it at presentation size before extending the visual system. Look for consistent light, real occlusion, foreshortening, material-specific edge detail and an intelligible sense of scale. Give flat graphic scenes equally precise registration, masking, typography and rhythm. Use the simplest rendering technique that produces the intended picture. For physical and cinematic looks see [scene direction](references/direction.md). When the brief asks for the demo's quality, open the [held frames](references/reference-holds.png) and [transition frames](references/reference-handoffs.png) as images before selecting the hero shot.

For that shot, name the exact mark the audience should be able to follow. Draw it in the outgoing subject's coordinates, preserve it through contact or a change of viewpoint, and show where it lands. Keep it readable on the new material. In an explanatory diagram, cover the numbers temporarily. If the equality, difference or direction disappears, revise the geometry. Bring the answer forward in size or contrast when the presenter reveals it.

When the brief calls for cinematic range, choose the changes of medium explicitly. An instrument diagram might give way to a photographed environment or to a lit world the camera can enter. Identify what each view reveals that the preceding medium could not. For a scenic hero shot or a matched atmospheric comparison, use [cinematic lighting](references/cinematic-light.md).

For a full-length keynote, plan in acts as well as beats. Give each act a visual question, a change of scale or medium, and a picture that resolves it. Carry one recognizable detail across distant chapters. Keep a rhythm of demonstrations and shorter breathing spaces. Screen the sequence of holds in order: if the middle reads as the same poster with different titles, recut it before adding finish. Preserve the user's requested chapter count and speaking time.

## Build for a presenter

The included [player](assets/player.js) handles responsive Canvas 2D staging, navigation, stable incremental beats, notes, overview, fullscreen, pointer input, reduced motion and deterministic frame capture. It is optional. For a one-file HTML embed the player in a script element followed by the deck definition. See [the player contract](references/player.md). Use a different renderer, WebGL shaders, layered media, or a suitable deck framework when the visual premise needs it. Keep the same presenter behavior. For any time-based deliverable preserve the requested format and timing.

A registered advance reveals one meaningful change. Back and replay restore the relevant beat. Keep navigation reachable with a keyboard and expose controls on demand. Notes follow the active beat and include useful spoken cues. An optional interaction should have a keyboard equivalent and sensible initial value. Use quiet by default for audio and provide an explicit sound toggle when sound is present. Supply a readable fixed view for reduced motion. Bundle visual dependencies for offline use when delivering a local deck.

## Watch the finished presentation

Use [the screening guide](references/screening.md) to review the actual rendered entry point. Inspect a sheet of held frames, an action strip and a transition strip. Then rehearse forward, back, jump and replay, including a second viewport. Judge the work against a reference visually when one is supplied. Repair the weakest scene or handoff and rerun the affected checks. Deliver an opening link and keys for presenting. Describe the limits of the review when they affect use.

