# Motion Keynote Plugin for Claude Code

Create cinematic, presenter-driven motion graphics presentations and interactive standalone HTML decks with animated scenes, data, physical metaphors, and staged reveals.

## Features

- **Cinematic Direction**: Guides storyboarding, full-bleed composition, visual handoffs, lighting, and multi-act pacing in the spirit of *The Last Boring Slide*
- **Presenter-Driven Player**: Includes a zero-dependency Canvas 2D player (`assets/player.js`) with incremental beats, speaker notes, overview grid, fullscreen, blackout, autoplay, keyboard/pointer controls, Web Audio cues, and reduced-motion support
- **Offline HTML Bundling**: Packages the player and authored deck JavaScript into a single self-contained HTML file via `scripts/bundle.py`
- **Reference Studies & Visual Calibration**: Ships working Canvas 2D (`ink.js`) and WebGL (`relief.js`) studies plus reference hold, handoff, and lighting plates
- **Automated Frame Screening**: Captures held-frame, action, and transition contact sheets deterministically with Playwright and Pillow via `scripts/screen.py`

## Installation

Add this plugin to your Claude Code configuration:

```bash
claude --plugin-dir /path/to/motion-keynote
```

Or copy to your project's `.claude-plugin/` directory.

## Usage

### Automatic Skill Activation

The `motion-keynote` skill activates automatically when you ask to:
- Create a cinematic, presenter-driven motion graphics presentation
- Build an interactive standalone HTML deck with animated scenes and staged reveals
- Design a keynote where ideas unfold through data, physical metaphors, and visual handoffs
- Produce a talk in the spirit of *The Last Boring Slide*
- Screen or calibrate transitions, held frames, and cinematic lighting in an HTML deck

### Example Requests

- "Create a motion keynote HTML deck explaining how distributed consensus works using physical metaphors"
- "Build an interactive presenter-driven presentation on our Q4 architecture migration with staged reveals and speaker notes"
- "Design a cinematic 5-chapter keynote comparing two cloud resilience strategies with a live interactive divider"
- "Bundle my deck script with the Motion Keynote player and screen its held frames and transitions"

## Components

- **Skill**: `motion-keynote` — end-to-end direction, player contract, bundling, and screening workflow for cinematic motion graphics decks
- **References**: `direction.md` — visual craft, physical metaphors, transitions, renderer selection, and reference calibration
- **References**: `cinematic-light.md` — atmospheric lighting, volumetric beams, matched comparisons, and two-scale screening
- **References**: `player.md` — `MotionKeynote.mount` contract, controls, deterministic capture hooks, cue audio, and scene studies
- **References**: `screening.md` — visual rubric, failure signatures, and Playwright contact-sheet review workflow
- **References (Media)**: `reference-holds.png`, `reference-handoffs.png`, `beam-sweep.jpg` — visual calibration plates
- **Assets**: `assets/player.js`, `assets/studies/ink.js`, `assets/studies/relief.js` — bundled Canvas 2D player and working studies
- **Scripts**: `scripts/bundle.py` (single-file offline HTML bundler), `scripts/screen.py` (Playwright + Pillow contact-sheet capturer)
- **Agent**: `agents/openai.yaml` — OpenAI agent interface definition

## License

Check the plugin directory or marketplace repository for licensing information.
