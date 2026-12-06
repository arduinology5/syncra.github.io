# SYNCRA

**Listen together, perfectly in sync.** SYNCRA is a browser-based listening-party app. One person (the host) creates a station and adds songs, friends join with a PIN, and everyone hears the same song at the same moment, with chat, live lyrics, karaoke and visuals. There are no accounts and nothing to install.

The app is available in **English** and **Bahasa Malaysia** (switch with the EN/BM button).

---

## Features

**Listening together**
- Create a station with an auto-generated PIN (minimum 8 characters) and share it.
- Playback is synchronised for everyone: play, pause, skip, seek, shuffle and repeat.
- Shared queue. The host can let listeners add songs, and can hand playback control to any listener.
- Live chat with floating messages. The People list shows who is in the station.
- Display names must be unique. If a listener leaves and returns with the same name, the host remembers the control permission (for as long as the host's tab stays open).
- Lossless formats (FLAC, WAV, AIFF) are detected and played untouched. MP3, M4A/AAC, OGG/Opus also supported.

**Sound**
- **Karaoke** – adjustable vocal level (works on every device).
- **Karaoke AI** – studio-quality vocal removal with HTDemucs, PC with NVIDIA GPU only.
- **Auto volume** – measures every song and evens out loudness, so one song is never much louder than the next. The host measures the next song in advance. On by default.
- **Fade in/out** – on pause and resume, 0.5 to 5 seconds, set separately on each device.
- 10-band equalizer with presets.

**Lyrics**
- Synced, line-by-line lyrics from [LRCLIB](https://lrclib.net).
- Automatic lookup for the current song, plus manual search if the match is wrong.

**Look and feel**
- Liquid-glass interface with a background that takes its colours from the album cover.
- 10 rhythm animations (Peaks, Vinyl, Terrain, Aurora, Ripples, Halo, Galaxy, Mandala, Skyline, Scope). Tap the animation to change style. Each person can turn it on or off on their own device.
- Installable on a phone or desktop (web app manifest and icons included).


## Privacy

- No accounts, no database. Songs are sent device-to-device and disappear when the tab is closed.
- A public PeerJS server only helps devices find each other; it never receives the songs. Public STUN/TURN servers may relay encrypted traffic when a direct connection is not possible.
- Lyrics: when Lyrics is on, the song's title and artist are sent to lrclib.net.
- Karaoke AI: the model is downloaded from Hugging Face; your audio is never uploaded.
- Stored in your browser only: your display name, the AI agreement choice, and a reference to the AI folder you picked.
- People in a station can see each other's IP address, as with any peer-to-peer connection. Only share the PIN with people you trust.

---

## Limits

- Songs added by listeners: up to 150 MB each, 200 songs per queue.
- Everyone's connection speed matters: the host uploads each song to every listener.
- Control permissions are remembered only while the host's tab stays open.

---

## Third-party components

SYNCRA loads these from public CDNs and services. Check each project's licence and terms before any commercial use.

- [PeerJS](https://peerjs.com) – connection setup
- [jsmediatags](https://github.com/aadsm/jsmediatags) – reads song title, artist and cover art
- [ONNX Runtime Web](https://onnxruntime.ai) and [demucs-web](https://github.com/timcsy/demucs-web) – run the HTDemucs model in the browser
- [HTDemucs](https://github.com/facebookresearch/demucs) – vocal separation model by Meta Research
- [LRCLIB](https://lrclib.net) – community lyrics database
- [Hugging Face](https://huggingface.co) – hosts the model file

Lyrics and music remain the property of their owners. You are responsible for having the right to play and share the songs you add.

---
