# chess-book

Build original, narrated chess lessons based on Andrew Soltis’s *What It Takes
to Become a Chess Master* (Batsford, 2012). Read the [authoring guide](docs/authoring.md)
and the [Chapter 7 coverage guide](docs/chapter-7.md) before adding a chapter.

## Current workflow

Author the chapter directly in `syllabus/book.json`. All sections in Chapters
1–7 use `"hand-made": true` with `spec.fixedSteps` and `spec.visualTopics`.
The active part of `pipeline/generate.mjs` compiles and validates these specs
without calling a model.

**Obsolete** — the OpenCode/GLM draft and repair pipeline and both templates
in `prompts/`. Do not use them for new lessons. The legacy fallback is still
executable when the authored fields are missing. Check both fields before
running the generator. The queue, authored builder, validator and tests in
`pipeline/` remain active.

## Lesson rules

- Map headings, page ranges, examples, concepts, variations and numbered
  quizzes against the chapter and answer key. Record sources, adaptations
  and gaps in a chapter guide. Write original explanations. Never quote Soltis.
- Add verified game scores to `data/source/games.pgn`. Never invent historical
  moves. Mark reconstructions and distinguish analysis from recorded play.
  Check positions against scores separately from checking legality.
- Keep sections to 5–8 fixed steps, including 2–6 quiz steps. Combine brief
  narrated readings with board demonstrations in one flow. Use the board
  for moves, threats and alternatives. Include hints and explain the outcome.
- Regenerate narration for changed captions, hints and reading paragraphs.
  Store MP3s in `reader/voice/`. Check both audio and the rendered lesson.
- Use the shared static reader in `reader/`. Never generate per-section HTML.
  Edit the syllabus and rebuild derived `content/<id>.json`, `content/index.json`
  and queue state through the tools. Do not hand-edit generated files.
- Extend `pipeline/validate.test.mjs` for chapter coverage, game replay and
  variation returns. Log actions in `PROGRESS.log`, one timestamped line each.

## Commands

    npm run generate -- 6.1 --dry   # preview authored JSON
    npm run generate -- 6.1         # rebuild one section and refresh the index
    npm run queue -- list           # inspect section status
    npm run queue -- reindex        # rebuild only the derived index
    npm run validate -- --all       # replay all sections and seed games
    npm test                        # regression and chapter checks
    npm run read                    # http://localhost:8878/
