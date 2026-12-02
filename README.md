# Song Viewer

A small offline-capable web app (PWA) for showing chord charts on an iPad, inspired by OnSong. It opens the text files produced by
ChordClean and **ChordPro** files.

## Features
- **Songs, Books and Sets** (Library): add files from the Files app, build books (subsets) and sets (ordered lists), step through a set with the
  screen edges or a pedal
- Chords above the lyrics, inline `[G]word` (ChordPro), or at the end of the line `[C], [C], [F], [F]`; tap near the top for the controls and pick a
  key: all chords transpose. In the original key chords show as written; in other keys a borrowed chord keeps its place (B♭ in C becomes C in D). Chords in brackets, `C (G) F`, and against bar lines, `|C |G|`, transpose too
- A heading is a section word with only a label after it (`Verse 2`, `Chorus x2`, `Outro - fade`, `[Bridge]`, `Solo:`); a lyric that merely starts with one stays a lyric
- **Reload latest version** replaces the saved copy only once the new files have all downloaded, so tapping it offline is harmless
- **Edit title & artist** from the controls; the Mac app asks for them straight after Clean Clipboard. They are saved in the song as `{title:}` / `{artist:}`
- **Export song to edit (rich text)** saves `Song - edit.rtf`. Change it in TextEdit, Pages or Word, keep the name, and add it back (a Finder copy, `Song - edit copy.rtf`, works too): it replaces that song and keeps its key, books and sets. Any other rich-text file added as a song is turned into plain text
- **Export song to PDF** from the controls, in the key you have set (sets and books have their own **PDF…** button in the Library); choose colour on white, the screen's colours on black, or black and white; in colour, lyrics take their section's colour as on screen. In the Mac app, saving one song's PDF opens its StemFetch song folder when there is one
- Section colours (Intro, Verse, Chorus, Bridge, Solo, Outro); chords always yellow
- Auto-fit to the screen, long lines wrap onto a ` - ` line, short lines can be joined; text size, spacing and the rest are remembered per song
- **Song list** (☰ at the top right, or tap the bottom line): jump to any song in the set or book, or search every song for a request. After a song from outside the set, next carries on from where you left and previous goes back
- **Edit song text** from the controls: fix words or chords in a plain editor; the song keeps its name, key, books and sets
- **Add songs** to a book or set has a search box
- Playing through a set or book, a line along the bottom shows your place and the next song with its key (`4 / 18 · Next: Title (G)`); turn it off in the controls
- The screen is kept on unless you turn that off in the controls
- Hands-free: auto-scroll, edge taps, pedal keys (ignored while a dialog is open)
- A warning appears if the device stops saving changes (storage full or blocked)
- **Send sets to the iPad:** in the Mac app, tick them in Library ▸ Sets and choose **Send to iPad…** (AirDrop), or **Save set file…**. On the iPad: Library ▸ Sets ▸ **Import file…**. Sending a set again offers to replace the iPad's copy or keep both
- Importing a backup or shared sets lists any songs whose words differ from yours, and can update them while keeping your keys, books, sets and display settings
- Backup and restore; share sets by AirDrop or as an animated QR code (works offline); print sets or books as PDF
- On a Mac the same app opens in an iPad-shaped preview, and ChordClean.app hosts it in a native window

## ChordPro
Files ending `.cho`, `.crd`, `.chopro`, `.chordpro` or `.pro` (and `.txt`) are read as ChordPro. Supported:
- `{title}` `{artist}` `{subtitle}` `{composer}` `{key}` `{capo}` `{tempo}` (also `{meta: name value}`), shown in the header
- `{start_of_verse}` / `{sov}`, `{start_of_chorus}` / `{soc}`, `{start_of_bridge}` / `{sob}` and any `{start_of_xxx}`, with a label
  (`{sov: Verse 1}` or `label="Verse 1"`) and the matching `{end_of_...}`; `{chorus}` repeats the last chorus
- `{start_of_tab}` / `{start_of_grid}` blocks are shown exactly as written
- `{comment: ...}` / `{c:}` / `{ci:}` / `{cb:}` show as italic notes; lines starting with `#` are ignored
- inline chords `[Am7]`, `[C/G]`, plus `[N.C.]` and `[*annotations]` (these are not transposed)
- a file with several songs (`{new_song}` / `{ns}`) is split into one song each

A ChordPro song is named after its content, `Artist - Title.cho`, so importing the same song again replaces it instead of adding a copy.
Not supported (ignored): `{define}`, `{transpose}`, `{columns}`, `{new_page}`, chord diagrams and fonts/colours/sizes.

## Running locally
```bash
python3 -m http.server 8765
```
Then open http://localhost:8765/index.html

## Installing on an iPad
Serve the folder over HTTPS (e.g. GitHub Pages), open it in Safari, then Share → Add to Home Screen.

An icon already on the Home Screen may keep its old picture. **Removing it can delete the songs saved in it**, so export a backup
(Library → Backup) and check the file is in Files before removing and re-adding it, then import the backup.

Opened from an iPad's Home Screen, everything at the top starts a little lower, clear of the blur iPadOS draws under its status bar.

## Files
- `index.html` – the whole app (HTML, CSS, JS)
- `preview.html` – the iPad-shaped preview used on a computer and inside ChordClean.app
- `manifest.json`, `sw.js` – installable/offline support
- `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` – the Home Screen icon
- `vendor/` – QR code libraries (bundled so QR sharing works offline)
- `samples/` – example song files for testing
- `tests/` – checks of chord reading and transposing: double-click `check.command` on a Mac
