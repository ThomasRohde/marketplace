# Lighting a cinematic scene

Use this when an explanatory keynote also needs a picture that holds up beside a film still. Select a moment where the audience gains something by inhabiting a place. Start with what the changing light, weather, camera or material will reveal. Budget for both a strong resting image and visible evidence during the move.

## Pick the right kind of scene

* For a fixed or gently reframed view, source or generate a clean, high-resolution plate with foreground, middle distance and horizon. Art-direct the shot before generating it: mark the light source, viewing direction, subject silhouette, dominant reflection and a quiet region for type. Leave the physical phenomenon you intend to animate available as a separate pass. A baked-in light beam cannot change direction.
* For an orbit, fold or a move around an object, use geometry, a depth-supported reconstruction or a pre-rendered camera move that reveals hidden surfaces. Photograph-like texture alone cannot produce the newly visible side. The relief study in the player reference uses a single mesh with different elevations and a live camera.
* For a matched comparison, derive both alternatives from the same plate or render both with the same camera and shapes. Use fixed landmarks to check registration at the screen edges and around the subject. Expose one physical condition through the control. Label its endpoints and give the presenter a working keyboard path.

## Make atmosphere behave like space

Locate the emitter in both the plate and the rendering coordinates. In a lighthouse scene the beam pivots at the lantern as it turns towards and then away from the observer. A nearby rock can block part of the scattering. A reflection belongs to the receiving water and follows its broken surface. Inspect at least three moments, including the instant of maximum brightness. Check a frame without type: the viewer should still locate the source.

An inexpensive fixed-camera implementation can separate a clear plate, depth-shaped weather, animated in-scattering and surface response. Treat distant headlands and near rocks differently. For a qualitative fog layer, a transmittance term such as exp(-density * distance) mixes the original radiance with air light. Spatial modulation gives fog banks shape. Keep a local bright source visible through plausible attenuation. For rotating volumetric light, integrate along viewing rays inside the cone, stop at occluding depth, and pre-render a small sequence if it is too expensive live. Composite in a consistent color space and retain highlight detail. A texture atlas lets the player sample these frames deterministically during replay and reduced-motion capture.

## Screen at two scales

At thumbnail size, inspect the light path, silhouette and value structure. At full size, inspect thin edges, repeated textures, handoff registration, water highlights, beam banding and typography. During playback watch where the brightest patch travels. A beam that changes while the visible receiving surface stays frozen may need an animated reflection or a different shot framing. A quiet hold is intentional once the event has finished; decorative motion should never obscure the claim.

A photographic match move needs a silhouette and an anchor. Track the lamp center or another real landmark in both plates. At the halfway frame, inspect the entire border of the shrinking image. Mask at a window, lens ring or occluding wall, or use a matched cut when the shot geometry cannot support that camera move. When light rotates toward camera, foreshortening, glare and extinction communicate a change of bearing. Check the side-on and head-on moments so the beam does not appear to tilt vertically.

The [five-frame beam sweep](beam-sweep.jpg) comes from the independently built coastal study. Follow the stationary lantern through the short, bright head-on view and out to the shaft on the opposite side. The coastline stays in register across the sequence.
