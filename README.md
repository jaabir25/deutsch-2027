# Deutsch 2027

A personal German study room for January–December 2027. The plan starts at A1 and uses familiar B1-style conversation tasks as a year-end target. The ten grammar lessons are a curated core. Goethe’s level-based exercises provide extra listening, reading, writing, and exam practice.

Start on the Alphabet page to hear letter names, try example words and identify sounds by ear.

The daily listening challenge picks five words each day. Choose the English meaning by ear, replay missed words, and try to beat your best score.

## Run locally

From this folder, run:

```sh
python -m http.server 8000
```

Open [Deutsch 2027 on localhost](http://localhost:8000). Serve the folder over HTTP for reliable browser storage and YouTube embedding.

## Publish to GitHub Pages

Upload the site files in this folder to the root of a GitHub repository. In the repository’s **Settings → Pages**, choose **Deploy from a branch**, then select your default branch and **/ (root)**. All asset paths are relative. There is no build step.

Study days, the timer, card schedules, grammar checkmarks, and practice notes are saved in your browser for that site address. A local copy and a GitHub Pages copy have separate progress. Lessons include embedded YouTube players. Use the YouTube link if a player is blocked in your location or browser. German pronunciation uses 244 bundled WAV clips generated with the [Piper Thorsten German neural voice](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium). The Speaking room offers four branching conversations with slow playback, model replies, and microphone recording. Your take stays on the device and is discarded when you leave the turn.

The dashboard can be explored before January. Automatic and manual study-day logging run during the 2027 calendar year. A study day counts once even if you finish multiple sessions.

