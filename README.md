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
- All 51 sections in chapters 1–7 open the same player.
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

## Chapters 2–4

The [lesson and variation guide](docs/chapters-2-4.md) lists the examples,
page references, playable lines and reconstruction notes. The numbered
quizzes follow the order of the printed answer key.

| Sections | Pages | Lessons |
| --- | --- | --- |
| 2.1–2.2 | 28–35 | Find targets, keep the initiative and defend by counterattacking |
| 2.3–2.4 | 35–41 | Reroute, coordinate and exchange idle pieces |
| 2.5–2.6 | 41–47 | Compare visualization and exact calculation, then review time spent |
| 2.7–2.8 | 48–50 | Quiz 7–15, including the Leningrad–Moscow match |
| 2.9 | Extra | Morphy, Keres, Smyslov and Shirov practice |
| 3.1–3.2 | 51–57 | Force concessions, interrupt a recapture and sacrifice for a square |
| 3.3–3.4 | 57–66 | Check a quiet move, accumulate small gains and mix threats with plans |
| 3.5 | 66–67 | Convert a passed pawn, then revisit Tal’s ending |
| 3.6 | 68–69 | Quiz 16–19 |
| 4.1–4.2 | 70–77 | Keep the game alive, avoid a fortress and compare candidate moves |
| 4.3 | 77–80 | Rework a promising move and look for winning chances after defending |
| 4.4 | 81–83 | Quiz 20–25 |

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

## Chapter 6 · Winnability

The [chapter guide](docs/chapter-6.md) maps pages 106–131 to 24 lessons,
including the six quizzes. Four comparisons let you try either move first.

| Section | Pages | Decision |
| --- | --- | --- |
| 6.1 Winnability | 106–110 | When is the advantage enough to trade? |
| 6.2 The Necessary ‘How’ | 110–115 | Can you reach the target? |
| 6.3 Golden Rule | 115–118 | Is a passed pawn worth more than an extra pawn? |
| 6.4 Positional, Not Material | 118–124 | Which pieces make the attack possible? |
| 6.5 The Winning Hierarchy | 124–127 | Which ending should you choose? |
| 6.6 When the Plan Outweighs the Ranking | 127–129 | Can the king win in an opposite-colored bishop ending? |
| 6.7–6.8 Quiz | 129–131 | Apply the ideas in positions 32–37 |

## Chapter 7 · Easier

The [chapter guide](docs/chapter-7.md) lists 39 decisions and 69 variations
across 25 narrated lessons. An original study illustrates the missing page 139 diagram.

| Section | Pages | Decision |
| --- | --- | --- |
| 7.1 Easier | 132–134 | Attack now or regroup the knight? |
| 7.2 Work Load | 134–137 | Who has to find more precise moves? |
| 7.3 Work Load · The Championship Clock | 137–138 | What can you calculate in the time left? |
| 7.4 Easiness Equation | 138–141 | How many moves keep the advantage? |
| 7.5 Easiness Equation · The Endgame | 141–142 | Whose task gets easier after the exchange? |
| 7.6 Reducing Three Results to Two | 142–145 | Can you keep winning chances without risking a loss? |
| 7.7 Reducing Three Results to Two · Defense | 145–146 | Can the defender force a draw? |
| 7.8 Quiz · 38–41 | 146–147 | Apply the ideas to four game positions |

## Author and rebuild lessons

Read [How the interactive chapters are made](docs/authoring.md) for the
Chapter 6 workflow, from checking historical games to recording narration.

All 51 sections are authored in `syllabus/book.json`. With `"hand-made": true`
and `spec.fixedSteps`, the builder compiles the section locally and refreshes
the contents index. The [old OpenCode drafting pipeline](pipeline/README.md)
and [draft and repair prompts](prompts/README.md) are obsolete.

    npm run generate -- 6.1 --dry   # preview the authored JSON
    npm run generate -- 6.1         # rebuild the section
    npm run validate -- --all
    npm test

## Structure

    syllabus/   book.json — chapters, section specs (source of truth)
    data/       queue.json (derived) · source/games.pgn (verified seed games)
    prompts/    obsolete draft and repair templates
    pipeline/   queue.mjs · generate.mjs · validate.mjs · log.mjs
    content/    <id>.json sections + index.json manifest (derived)
    reader/     static reader — no framework, no build step
