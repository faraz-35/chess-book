# How the interactive chapters are made

Chapter 6 is the worked example. Codex mapped the chapter, selected positions,
wrote the board sequences and commentary, and checked the finished lessons.
A GLM-5.4 worker drafted six short introductions from supplied teaching points.
Codex edited those drafts. A separate GLM test job timed out without producing
a patch, so Codex wrote the regression tests locally.

The durable sources are [the syllabus](../syllabus/book.json), [game scores](../data/source/games.pgn)
and [recorded clips](../reader/voice/). Local Python helpers assembled the
Chapter 6 specs and rendered audio. Those one-off helpers and voice models
are outside the repository. The checked-in Node tools can rebuild the reader
JSON from the finished specs. They do not research games, write lessons or
synthesize missing audio.

## 1. Map the chapter before writing

Read the chapter and its quiz answers together. Make a checklist for each
heading with its pages, ideas, games, candidate moves, defensive replies and
conclusions. Keep the order and quiz numbers so a reader can follow along in
print. Record ambiguities and additions in a [coverage guide](chapter-6.md).

For example, the first quiz in the available Chapter 6 text repeats 31.
Chapter 5 already uses 31 and the answer key identifies the Moscow game as
32. The digital review therefore runs from 32 to 37. Write fresh explanations
throughout. Give historical context and abstract ideas a short reading slide.
For a claim about a position, show the relevant squares, move or reply.

## 2. Recover the board and separate play from analysis

Find each game in a PGN collection. Check players, event, year and the moves
around the diagram. If names vary across archives, search for a distinctive
sequence of several moves and verify the surrounding position. Chapter 6 used
Python with python-chess for PGN replay and DuckDB to search Caissabase move
records. The coverage guide lists the collections and exceptions.

Save verified scores in `data/source/games.pgn` with identifiable event tags.
Reference those events in `spec.seedGames`. Replay the score to the position
immediately before the lesson begins. Save the preceding SAN moves as
`setup` on the board step. The builder converts them into a FEN, preserving
side to move, castling rights, en passant and move number.

Use an explicit `fen` for a reconstructed diagram. Label it in the lesson and
explain the uncertainty in the guide. For example, Polovodin–Tseitlin begins
at move 29 because the earlier notation was ambiguous. Keep hypothetical
continuations separate from historical moves. Legal replay alone cannot
prove attribution, historical accuracy or a best-move claim.

## 3. Author a single narrated flow

Add each section to its chapter in `syllabus/book.json` with an ID, title,
`"hand-made": true` and a `spec`. Describe its goal, key ideas, exercise mix
and seed games. Use the final topic in section 6.1 as a compact reference.

| Part | What to write |
| --- | --- |
| `fixedSteps` | 5–8 ordered reading and position steps. Give each a unique title. A `subsection` begins a group. Include 2–6 quiz steps. |
| Reading step | Original `text` with blank lines between paragraphs and one `slideAudio` ID per paragraph, in order. |
| Board step | A `setup` or `fen`, optional `moves` before the first question, and a `quiz` with solution, hint and praise. Include candidate variations when offering a choice. |
| `visualTopics` | A title, game label in `position`, page range in `pages`, and a `start` matching the board step title. Use `orientation: "black"` for Black’s decisions. |
| `frames` | Start with a `reading` reference to the reading step title, plus heading and kind. Give each board frame a caption and audio ID. Use `focus` for squares and `arrows` for routes. |

In Leko–San Segundo, the first 92 half-moves set up White’s 47th move.
The student can play **Qf4** or **Qxd5** first. The capture leaves the rook
in front of its own passed pawn. Keeping queens lets the rook reposition
before the next exchange offer. Both branches show the consequences on the
board. The second line starts from the original decision position.

Use these conventions from [the shared lesson compiler](../reader/story.js).

- A single-move question has `ask`, `hint`, `hintAudio` and a `guide` arrow.
  The next frame plays the exact answer in SAN.
- A two-way comparison ends the topic with `choices`. Each choice has a
  label, a narrated `compare` introduction and frames beginning with its move.
  The learner’s selection determines playback order.
- Attach optional `lines` to the frame where the alternative
  begins. Each line has a title and narrated move frames. Leave a following
  frame for the return. Use `kind: "Analysis"` for an analytical continuation
  on the main path. Never append an unplayed finish to a historical score.

## 4. Record the words the learner sees

Collect reading paragraphs, captions, hints, comparison introductions and
side lines. Deduplicate by the first 12 lowercase hex characters of the
SHA-256 digest of the exact UTF-8 display string. For example, in Node:

```js
import { createHash } from "node:crypto";
const clipId = text => createHash("sha256").update(text, "utf8").digest("hex").slice(0, 12);
```

Store each clip as `reader/voice/<id>.mp3`. Put the same ID in `audio`,
`hintAudio` or `slideAudio`. Apply pronunciation substitutions only to the
spoken copy, for example reading “f7” as “eff seven”. Changing punctuation
in the display string also changes its ID.

Chapter 6 used local Kokoro ONNX with the quantized v1.0 model, voice
`af_heart`, speed 0.98 and language `en-us`. The helper wrote WAV samples
and used FFmpeg to normalize and encode each clip.

```sh
ffmpeg -i clip.wav -af loudnorm=I=-18:TP=-2:LRA=7 -ar 24000 -b:a 64k clip.mp3
```

Name the result with its ID. Reuse unchanged clips across chapters. Check
that files decode and listen to representative names, squares and transitions.
The validator checks filenames and hashes. It cannot judge pronunciation.

## 5. Build and verify

From the repository root, install dependencies with `npm install`. Confirm
both the authored flag and `spec.fixedSteps` exist before generating. Without
them the obsolete OpenCode fallback can still run. No OpenCode credentials
are needed for the authored path.

```sh
npm run generate -- 6.1 --dry
npm run generate -- 6.1
npm run validate -- --all
npm test
npm run read
```

Repeat the build for each changed section. It refreshes the section JSON,
contents index, queue and progress log. The authored branch leaves commits
to the author. Fix problems in the syllabus and rebuild.

Extend [the tests](../pipeline/validate.test.mjs) with expected headings,
page coverage, quiz numbering and branch counts. Compare each recorded
position and continuation to the corresponding PGN up to the start of
analysis. Test both comparison orders and returns from variations.

Open [the queen trade example](http://localhost:8878/section.html?s=6.1&topic=4)
and [the first review](http://localhost:8878/section.html?s=6.7). Check the
reading, highlighted squares, board orientation, moves, hints, playback and
navigation. Include source changes, generated files, new clips, tests and
coverage notes in the commit. After an authorized deployment, compare live
section files and sampled clips against the committed copies.
