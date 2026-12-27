# The Lamp Is for Anyone Running

Original music for Pocket Realms. A rising fourth opens the keeper’s theme. At the breach the next pitch falls a whole tone below the expected minor third. The last cue answers with paired harp notes.

| File | Title | Scene | Duration |
| --- | --- | --- | --- |
| forest.mp3 | The Unlit Road | Lost Forest and winter paths | 40.32 s |
| hearth.mp3 | Orange Peel | Childhood memories and family meals | 36.48 s |
| breach.mp3 | Beneath the Boards | The seal, escape and first fights | 27.84 s |
| ashes.mp3 | Two Tugs | The reply, the empty cottage and aftermath | 46.08 s |
| lamp.mp3 | One Flame | Lighting the wayside lamp, the walk home, hanging the bell | 38.40 s |
| wars.mp3 | Sixty Winters | The history at the kitchen table | 34.56 s |
| title.mp3 | Every Road | The title screen | 45.60 s |

The score uses individual instrument recordings from [Versilian Studios Chamber Orchestra Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The independent embers.mp3 ambience uses filtered noise and short impulses. Music and effects follow separate controls.

Run `python3 tools/eclipse-score.py` with NumPy, SciPy, imageio-ffmpeg and curl installed to reproduce the audio. The script downloads the selected takes to the user's cache and writes seven MP3s here. Name cues on the command line to render only those. When replacing a deployed track, change its filename and runtime reference to prevent a stale heavy-asset cache hit.

## Hunter effects

`hunter0.mp3` is an original mono effects reel for the early chases. It layers a Sound creature take with synthesized throat pulses, breath, jaw clicks and ground impacts. Offsets in `js/audio.js` are in seconds with 120 ms of padding between effects. Keep the silence when encoding. The score and effects have separate volume controls.
