# Kannada Caption Studio — v0.1 starter

A desktop-friendly React/Vite prototype for a Kannada-first video caption editor.

## Run locally

1. Install Node.js 20 or newer.
2. Open a terminal in this folder.
3. Run `npm install`
4. Run `npm run dev`
5. Open the local URL printed by Vite.

## Included in this starter

- Local video import and browser preview
- Sample Kannada captions and editable caption text
- Basic caption timing controls
- Live caption overlay while the video plays
- Built-in visual text styles (Clean, Word Pop, Neon Glow, Bounce, Typewriter, Cinematic)
- Custom font loading for TTF, OTF, WOFF and WOFF2 in the current browser session
- Font selection and Kannada preview
- Simple caption timeline
- SRT subtitle export
- Project metadata/style export as `.kcs.json`

## Not implemented yet

This is a functional UI prototype, not the complete production editor described in the master prompt.

- Automatic AI/Whisper transcription is not connected.
- XML/JSON effect preset parsing is not connected.
- MP4/MOV rendering and lossless FFmpeg export are not implemented.
- The project JSON currently saves caption/style metadata, not the source video or imported font files.
- Imported fonts are loaded into the current browser session and are not yet persisted between sessions.
- Effects are starter CSS preview treatments, not a full motion-graphics engine.

## Next engineering milestones

1. Add a local backend (Tauri + Rust) and FFmpeg integration.
2. Add a local Whisper transcription worker with Kannada language selection and word timestamps.
3. Persist project assets and font files with project-relative references.
4. Define and validate a versioned XML/JSON animation preset schema.
5. Build a deterministic render pipeline so exported text matches the preview.
6. Add automated tests for Kannada shaping, subtitle timing, and export output.

Use fonts and other assets only in accordance with their licenses.
