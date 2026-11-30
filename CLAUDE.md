# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

SongViewer is an offline-capable web app (PWA) that shows chord charts on an iPad, inspired by OnSong. It is used live, so it must open and work without a network. `README.md` documents the features and the ChordPro support.

It has a companion repo, **ChordClean** (cleans lyric documents; its Mac app hosts this page), with its own `CLAUDE.md`. Features often touch both. Chat history and Claude's memory do not move between computers, so these two files are the handover: **keep them up to date when behaviour or conventions change.** Open items are listed in ChordClean's file.

## Working with the owner

- New to GitHub: explain git ideas plainly (a commit is saved on this Mac only; a push sends it to GitHub).
- **Commit only when asked.** The owner pushes from **GitHub Desktop**; `git fetch`/`push` from the shell has failed for lack of credentials.
- Commit on the checked-out branch (`main`); no new branches unless asked.
- These files are published with the repo, so put no personal details or private songs in them. `.gitignore` keeps a copyrighted sample song local; add any other real songs there rather than committing them.

## Every commit that changes the app (not needed for notes like this file)

- **Bump `APP_VERSION`** in `index.html` (`'v31 · 29 Nov'`: next number, today's date). It is how the owner checks which version the iPad is running.
- Update `README.md` when a feature changes.
- Rebuild the Mac app (`./build.sh` in `../ChordClean`), which embeds a copy of these files.

## Files

- `index.html`: the whole app (HTML, CSS, JS), no build step or package manager. Sections are marked `/* ---------- Name ---------- */`.
- `preview.html`: iPad-shaped frame used on a computer and inside ChordClean.app; sizes are in `DEVICES`.
- `sw.js`: offline support. Network first, saved copy after 2.5 s or on failure.
- `manifest.json`, `vendor/` (bundled QR libraries), `samples/`, and the icon PNGs (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`).
- A new file the app needs goes in `SHELL` in `sw.js` (and bump `CACHE`) **and** in the copy list in ChordClean's `build.sh`.

## Running

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765/index.html. The iPad runs a hosted HTTPS copy added to the Home Screen; after a push is published, **Reload latest version** in the app fetches it and keeps songs and settings. The owner's gig iPad is a 13″ iPad Air (2026).

## Architecture notes

- Top positions use `--safetop`, not `env(safe-area-inset-top)`: a Home Screen iPad (`.homeipad`) adds 24px, because iPadOS 27 blurs the page below the status bar. 24 was measured on the gig iPad; a solid black status bar or an opaque top strip did not stop the blur.
- Data is in `localStorage` under `sv.*` keys, mirrored to IndexedDB because iOS can lose late writes. Existing libraries and backup files must keep loading after any change.
- Songs are stored as text and parsed on display (`parseSong`). Edits to title and artist are written into that text as `{title:}` / `{artist:}`.
- `HOST` is non-null only inside ChordClean.app: saving goes through a native Save panel, state is saved to a file by the app, documents are sent to it for cleaning, and no service worker is registered. In a browser or on the iPad, `HOST` is null.
- `window.svHost` is the app's way in, and `HOST.postMessage` types (`save`, `saveFile`, `airdrop`, `convert`, `ready`) are the way out. Change `chordclean.swift` to match.
- `EDIT_RE` (`Song - edit.rtf` coming back) must match `isEditedSong` in ChordClean.
- PDFs are written by hand (no library): Courier and Helvetica, colours in `PDF_THEMES`, defaults in `PDF_DEFAULTS`.

## Testing

`tests/check.command` (double-click it, or run it; ChordClean's `build.sh` runs it first and stops if it fails) checks how chord sheets are read and transposed, headings, titles and edited-song names. It uses macOS's built-in `jsc`, with nothing to install. `tests/checks.js` cuts the code out of `index.html` between named markers, so renaming those needs the same change there. **Add a check with every fix to reading or transposing**, with made-up words only.

Nothing automatic covers the screens, saving or imports. Try changes in a browser through the local server, and test inside the Mac app with ChordClean's headless self-test (described in its `CLAUDE.md`). Neither covers touch, pedals, the share sheet or offline use on a real iPad, so say what has not been tried there.
