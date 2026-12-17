# chess-book

An interactive chess book. Watch a position unfold, hear the explanation
and play the next move. The full written lessons are also available with
a board that follows the text.

Built on Andrew Soltis's *What It Takes to Become a Chess Master*
(Batsford 2012). All explanations are original — the book's ideas, not its
text. Every position, move line and puzzle solution is verified by replaying
it in chess.js before it ships.

## Read

    npm install
    npm run read          # → http://localhost:8878/

- **Watch** opens the four visual lessons in each of sections 1.1 and 1.2.
  Press play or make a move to start narration. Click a square name in the
  captions to locate it. Choose a timeline segment to replay a move.
  The player waits at each exercise. With sound off it uses timed captions.
- **Read** opens the written lesson. Section 1.2 also offers Guided mode.
- In Scroll mode the board follows the article. In Guided mode, Back and Next
  move between the same positions one at a time. Switch modes inside the lesson
  to keep your place.
- `←` / `→` jump between steps.
- In a puzzle, click a piece, then its square. "show the move" appears if
  you want it. Anywhere else, the board is free play — a "reset the board"
  link appears the moment you move something.

## Generate

Content is produced by a resumable pipeline (the same shape as Parhako's):

    syllabus/book.json  →  opencode (glm-5.3-flash) draft  →  validator
                            ↑ repair loop (validation errors go back)  ←

    npm run generate -- 1.2

The model workflow drafts and validates a section, runs up to one repair,
then rebuilds the manifest and commits the result. The authored sections
1.1 and 1.2 use the same generate command to build directly from their
syllabus specs. Their `visualTopics` reference starting steps by title.
`reader/story.js` replays the same frames in the browser and validator.
Each caption has a local Kokoro voice clip (voice `af_heart`) in
`reader/voice/<audio>.mp3`. The audio ID is the first 12 hex characters
of the UTF-8 caption's SHA-256. Regenerate the clip when changing a caption.

- `npm run queue -- list` — what's done, what's pending
- `npm run validate -- --all` — replay the sections and seed games
- `npm test` — check validator regressions
- `npm run generate -- 1.3 --dry` — inspect the prompt without calling the model

## Structure

    syllabus/   book.json — chapters, section specs (source of truth)
    data/       queue.json (derived) · source/games.pgn (verified seed games)
    prompts/    draft + repair prompt templates
    pipeline/   queue.mjs · generate.mjs · validate.mjs · log.mjs
    content/    <id>.json sections + index.json manifest (derived)
    reader/     static reader — no framework, no build step
