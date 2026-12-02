// Checks for reading and transposing chord sheets. Run tests/check.command (double-click it, or ChordClean's build.sh does).
// The code under test is cut straight out of index.html, so there is no second copy to keep in step.
// Sample lines here are made up: never add a real song's words.
'use strict';
const page = readFile('index.html');

function between(from, to) {
  const a = page.indexOf(from), b = page.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error('index.html has changed: cannot find "' + (a < 0 ? from : to) + '". Update tests/checks.js.');
  return page.slice(a, b);
}
const code = between('/* ---------- Music theory ---------- */', 'function renderRows(')
  + between('function keyLabel(', 'function renderKeys(')
  + between('/* --- export a song to rich text', 'async function exportSongRtf(')
  + between('const comparable = ', 'const changedSongs');
// jsc has no TextDecoder; the rich-text reader only needs it for single bytes
const Decoder = function () { this.decode = u => String.fromCharCode.apply(null, u); };
const app = new Function('TextDecoder', code +
  '; return { parseSong, layoutSong, isSection, isChordLine, EDIT_RE, editedTitle, textToRtf, rtfToText, comparable };')(Decoder);

let passed = 0; const failed = [];
function check(what, got, wanted) {
  const g = JSON.stringify(got), w = JSON.stringify(wanted);
  if (g === w) passed++; else failed.push(what + '\n      wanted ' + w + '\n      got    ' + g);
}

const parse = text => app.parseSong('Test song.txt', text);
const layout = (text, shift, more) => app.layoutSong(parse(text), shift || 0, Object.assign({ maxCols: 80, showCh: true, join: false, wrap: true }, more));
// each shown line as plain text: headings as "# Name", chords inside words as [C]word, end-of-line chords after " | "
function shown(text, shift, more) {
  const out = [];
  layout(text, shift, more).rows.forEach(r => {
    if (r.k === 'section') out.push('# ' + r.s);
    else if (r.k === 'note') out.push('(note) ' + r.s);
    else if (r.k === 'group') r.lines.forEach(l => out.push(l.t === 'inline' ? l.segs.map(g => (g.c ? '[' + g.c + ']' : '') + g.l).join('')
      : l.t === 'trail' ? l.s.replace(/\s+$/, '') + ' | ' + l.cl : l.s));
  });
  return out;
}
// a chord line as it appears after moving it "shift" semitones, in a song that starts in the key of its first chord
const chords = (line, shift) => shown('Title\n\n' + line + '\nsome plain words here\n', shift)[0];

/* ---------- spelling ---------- */
check('original key: flats stay flats', chords('C  Bb  F  Eb', 0), 'C  Bb  F  Eb');
check('original key: sharps stay sharps', chords('A  C#m  G#7', 0), 'A  C#m  G#7');
check('original key: minor song keeps Bb', chords('Am  Bb  E7', 0), 'Am  Bb  E7');
check('up 2: borrowed chords keep their place', chords('C  Bb  F  Eb', 2), 'D  C   G  F');
check('up 2: flats borrowed in a sharp key stay flats', chords('C  Ab  Bb  Db', 2), 'D  Bb  C   Eb');
check('original key: a Gb song is not respelled', shown('{title: T}\n{key: Gb}\nGb  Cb  Db\nwords\n', 0)[0], 'Gb  Cb  Db');
check('up 3: into a flat key', chords('C  Bb  F  Eb', 3), 'Eb Db  Ab Gb');
check('down 1 (up 11)', chords('C  F  G', 11), 'B  E  F#');
check('slash chords', chords('C  C/E  G/B', 2), 'D  D/F# A/C#');
check('chord endings are kept', chords('Cmaj7  Dm7b5  Gsus4  Fadd9', 2), 'Dmaj7  Em7b5  Asus4  Gadd9');
check('minor key moved up 1', chords('Am  Bb  E7', 1), 'Bbm B   F7');
check('no awkward Cb or E#', /Cb|E#|B#|Fb|##|bb/.test([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => chords('C  Bb  Eb  E  F#  B', n)).join(' ')), false);
check('twelve semitones one at a time comes home', [...Array(12).keys()].map(n => layout('T\n\nC  F  G\nx\n', n).head.key),
  ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']);
check('written key is shown as written', layout('{title: T}\n{key: Gb}\nGb  Cb\nx\n', 0).head.key, 'Gb');

/* ---------- lines of chords ---------- */
check('bracketed chord', chords('C (G) F', 2), 'D (A) G');
check('brackets round two chords', chords('(C G) F', 2), '(D A) G');
check('brackets inside a chord', chords('C7(b9)  (G(add9))', 2), 'D7(b9)  (A(add9))');
check('repeat mark in brackets', chords('C  G  (x2)', 2), 'D  A  (x2)');
check('stop and pause marks', chords('C (Stop) G (Pause).', 2), 'D (Stop) A (Pause).');
check('bars touching chords', chords('|C |G |F |', 2), '|D |A |G |');
check('bars with no spaces', chords('|C|G|Am|F|', 2), '|D|A|Bm|G|');
check('repeat bars', chords('||: C  G :||', 2), '||: D  A :||');
check('N.C. is left alone', chords('| N.C. |C |', 2), '| N.C. |D |');
['Dad | Mum', 'here and there', '(Oh yes)', '(A little more)', '| | |', 'A bird on the wire'].forEach(l => check('words, not chords: ' + l, app.isChordLine(l), false));

/* ---------- headings ---------- */
['Verse', 'Verse 1', 'verse2', 'VERSE ONE', 'Chorus x2', 'Chorus (x2)', '[Chorus]', '(Chorus)', '[Verse 2 - quiet]', 'Bridge:', 'Outro - repeat to fade',
  'Solo (verse chords)', 'Solo over verse chords', 'Pre-Chorus', 'Intro/Outro', 'Instrumental Break', 'Chorus 1 & 2', 'Link', 'Tag x3']
  .forEach(l => check('heading: ' + l, app.isSection(l), true));
['Break the news to me gently', 'Link your hand in mine', 'Tag along with us', 'Bridge the gap between us', 'Ending where we started', 'Verse by verse I learn it', 'Chorus of birds at dawn']
  .forEach(l => check('lyric, not a heading: ' + l, app.isSection(l), false));
check('label then bracketed chords', shown('T\n\nOutro: [D], [D]\n', 2).map(s => s.replace(/\s+/g, ' ')), ['# Outro', ' | E, E']);
check('label then a chord in brackets', shown('T\n\nIntro [A]\n', 2), ['# Intro', 'B']);
check('label then bar chords', shown('T\n\nIntro: |C |G |\n', 2), ['# Intro', '|D |A |']);

check('lyric after a label: only the label is the heading', shown('T\n\nVerse: some invented words\n'), ['# Verse', 'some invented words']);
check('lyric after a numbered label', shown('T\n\nChorus 2 (quiet): more made up words\n'), ['# Chorus 2 quiet', 'more made up words']);
check('chords above a label line stay over their words', shown('T\n\n       C     G\nVerse: some invented words\n'), ['# Verse', 'C     G', 'some invented words']);
check('chords inside a lyric after a label', shown('T\n\nChorus: [C]made [G]up\n'), ['# Chorus', '[C]made [G]up']);
['Chorus: x2', 'Outro: fade out', 'Verse: (quietly)'].forEach(l => check('all heading: ' + l, app.isSection(l), true));

/* ---------- title and artist ---------- */
const head = text => { const s = parse(text); return [s.title, s.artist]; };
check('first line is the title', head('My Own Tune\n\nC\nwords\n')[0], 'My Own Tune');
check('a title starting with a section word', head('Bridge the Gap\n\nC\nwords\n')[0], 'Bridge the Gap');
check('ChordPro title and artist', head('{title: My Own Tune}\n{artist: A Band}\n[C]words\n'), ['My Own Tune', 'A Band']);

/* ---------- other chord styles ---------- */
check('chords inside the words', shown('T\n\n[C]hello [Bb]there\n', 2), ['[D]hello [C]there']);
check('chords at the end of the line', shown('T\n\na lonely line [C], [Bb]\n', 2, { maxCols: 40 }).map(s => s.replace(/\s+\|/, ' |')), ['a lonely line | D, C']);
check('capo follows key: shapes stay, capo moves', [chords('C  F', 0), shown('T\n\nC  F\nwords\n', 2, { capo: true })[0], layout('T\n\nC  F\nwords\n', 2, { capo: true }).head.capo], ['C  F', 'C  F', 'Capo 2']);
check('ChordPro comment becomes a note', shown('{title: T}\n{c: gently}\n[C]words\n'), ['(note) gently', '[C]words']);
check('long lines wrap and lose no words', shown('T\n\nC                 G\none two three four five six seven eight nine ten eleven twelve\n', 0, { maxCols: 30 })
  .filter(s => !/^[\sA-G-]+$/.test(s)).join(' ').replace(/ - /g, ' ').replace(/\s+/g, ' ').trim(), 'one two three four five six seven eight nine ten eleven twelve');

/* ---------- songs coming back, and imports ---------- */
['Tune - edit.rtf', 'Tune - edit 2.rtf', 'Tune - edit copy.rtf', 'Tune - edit copy 3.docx'].forEach(n => check('edited song: ' + n, [app.EDIT_RE.test(n), app.editedTitle(n)], [true, 'Tune']));
['Tune.rtf', 'Tune edit.rtf', 'Edit - tune.txt'].forEach(n => check('not an edited song: ' + n, app.EDIT_RE.test(n), false));
const sample = 'Tune\n\nC  {G}  \\F\nwords and more words\n';
check('rich text there and back', app.rtfToText(app.textToRtf(sample)), sample);
check('line endings are not a change', app.comparable('a  \r\nb\r\n\r\n') === app.comparable('a\nb'), true);
check('a changed chord is a change', app.comparable('C\nwords') === app.comparable('G\nwords'), false);

if (failed.length) {
  print('\n' + failed.length + ' check' + (failed.length === 1 ? '' : 's') + ' FAILED (' + passed + ' passed):\n');
  failed.forEach(f => print('  ✗ ' + f + '\n'));
  throw new Error('checks failed');
}
print('All ' + passed + ' chord checks passed.');
