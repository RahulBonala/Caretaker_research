# Recordings archive

This folder keeps every voice clip recorded for Caretaker that the research app does **not** play. The clips the app plays are in `public/audio/{lang}/` (308 MP3 files, 28 per language, listed in each folder's `README.md`).

## `hackathon-mp4/` (42 MP4 files)

The first voiceover set, recorded for the hackathon build (the `main` branch of `RahulBonala/Caretaker`). It is copied here byte for byte.

- English: 20 call lines (`askTaken`, `readback`, `greeting`, `nurseComing` and others).
- Hindi and Telugu: 5 lines each.
- Gujarati, Malayalam, Marathi, Odia, Punjabi, Tamil: `greeting` and `sample`.
- `VOICEOVER_SCRIPTS.hackathon.md` is the script they were read from.

**Why they are not served:** the research build changed the call wording (for example the call now opens "Hello, this is Caretaker, an automated assistant calling for {hospital}."). These clips speak the old lines, so playing them would make the audio disagree with the text on screen and with the study conditions. Use them only as reference, or to compare voices.

To use a clip again, re-record it against the current wording in `server/lang/{lang}.json` and save it as MP3 under `public/audio/{lang}/`, following that folder's `README.md`. Do not copy these MP4 files into `public/audio/`.
