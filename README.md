# chess-book

An interactive chess book. Watch a position unfold, hear the explanation
and play the next move. Theory and history appear alongside the relevant
position, with the same words in the narration and captions.

Built on Andrew Soltis's *What It Takes to Become a Chess Master*
(Batsford 2012). All explanations are original — the book's ideas, not its
text. Every position, move line and puzzle solution is verified by replaying
it in chess.js before it ships.

## Read

    npm install
    npm run read          # → http://localhost:8878/

- Open a section and press **Start lesson**. Theory, history and takeaways
  appear as narrated text slides. The active paragraph is highlighted.
  **Text slides** jumps to a page by title. **To board** skips to the exercise.
  Playback pauses for your moves.
  Drag a piece or tap its starting and ending squares. In comparisons, your
  choice plays first, then the board resets to show the other line.
- Tap a square name in a caption to locate it. The timeline and arrow keys
  let you revisit individual positions. Muting switches to timed captions.
- All 28 sections in chapters 1–5 open the same player.
  The original step data still supplies positions, quizzes and memory questions.
  Sections without visual topics retain the basic reader fallback.

## Chapter 1 · What Matters Most

The [coverage and variation guide](docs/chapter-1.md) maps the 17 lessons
to the book and its answer key. The chapter starts with Kramnik–Adams.
Use **Jump to position** during any of the four opening replays to go
straight to the middlegame.

| Section | Pages | Focus |
| --- | --- | --- |
| 1.1 What Matters Most | 7–11 | A promotion race and development with tempo |
| 1.2 Do’s and Don’ts | 11–15 | Conflicting rules, a change of aim and king safety |
| 1.3 Priorities | 15–18 | When to restrict an opponent instead of improving your own piece |
| 1.4 Prioritizing Practice | 18–25 | Three Sicilians and a review of Soltis’s own loss |
| 1.5 Quiz · 1–6 | 25–27 | All six decisions with the answer lines from pages 191–192 |

Previous bookmarks for 1.1–1.4 now point to the new chapter. For the
original drills use 1.6–1.9 respectively, with the same topic numbers.

### Extra practice in section 1.6

The memory exercise adapts the short recall task described by
[Chase and Simon](https://gwern.net/doc/psychology/chess/1973-chase.pdf).
The eight-second exercise is our own. The shuffled illustration uses the same
pieces and is separate from the historical game. The introduction draws on
[research on cognitive ability and chess skill](https://www.sciencedirect.com/science/article/pii/S0160289616301593).
The [Opera Game](https://www.chess.com/terms/opera-game-chess) positions come
from the recorded game in `data/source/games.pgn`.

### Extra practice in sections 1.8 and 1.9

The promotion race starts from [Kramnik–Adams, Wijk aan Zee 2000](https://historicchessgames.com/games/tata-steel-hoogovens-wijk-aan-zee-2000-kramnik-adams-2/).
After White's push the lesson explores a hypothetical queen capture.
Two studies cover rerouting and development. The section ends with
[Kasimdzhanov–Anand, Linares 2005](https://historicchessgames.com/games/linares-2005-kasimdzhanov-anand-33/),
where a pawn push limits several pieces.

The extra test uses Réti–Tartakower, a Sicilian study and
[Short–Topalov, Novgorod 1997](https://historicchessgames.com/games/novgorod-1997-short-topalov-20/).
In the last decision either recapture starts the comparison. Topalov played
the pawn capture. The queen capture is analysis. The final lesson returns to
the game after the queen trade. Tests check the historical positions and moves
against the PGN, separately from the analysis lines.

## Chapter 2 · Habits

This chapter adapts the three habits and review exercises in
[Soltis, chapter 2](https://studylib.net/doc/26976820/what-it-takes-to-become-a-chess-master)
into original lessons. Use the chapter menu below the board to jump between sections.

| Section | What to practise | Board examples |
| --- | --- | --- |
| 2.1 Finding Targets | Notice loose pawns and future entry squares. Switch targets to keep the initiative or defend actively. | Morphy, Grischuk, Volkov and a [Philidor rook ending](https://www.chess.com/terms/philidor-position-chess) |
| 2.2 Give Every Piece a Job | Reroute a piece, free a square, coordinate an attack or trade an idle piece. | Morozevich, two stages of Ståhlberg–Keres and Karpov |
| 2.3 How Far to Calculate | Compare winning routes, test a plan against a dangerous reply and visualize an ending before exchanging. | Shirov–Carlsen, Karjakin–Onischuk and two stages of Lautier–Cvitan |
| 2.4 The Habits Test | Make nine decisions, including a defensive calculation and a choice before the time control. Practise reviewing your own decisions. | Smyslov, Leko, Kholmov and Shirov |

The twelve additional game scores come from the [PGN Mentor player archives](https://www.pgnmentor.com/files.html).
The Opera Game reuses the chapter 1 score. The Philidor position is a study.
In the historical comparisons, Shirov played the queen move and Kholmov kept
the queens on. The alternatives are analysis. Either order is playable.

## Chapter 3 · Little Tactics

The lessons adapt [Soltis, chapter 3](https://studylib.net/doc/26976820/what-it-takes-to-become-a-chess-master).
After each exchange, look for an improvement that survives a good defense.

| Section | What to practise | Board examples |
| --- | --- | --- |
| 3.1 A Threat with a Purpose | Use a temporary lead, fight a pin, interrupt a recapture and create lasting pawn targets. | McShane–Carlsen, Hertneck–Vaganian and Grischuk–Giri |
| 3.2 One Move Further | Compare the capture and the refusal. Turn a small concession into an entry square. | Smyslov–Tal, Bareev–Yudasin and Botvinnik–Szilágyi |
| 3.3 Turning Pressure into Progress | Stop a knight maneuver, switch wings, protect a passer and count the moves to promotion. | Averbakh–Neikirch, a study and the finish of Smyslov–Tal |
| 3.4 The Little Tactics Test | Find the problem piece or target, play a move and judge the result. | Anand–Topalov, Piket–Timman, Botvinnik–Tal and Vaganian–Hübner |

The eleven game scores come from the [PGN Mentor player archives](https://www.pgnmentor.com/files.html).
In the comparisons, Hertneck inserted a knight move, Yudasin retreated the bishop
and Szilágyi blocked with a pawn. The other branches are analysis.
The protected passer in 3.3 is a composed position. In 3.4, the knight routes
starting with 14.Ng5 and 18.Nf3 are analysis. Anand played 14.Qc1 and Piket
played 18.Bh6. The lessons also explore possible play after Smyslov and Hübner resigned.

## Chapter 4 · More

These lessons adapt [Soltis, chapter 4](https://studylib.net/doc/26976820/what-it-takes-to-become-a-chess-master)
and questions 20–25. The twelve additional game scores come from the
[PGN Mentor player archives](https://www.pgnmentor.com/files.html).

| Section | Decision to practise | Examples |
| --- | --- | --- |
| 4.1 Keep the Game Alive | Pose new problems without gambling. Spot a fortress before trading. | Two stages of a study based on Kmoch–Grünfeld, then Salov–Anand |
| 4.2 Look Past the First Good Move | Improve a forcing sequence and compare the practical difficulty of two defenses. | Sasikiran–Kasimdzhanov and Björnsson–Tal |
| 4.3 Give the Idea Another Chance | Test the counterattack, decide when to spend time and reassess after escaping danger. | A study inspired by Vorobyev–Belov, [Browne–Bisguier](https://www.chess.com/article/view/walter-brownes-best-games), Karjakin–Gelfand and Adams–Zhukova |
| 4.4 The More Test | Play all six review positions, including the cases where the best immediate gain is worth postponing. | Carlsen–Nepomniachtchi, Smyslov–O’Kelly, Mádl–Chiburdanidze, Lputian–Ivanchuk, Ivanchuk–Blatný and Gurgenidze–Tal |

Four lessons use study positions. The Vienna and Moscow studies illustrate
ideas from the book without claiming to reproduce game scores. The comparison
before Tal’s exchange sacrifice puts the bishop on b7 to allow a queen trade
on d2. In the recorded game that bishop started the maneuver on d7. Both
positions converge after the bishop goes to c6. Variations and continuations
after resignation in historical lessons are marked as analysis.

## Chapter 5 · Sense

The [chapter coverage audit](docs/chapter-5.md) maps 23 lessons to the
printed pages, game scores, quiz answers and side lines. The section list
follows the book. Each lesson shows the corresponding page range.

| Section | Pages | Focus |
| --- | --- | --- |
| 5.1 Sense | 84–87 | Danger, human risk, timing and development |
| 5.2 Counterplay | 87–90 | Trading an attacker, locking a wing and switching plans |
| 5.3 Prophylaxis = Time Saved | 90–92 | Five preventive moves and the decision to offer a pawn |
| 5.4 Critical Positions | 92–96 | Structural changes, impossible-looking moves and delayed sacrifices |
| 5.5 Plus-moves | 96–101 | Compare improvements and interrupt an unfavorable trend |
| 5.6 Visualize the Rooks | 101–103 | Compare future rook routes and use the third rank twice |
| 5.7 Quiz | 103–105 | All six problems, 26–31 |

Side lines play automatically. **Explore variations** selects one directly.
**Return to game** resumes at the next lesson frame from the original position.
**Jump to position** skips an opening replay. A board frame can supply
`lines`, each with a title and an array of narrated move frames. The compiler
replays each line from the position after its parent frame. Leave a following
frame for the return. Each topic's optional `pages` field supplies its print
reference and the section range on the contents page.

## Generate

Content is produced by a resumable pipeline (the same shape as Parhako's):

    syllabus/book.json  →  opencode (glm-5.3-flash) draft  →  validator
                            ↑ repair loop (validation errors go back)  ←

    npm run generate -- 1.2

The model workflow drafts and validates a section, runs up to one repair,
then rebuilds the manifest and commits the result. The authored sections
in chapters 1–5 use the same generate command to build directly from their
syllabus specs. Their `visualTopics` reference starting steps by title.
Set `"orientation": "black"` on a topic to show Black at the bottom.
`reader/story.js` replays the same frames in the browser and validator.
For a full text slide, use a `reading` frame that names a written step by
title. Separate the step's plain-text paragraphs with blank lines and supply
an ordered `slideAudio` array of clip IDs. Each slide must appear exactly once.
Each caption has a local Kokoro voice clip (voice `af_heart`) in
`reader/voice/<audio>.mp3`. The audio ID is the first 12 hex characters
of the UTF-8 caption's SHA-256. Regenerate the clip when changing a caption.

- `npm run queue -- list` — what's done, what's pending
- `npm run validate -- --all` — replay the sections and seed games
- `npm test` — check validator regressions
- `npm run generate -- 1.3 --dry` — preview the authored section without writing files

## Structure

    syllabus/   book.json — chapters, section specs (source of truth)
    data/       queue.json (derived) · source/games.pgn (verified seed games)
    prompts/    draft + repair prompt templates
    pipeline/   queue.mjs · generate.mjs · validate.mjs · log.mjs
    content/    <id>.json sections + index.json manifest (derived)
    reader/     static reader — no framework, no build step
