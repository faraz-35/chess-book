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
- All twenty-one sections in chapters 1–5 open the same player, including older bookmarks.
  The original step data still supplies positions, quizzes and memory questions.
  Sections without visual topics retain the basic reader fallback.

## Background for section 1.1

The memory exercise adapts the short recall task described by
[Chase and Simon](https://gwern.net/doc/psychology/chess/1973-chase.pdf).
The eight-second exercise is our own. The shuffled illustration uses the same
pieces and is separate from the historical game. The introduction draws on
[research on cognitive ability and chess skill](https://www.sciencedirect.com/science/article/pii/S0160289616301593).
The [Opera Game](https://www.chess.com/terms/opera-game-chess) positions come
from the recorded game in `data/source/games.pgn`.

## Strategy and review in sections 1.3 and 1.4

The promotion race starts from [Kramnik–Adams, Wijk aan Zee 2000](https://historicchessgames.com/games/tata-steel-hoogovens-wijk-aan-zee-2000-kramnik-adams-2/).
After White's push the lesson explores a hypothetical queen capture.
Two studies cover rerouting and development. The section ends with
[Kasimdzhanov–Anand, Linares 2005](https://historicchessgames.com/games/linares-2005-kasimdzhanov-anand-33/),
where a pawn push limits several pieces.

The chapter test uses Réti–Tartakower, a Sicilian study and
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

Give the opponent two useful moves in your head, then decide whether to
force play, prevent counterplay or take time to improve a piece.

| Section | Board task | Examples |
| --- | --- | --- |
| 5.1 Who Needs to Hurry? | Remove checks, race development and save an attacking bishop from exchange. | Topalov–Gashimov, Anand–Nikolić, Malaniuk–Alexandrov study |
| 5.2 Buy Time for the Attack | Lock one wing, change targets and identify when to start calculating. | Hennings–McCurdy study, Smyslov–Filip |
| 5.3 Critical Positions | Trade an outpost, prevent a blockade and compare the same sacrifice one move apart. | Hug–Spassky, Polgár–Kasparov, Euwe–Carls |
| 5.4 Trends and the Rooks | Count useful moves, interrupt an unfavorable trend and trace rook routes. | Christiansen–Short, Short–Kasparov, Hasangatin–Yakovich study, Nijboer–Rublevsky |
| 5.5 The Sense Test | Play review problems 26–31. | Nevostrujev–Volzhin study, Carlsen–Nakamura, Foisor–Hoang Thanh Trang, Seirawan–van der Wiel, Atalik–Negelescu study, Karpov–Yusupov |

The five studies adapt the ideas in original positions. The two lessons on
the locked wing share one study. For historical examples, the game scores
come from [PGN Mentor](https://www.pgnmentor.com/files.html) and the
[2010 Women’s Olympiad archive](https://theweekinchess.com/assets/files/pgn/olymw10.pgn).
Problem 29 shows the pawn-first analysis. The recorded queen-first order
reaches the same ending, where Seirawan developed his bishop to b2.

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
