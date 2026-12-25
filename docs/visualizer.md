# Visualizer

Open the full-screen visualizer with the visualizer button in the player bar
(or from the Now Playing view). Move the mouse to show the top bar; `Esc`
closes it.

## Modes

The mode button cycles through five modes:

| Mode | What it shows | Changing the look |
|---|---|---|
| **Milkdrop** | Butterchurn port of Winamp's MilkDrop, about 250 bundled presets, auto-cycles every 15 s | Previous / next preset buttons |
| **Spectrum** | Seven built-in canvas displays (bars, mirror, radial, oscilloscope, waterfall, VU needles, Lissajous) | Click the picture |
| **AudioMotion** | audioMotion-analyzer with six curated presets | Click the picture |
| **Lyrics** | Album art with synced lyrics | — |
| **VoltViz** | 67 WebGL and canvas styles by Sander de Wildt | Previous / next buttons or the style list |

## VoltViz

- **Choosing a style.** The previous/next buttons step through the styles and
  the name appears in the bar. The style list next to them groups all styles
  and jumps straight to one. The chosen style is remembered per user in this
  browser (`voltviz_style`, see [localstorage.md](localstorage.md)); if a
  remembered style no longer exists, the first style is used.
- **What it needs.** Every style runs on WebGL2 or a plain canvas, so all
  of them work in Firefox, Safari and on plain `http://` installs. None of them
  needs WebGPU any more.
- **Newest scenes** (VoltViz 0.40–0.52): Nixie Clock, VU Meter 3D, Split
  Flap, Ink Marbling, Event Horizon, Code Rain, Smoke Rings, Fault Cathedral,
  Eclipse Rings, Pendulum Wave, Prism Bloom, Arc Loom, Hex Tide and Ferrofluid
  head the style list, followed by the 3D scenes added in 0.38 (Liquid Smoke,
  Murmuration, Lamp Theatre, Cymatics Sand Plate, Kintsugi, Caustics Pool,
  Kinetic Pin-Mirrors, Tesla Coil). They are the heaviest styles; on a weak
  GPU, pick a canvas style instead.
- **The playing track.** VoltViz gets the title, artist, album and cover of
  the playing song, on start and on every track change. Split Flap announces
  the track on its departure board, Nixie Clock spells the title, and the
  cover styles (Blur Image, Background Image, Glitch Background, Vinyl,
  Halftone Pulse, Kintsugi and others) show the real album art. A song
  without art gets VoltViz's own placeholder cover. Radio streams pass the
  station's logo through Velvet's radio art proxy, so no request leaves the
  server's origin.
- **Upstream settings are not shown.** VoltViz 0.52 added per-style looks,
  colours and camera views to its own Settings panel. Velvet shows every
  style with its default look and automatic camera.
- **Tempo.** For tracks with an analysed BPM (see [bpm-harmonic.md](bpm-harmonic.md))
  the BPM is handed to VoltViz (`bpm` / `setBpm`) and updated on every track
  change; without one it gets `null`. The styles react to the audio itself
  either way.
- **Loading.** The VoltViz code (`webapp/assets/js/lib/voltviz/`) is
  downloaded the first time you select the mode, not at player start-up.
  While it loads the bar shows *Loading VoltViz…*.
- **When it can't run.** If the module cannot load or the browser/GPU cannot
  create the renderer, a message appears and the visualizer returns to the
  previous mode. A single style that the GPU rejects shows a message and the
  previous style stays. The WebGL2 scenes (the newer 3D scenes, Pulsar,
  Oscilloscope, Daybreak, Blob Tracker, Tunnel, Circular and others) instead
  draw *GPU rendering not available* in the picture when the browser has no
  WebGL2 or the GPU drops the context; step to a canvas style from there.
- **Resources.** Switching to another mode or closing the visualizer destroys
  the VoltViz renderer, so no animation or GPU work keeps running in the
  background.
- **Cyber Matrix can wash out to white.** Its glowing particles have a fixed
  size in screen pixels and get brighter with the bass, so in a small window
  (below roughly 1280×720) or with bass-heavy music they add up to a white
  screen. Upstream VoltViz behaves the same; it is not a Velvet or graphics
  driver problem. Full screen and calmer music show the intended particle
  grid.
- **Styles not included.** Of upstream VoltViz, Moss Ball and Flame
  (non-commercial licenses) and Aurora Waves, Shambhala, Inside Quantum, Holo
  Blinds and Particles Stream (adapted from outside shaders or demos whose
  license is not stated) are left out, since Velvet is GPL-3.0. Your Logo is
  left out because it needs an uploaded logo. See `NOTICE.md`.

## What the visualizer listens to

All audio-reactive modes (Milkdrop, Spectrum, AudioMotion, VoltViz) read the
browser's own audio graph *after* the EQ and ReplayGain, so they show what you
hear. Nothing is connected to the speakers twice.

They need the browser's audio engine: play a song first, otherwise the
visualizer asks you to. When the music plays on another output (a Velvet Room,
Sonos, server audio), VoltViz behaves exactly like the other audio-reactive
modes: it reacts to whatever runs through this browser's audio graph (when
casting, that graph keeps running muted so the meters and visualizers stay
fed).
