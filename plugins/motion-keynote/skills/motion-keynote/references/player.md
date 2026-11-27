# Player contract

Embed assets/player.js and call MotionKeynote.mount({title, scenes, draw, transition?}) after the document body exists. Each scene is {title, beats:[{note, duration}, ...]}. Durations are in seconds. Supply draw(ctx, frame) for all scenes in a 1600 by 900 design space. The player resets transform and clips around each draw. frame.scene and frame.beat are zero-based indices, frame.p runs from zero to one for this beat, frame.time runs from zero to its duration in seconds, frame.value is an interactive scalar initially 0.5, frame.reduced is a boolean. Draw the complete scene from those values. On a new beat draw the previous held state at p=0 and the new hold at p=1. Assets should be ready before mount. CSS applies only to the stage and its controls.

Optional transition(ctx, frame, paintFrom, paintTo) renders scene boundaries, with frame.p normalized and frame.from / frame.to scene indices. Call the painters, optionally wrapped in canvas clips or transforms; each painter draws in the same design coordinates and preserves the caller's state. Incoming art is painted at beat zero, p=0 during handoff. Set transitionDuration in seconds (default 0.85). Without a custom transition the player cuts directly. For same-world transitions inside a scene, use the beat's own progress. Navigation back or direct jump restores the exact destination hold.

Set interactive:true on a beat to accept pointer horizontal positions and [ or ] adjustments to frame.value. The player supplies a stage, help, overview and notes. Advance with Right, Space or tap; Back with Left; R replay; N notes; O overview; F fullscreen; ? help. For captures, window.motionDeck.seek(scene,beat,p) deterministically parks the frame, window.motionDeck.sampleTransition(from,to,p) parks a boundary, and window.motionDeck.state() returns position. Entry can use ?still for the initial held frame. Browser mode needs no dependencies. Inline all font, image and code dependencies for a single-file deliverable.

For rehearsal, A toggles automatic advance, with an optional beat.hold in seconds (default four) after the action completes. A manual seek exits autoplay. B blacks out the stage; tap or press any presentation key to restore the held picture. The opening help menu includes both functions. Arrows can finish the current action before advancing. Use beats[].alt for a concise description of the visual change, especially when notes contain presenter-only instructions.

The current beat has a reloadable #s2b1 style address, with both numbers starting at one. Share the base file alongside any local beat address. Autoplay and sound start disabled.

## Optional cue score

Pass score(audioContext, outputGain, frame) to mount to expose M and a sound control. The function runs exactly once at the start of a normally played beat when sound is enabled. Schedule finite sources relative to audioContext.currentTime and connect them to outputGain. The player disconnects that beat on replay, skip, mute or jump. Silent deterministic capture never calls score. Sample below makes one felt contact on the second beat; choose frequency, offset and envelope from the scene.

    function score(ac, out, f) {
      if (f.scene !== 1 || f.beat !== 1) return;
      const impact = ac.currentTime + 0.68;
      const body = ac.createOscillator();
      const gain = ac.createGain();
      body.type = "sine";
      body.frequency.setValueAtTime(115, impact);
      body.frequency.exponentialRampToValueAtTime(48, impact + 0.12);
      gain.gain.setValueAtTime(0.0001, impact);
      gain.gain.exponentialRampToValueAtTime(0.10, impact + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, impact + 0.22);
      body.connect(gain).connect(out);
      body.start(impact);
      body.stop(impact + 0.23);
    }

For live sonification, set interactive:true on the operating beat. score may return {update(frame), stop()}. Keep the source connected to the supplied outputGain. In update, ramp its frequency or gain from frame.value with a short smoothing time. In stop, end continuous sources and cancel any local timers. Enabling sound while an interactive beat is held starts that voice immediately. Both bracket keys and pointer input update the same voice. The player releases it when the presenter leaves, mutes or seeks.

## Working scene studies

Two original tested JavaScript studies ship alongside the player. Use them to inspect a specific technique or to calibrate a new deck against a working scene. Build either locally from the skill directory:

    python scripts/bundle.py assets/studies/ink.js proof.html --title "One bird, three inks"
    python scripts/bundle.py assets/studies/relief.js relief.html --title "The Mountain in the Map"

In [ink.js](../assets/studies/ink.js) follow plate, yellowBlock and magnifier. The artwork is separated once and shared between the proof, the block moving through perspective and the lens. The doubled eye collapses into one when the blue plate is registered.

In [relief.js](../assets/studies/relief.js) follow point, the vertex shader, styleCamera and profile. A common elevation model supplies printed curves, surface geometry and horizontal runs. Using a fixed scale for both side profiles makes the difference in steepness visible. The study requires WebGL. For a venue without it, package pre-rendered sequence frames or a meaningful fixed view.

For a fresh deck, pass its own JavaScript definition to the same bundler. Inline or embed fonts and images in that definition first. The helper combines the player and authored JavaScript only.

For a mix of cuts and choreographed handoffs, set transitionDuration(from, to) to return a duration per boundary. Returning zero starts the incoming beat immediately. The sampler automatically shows the outgoing hold at p=0 and the incoming starting frame for p>0 on a zero-duration cut. During rehearsal, check the time from a presenter cue to the first informative change: a nominally elaborate transition can conceal a stationary hold before and after a cut.

