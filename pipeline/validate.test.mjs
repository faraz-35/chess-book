import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { validateSection } from "./validate.mjs";
import { Chess } from "chess.js";
import { compileTopics, compareLines } from "../reader/story.js";

const readChapter = (id, count) => Array.from({ length: count }, (_, i) =>
  JSON.parse(readFileSync(new URL(`../content/${id}.${i + 1}.json`, import.meta.url), "utf8")));
const chapterOne = readChapter(1, 9);
const [matters, rules, priorities, applying, reviewOne, masters, pilot, improve, steering] = chapterOne;
const core = chapterOne.slice(0, 5);
const habits = readChapter(2, 9);
const tactics = readChapter(3, 6);
const more = readChapter(4, 4);
const [pressure, candidates, loyalty, moreTest] = more;
const easier = readChapter(7, 8);
const winnability = readChapter(6, 8);
const sense = readChapter(5, 7);
const [urgency, counterplay, prevention, critical, trends, rooks, senseTest] = sense;
const chaptersAfterOne = [...habits, ...tactics, ...more, ...sense];
const revised = [...habits, ...tactics, ...more];
const expectedTopics = new Map([
  ...[...core, ...revised, ...sense].map((doc, i) => [doc, [
    2, 3, 2, 4, 6,
    3, 3, 3, 2, 4, 3, 4, 5, 4,
    3, 2, 3, 3, 2, 4,
    4, 4, 4, 6,
    3, 3, 2, 4, 3, 2, 6,
  ][i]]),
]);
const topicCount = doc => expectedTopics.get(doc) ?? 4;

test("the lesson presents each text slide once, using all paragraphs from the written step", () => {
  for (const [doc, count] of [
    [matters, 3], [rules, 3], [priorities, 4], [applying, 4], [reviewOne, 2],
    [masters, 6], [pilot, 2], [improve, 4], [steering, 3],
    ...habits.map((doc, i) => [doc, [3, 3, 3, 4, 4, 4, 3, 2, 4][i]]),
    ...tactics.map((doc, i) => [doc, [4, 4, 4, 5, 3, 4][i]]),
    [pressure, 4], [candidates, 4], [loyalty, 4], [moreTest, 2],
    [urgency, 5], [counterplay, 3], [prevention, 3], [critical, 4], [trends, 4], [rooks, 3], [senseTest, 2],
  ]) {
    const topics = compileTopics(doc, Chess);
    const slides = topics.flatMap(t => t.frames).filter(frame => frame.reading);
    assert.equal(topics[0].frames[0], slides[0]);
    assert.equal(slides.length, count);
    const steps = doc.sections.flatMap(s => s.steps).filter(step => step.slideAudio);
    assert.deepEqual(slides.map(f => f.reading), steps.map(s => s.title));
    slides.forEach((slide, i) => {
      assert.equal(slide.paragraphs.map(p => p.caption).join("\n\n"), steps[i].text);
      assert.equal(slide.fen, slide.before);
    });
  }
});

test("both choices run exactly once, starting with the student's move and resetting the board", () => {
  const topics = compileTopics(pilot, Chess);
  const comparisons = [reviewOne, pilot, steering, ...chaptersAfterOne, ...winnability, ...easier].flatMap(doc =>
    compileTopics(doc, Chess).filter(topic => topic.frames.at(-1).choices));
  assert.equal(comparisons.length, 32);
  for (const topic of comparisons) {
    const question = topic.frames.at(-1);
    for (const choice of question.choices) {
      const sequence = compareLines(topic, choice);
      assert.equal(sequence.length, topic.frameCount);
      const frames = sequence.slice(topic.frames.length);
      const reset = frames.findIndex(frame => frame.reset && !frame.variation);
      const other = question.choices.find(candidate => candidate !== choice);
      assert.deepEqual(frames.slice(0, reset), choice.frames);
      assert.equal(frames[reset].fen, question.fen);
      assert.equal(frames[reset + 1].before, question.fen);
      assert.deepEqual(frames.slice(reset + 1), other.frames);
    }
  }
  const push = topics[2].frames.at(-1).choices[0];
  assert.equal(push.frames.length, 1);
  assert.equal(push.frames[0].fen, topics[3].fen);
  assert.equal(topics[3].frames[1].ask, "cxd4");
});

test("each original quiz is playable in the lesson from its actual position", () => {
  for (const doc of [...chapterOne, ...chaptersAfterOne, ...winnability, ...easier]) {
    const frames = compileTopics(doc, Chess).flatMap(t => t.frames);
    const game = new Chess(doc.baseFen);
    for (const step of doc.sections.flatMap(s => s.steps)) {
      if (step.fen) game.load(step.fen);
      for (const move of step.moves ?? []) game.move(move);
      if (!step.quiz) continue;
      const answers = frames.filter(f => f.fen === game.fen())
        .flatMap(f => f.choices?.map(choice => choice.move.san) ?? [f.ask]);
      assert.ok(answers.includes(step.quiz.solution), step.title);
      game.move(step.quiz.solution);
    }
  }
});

test("move exercises face the player to move, including the six-position reviews", () => {
  for (const [doc, count] of [
    [matters, 2], [rules, 3], [priorities, 3], [applying, 8], [reviewOne, 9],
    [improve, 2], [steering, 3], ...habits.map((doc, i) => [doc, [3, 3, 3, 2, 6, 4, 5, 8, 4][i]]),
    ...tactics.map((doc, i) => [doc, [3, 2, 4, 3, 3, 4][i]]),
    ...[...more, ...sense].map(doc => [doc, topicCount(doc)]),
  ]) {
    const topics = compileTopics(doc, Chess);
    assert.equal(topics.length, topicCount(doc));
    const questions = topics.flatMap(topic => topic.frames.filter(f => f.ask || f.choices).map(f => {
      assert.equal(new Chess(f.fen).turn(), topic.orientation === "black" ? "b" : "w");
      return f;
    }));
    assert.equal(questions.length, count);
  }
});

test("square selections have hints and leave the displayed position unchanged", () => {
  for (const [doc, expected] of [
    [matters, ["a8"]], [rules, ["f2"]], [priorities, ["a6"]], [applying, ["b5"]],
    [habits[0], ["g7", "h3"]], [habits[1], ["h8"]], [habits[4], ["f7", "g6"]], [habits[5], ["c2"]],
    [habits[6], ["f2", "b7", "c3"]], [habits[7], ["e6", "e5"]], [habits[8], ["b7", "e4", "b7", "e4", "f4"]],
    [tactics[0], ["d5"]], [tactics[2], ["g8"]], [tactics[3], ["f7"]], [tactics[5], ["b5", "e6", "c4", "h7"]],
    [pressure, ["c1"]], [candidates, ["h3"]], [loyalty, ["d6"]], [moreTest, ["b7", "f1", "g2"]],
    [urgency, ["h3"]], [prevention, ["h1"]], [critical, ["d3"]], [rooks, ["g7"]], [senseTest, []],
  ]) {
    const topics = compileTopics(doc, Chess);
    const taps = topics.flatMap(topic => topic.frames.filter(f => f.target));
    assert.deepEqual(taps.map(f => f.target), expected);
    for (const topic of topics) {
      topic.frames.forEach((frame, index) => {
        if (!frame.target) return;
        assert.ok(frame.hint && frame.guide.includes(frame.target));
        assert.equal(topic.frames[index + 1].before, frame.fen);
      });
    }
  }
});

test("historical examples follow the seed games up to the start of any analysis", () => {
  const seeds = readFileSync(new URL("../data/source/games.pgn", import.meta.url), "utf8");
  const [intro, principles, rank, practiceOne, quizOne] = core.map(doc => compileTopics(doc, Chess));
  const strategy = compileTopics(improve, Chess);
  const review = compileTopics(steering, Chess);
  const [find, defense, lazy, work, think, must, quizA, quizB, extra] = habits.map(doc => compileTopics(doc, Chess));
  const [force, combo, further, habit, convert, test] = tactics.map(doc => compileTopics(doc, Chess));
  const [press, compare, persist, reviewMore] = more.map(doc => compileTopics(doc, Chess));
  const [rush, race, slow, turn, forecast, lift, reviewSense] = sense.map(doc => compileTopics(doc, Chess));
  for (const [topic, event, ply, white, black] of [
    [intro[0], "Hoogovens", 88, "Vladimir Kramnik"], [intro[1], "World Cup", 0, "Timman"],
    [principles[0], "PCA-World Championship", 33, "Anand"], [principles[1], "Russian Championship", 21, "Sorokin"],
    [principles[2], "It", 40, "Adams"], [rank[0], "Rilton Cup", 40, "Yakovich"], [rank[1], "Eu Team Ch", 35, "Lanka"],
    [practiceOne[0], "Georgian Championship", 0, "Sanikidze"], [practiceOne[1], "Linares", 0, "Rustam"],
    [practiceOne[2], "Novgorod", 0, "Nigel"], [practiceOne[3], "WchT U26", 23, "Huebner"],
    [quizOne[0], "Spanish Championship", 42, "Spraggett"], [quizOne[1], "XXVI SuperGM", 34, "Carlsen"],
    [quizOne[3], "Fujitsu-Siemens Giants", 42, "Anand"], [quizOne[4], "NAO Masters", 35, "Fressinet"],
    [quizOne[5], "ECC", 34, "Beliavsky"],
    [strategy[0], "Hoogovens", 88], [strategy[3], "Linares", 39],
    [review[0], "Caro-Kann catastrophe", 16], [review[2], "Novgorod", 35], [review[3], "Novgorod", 49],
    [find[1], "Cap Mem B", 42], [find[2], "39th Olympiad Men", 51, "Kamsky"],
    [defense[0], "Cup European Club", 26], [defense[1], "XXXVI Capablanca Mem Elite", 71],
    [lazy[0], "Dhaka", 32], [lazy[1], "Erevan", 33], [lazy[2], "Muenchen ol", 35],
    [work[0], "PlusGSM Rapid Match", 64], [work[1], "Bundesliga 2003-4", 34],
    [think[0], "Tal Mem", 64], [think[1], "39th Olympiad Men", 50, "Karjakin"],
    [think[2], "2nd IECC", 68], [think[3], "2nd IECC", 114],
    [must[0], "URS-ch31", 36], [must[1], "URS-ch31", 56], [must[2], "URS-ch31", 78],
    [quizA[0], "ch-ESP Final", 53], [quizA[1], "British Championship", 26],
    [quizA[2], "Aeroflot Open", 38], [quizA[3], "Yopal", 54],
    [quizB[0], "RUS-Cup6", 60], [quizB[1], "RUS vs. ROW", 63], [quizB[2], "Ch Slovenia", 40],
    [quizB[4], "Leningrad vs Moscow", 30],
    [extra[0], "Opera Game", 12], [extra[1], "Muenchen ol", 65], [extra[2], "Alekhine mem", 62],
    [extra[3], "ch-ESP Final", 85],
    [force[0], "2nd London Chess Classic", 34], [force[1], "2nd London Chess Classic", 40],
    [force[2], "Bundesliga 9192", 28], [combo[0], "20th Amber Rapid", 34],
    [combo[1], "URS Spartakiad", 41], [further[0], "Malmo", 36], [further[1], "IBM", 34], [further[2], "IBM", 50],
    [habit[0], "Groningen PCA", 20], [habit[1], "Portoroz Interzonal", 34], [habit[2], "Portoroz Interzonal", 48],
    [convert[0], "Slanchev Breag", 44], [convert[1], "URS Spartakiad", 129],
    [test[0], "Amber Blindfold", 26], [test[1], "NLD-ch", 22],
    [test[2], "World Championship 24th", 26], [test[3], "Thessaloniki ol (Men)", 24],
    [press[0], "It", 19, "Kmoch"], [press[1], "It", 28, "Kmoch"], [persist[0], "Moscow", 30, "Vorobyev"],
    [press[2], "Hoogovens", 85, "Salov"], [press[3], "Hoogovens", 88, "Salov"],
    [compare[0], "FIDE World Cup Gp C", 61], [compare[1], "FIDE World Cup Gp C", 62],
    [compare[3], "Reykjavik", 32], [persist[1], "USA-ch", 26], [persist[2], "World Cup", 20],
    [persist[3], "8th Gibtelecom Masters", 85],
    [reviewMore[0], "73rd Tata Steel GMA", 65], [reviewMore[1], "Groningen", 54],
    [reviewMore[2], "ch-Europe Women", 43], [reviewMore[3], "GM", 29],
    [reviewMore[4], "Wch U20", 57], [reviewMore[5], "Gori", 27],
    [rush[0], "XXVII SuperGM", 72], [rush[1], "FIDE-Wch k.o.", 30], [rush[2], "FIDE-Wch k.o.", 39],
    [race[0], "Minsk", 0], [race[1], "Harrachov", 38], [race[2], "Harrachov", 50],
    [slow[0], "EU-chT", 24, "Smyslov"], [slow[1], "EU-chT", 37, "Smyslov"],
    [turn[0], "EU-chT", 35, "Hug"], [turn[1], "Eurotel Trophy", 41],
    [turn[2], "Eurotel Trophy", 45], [turn[3], "Haag olm", 38],
    [forecast[0], "Hastings7980", 0], [forecast[1], "Corus", 36], [forecast[2], "ch-RUS", 27],
    [lift[0], "Olympiad", 32], [lift[1], "Olympiad", 44],
    [reviewSense[0], "RUS-ch team", 40], [reviewSense[4], "Romania", 20],
    [reviewSense[1], "73rd Tata Steel GMA", 34, "Carlsen", "Nakamura"],
    [reviewSense[2], "39th Olympiad Women", 59], [reviewSense[3], "Hoogovens", 22, "Seirawan"],
    [reviewSense[5], "Candidats sf1", 42],
  ]) {
    const pgn = seeds.split(/(?=^\[Event )/m).find(s =>
      s.startsWith(`[Event "${event}"]`) && (!white || s.includes(`[White "${white}`)) &&
      (!black || s.includes(`[Black "${black}`)));
    assert.ok(pgn, event);
    const game = new Chess();
    assert.ok(game.load_pgn(pgn.trim()), event);
    const moves = game.history();
    game.reset();
    for (const move of moves.slice(0, ply)) game.move(move);
    assert.equal(topic.fen, game.fen(), event);
    const played = topic.frames.at(-1).choices?.[0].frames ?? [];
    const frames = [...topic.frames, ...played];
    for (const frame of frames) {
      if (frame.kind === "Analysis") break;
      if (!frame.move || frame.variation) continue;
      assert.ok(game.move(moves[game.history().length]));
      assert.equal(frame.fen, game.fen(), event);
    }
  }
});

test("More carries the positions into the next lesson, including the transition from study to game", () => {
  const vienna = compileTopics(pressure, Chess);
  const compare = compileTopics(candidates, Chess);
  assert.equal(vienna[0].frames.at(-1).fen, vienna[1].fen);
  assert.equal(vienna[2].frames.at(-1).choices[0].frames.at(-1).fen, vienna[3].fen);
  assert.equal(compare[0].frames.at(-1).choices[0].frames[0].fen, compare[1].fen);
  assert.equal(compare[2].frames.at(-1).fen, compare[3].fen);
});

test("the shuffled memory illustration never changes the game", () => {
  const frames = compileTopics(masters, Chess)[1].frames;
  const index = frames.findIndex(frame => frame.illustration === "shuffle");
  assert.equal(frames[index - 1].fen, frames[index + 1].fen);
});

test("memory answers must match the hidden position", () => {
  const doc = structuredClone(masters);
  const step = doc.sections.flatMap(s => s.steps).find(step => step.flash);
  step.flash.questions[0].answer = 0;
  assert.ok(validateSection(doc).some(error => error.message.includes("Memory answer")));
});

test("the pilot replays each variation from its quiz position and carries only the solution", () => {
  assert.deepEqual(validateSection(pilot), []);
});

const invalidChess = [
  ["invalid board orientation", doc => { doc.visualTopics[0].orientation = "sideways"; }, "visualTopics"],
  ["omitted text slide", doc => doc.visualTopics[0].frames.shift(), "visualTopics"],
  ["outdated text slide recording", (doc, steps) => { steps[0].text += " Changed."; }, "visualTopics"],
  ["unrecorded paragraph", (doc, steps) => { steps[0].text += "\n\nA new idea."; }, "visualTopics"],
  ["illegal visual branch", (doc) => {
    doc.visualTopics[0].frames.at(-1).choices[0].frames[1].move = "Qh8#";
  }, "visualTopics"],
  ["outdated comparison recording", (doc) => {
    doc.visualTopics[0].frames.at(-1).choices[1].compare.caption = "Changed comparison";
  }, "visualTopics"],
  ["invalid board arrow", (doc) => {
    doc.visualTopics[0].frames[1].arrows = ["a1i9"];
  }, "visualTopics"],
  ["outdated voice clip", (doc) => {
    doc.visualTopics[0].frames[1].caption = "Changed narration";
  }, "visualTopics"],
  ["outdated hint recording", (doc) => {
    doc.visualTopics[0].frames.at(-1).hint = "Changed hint";
  }, "visualTopics"],
  ["invalid FEN", (doc) => { doc.baseFen = "invalid"; }, "baseFen"],
  ["illegal lesson move", (doc, steps) => { steps[1].moves[0] = "Qh8#"; }, ".moves[0]"],
  ["illegal quiz solution", (doc, steps) => { steps[0].quiz.solution = "Qh8#"; }, ".quiz.solution"],
  ["illegal inline move", (doc, steps) => { steps[1].text += " <m Qh8#>mate</m>"; }, ".text"],
  ["illegal variation reply", (doc, steps) => {
    steps[0].quiz.variations[1].moves[1] = "hxg4";
  }, ".quiz.variations[1].moves[1]"],
  ["illegal variation reference", (doc, steps) => {
    steps[0].quiz.variations[0].feedback += " <m Qh8#>mate</m>";
  }, ".quiz.variations[0].feedback"],
];

for (const [label, modify, errorPath] of invalidChess) {
  test(`rejects an ${label}`, () => {
    const doc = structuredClone(pilot);
    modify(doc, doc.sections[0].steps);
    const errors = validateSection(doc);
    assert.ok(errors.some(({ path }) => path.endsWith(errorPath)), JSON.stringify(errors));
  });
}

test("PGN validation reads moves after a blank line and checks later games", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "chess-book-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, "games.pgn");
  writeFileSync(file, '[Event "Legal"]\n\n1. e4 e5 *\n\n[Event "Illegal"]\n\n1. d4 d5 2. Qh8# *\n');
  const cli = fileURLToPath(new URL("./validate.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [cli, file, "--json"], { encoding: "utf8" });
  assert.equal(result.status, 1, result.stderr || result.stdout);
  const [error, ...rest] = JSON.parse(result.stdout);
  assert.equal(rest.length, 0);
  assert.ok(error.path.endsWith("#games[1]"));
  assert.match(error.message, /Qh8#.*illegal/);
});

test("Chapter 1 keeps the printed headings, all six decisions and the opening replays", () => {
  checkBookOrder(core, ["What Matters Most", "Do’s and Don’ts", "Priorities", "Prioritizing Practice", "Quiz · 1–6"],
    [[9, 6], [3, 2, 3], [6, 3], [1, 9, 6, 2], [4, 0, 0, 0, 3, 1]]);
  const topics = core.flatMap(doc => compileTopics(doc, Chess));
  const openings = topics.map(t => t.frames.filter(f => f.kind === "Opening").length);
  assert.deepEqual(openings.filter(Boolean), [19, 29, 35, 31]);
  const quiz = compileTopics(reviewOne, Chess);
  assert.deepEqual(quiz.map(t => t.frames.find(f => f.ask || f.choices)).map(f =>
    f.ask ?? f.choices.map(choice => choice.move.san)), ["Rxe8+", "Nc7", ["Nf3", "Nxc6"], "b5", "Bxe5", "c5"]);
  assert.match(quiz[2].position, /Reconstructed/);
});

test("Chapters 2–4 preserve the page order and return from each variation", () => {
  checkBookOrder(habits.slice(0, 8), [
    "Habits · Finding Targets",
    "Targets and Initiative · Targets in Defense",
    "Lazy Pieces · Moving the Furniture",
    "Work it or Trade it",
    "Low-Calc Thinking",
    "Must-Calc",
    "Quiz · 7–10",
    "Quiz · 11–15"
  ], [
    [5, 4, 4],
    [10, 6, 0],
    [2, 2, 7],
    [3, 2],
    [10, 3, 1, 1],
    [6, 2, 1],
    [3, 4, 2, 1],
    [2, 2, 1, 1, 2]
  ]);
  checkBookOrder(tactics, [
    "Little Tactics · Separate Boxes",
    "Petite Combinaison",
    "One Move Further · Baby Steps",
    "The Tactical Habit · Happy Accident",
    "Tactical Technique",
    "Quiz · 16–19"
  ], [
    [3, 1, 7],
    [3, 5],
    [7, 5, 2],
    [6, 4, 0],
    [7, 0],
    [2, 4, 0, 0]
  ]);
  checkBookOrder(more, [
    "More · Prolong!",
    "Good, Better, Best",
    "Move Loyalty · My Turn",
    "Quiz · 20–25"
  ], [
    [3, 3, 2, 6],
    [2, 4, 4, 4],
    [7, 0, 6, 2],
    [2, 4, 2, 5, 3, 2]
  ]);
});

test("quizzes 7–25 start with the book decisions, including the match game", () => {
  const quiz = [habits[6], habits[7], tactics[5], moreTest].flatMap(doc => compileTopics(doc, Chess));
  assert.deepEqual(quiz.map(t => Number(t.title.split(" ")[0])), Array.from({ length: 19 }, (_, i) => i + 7));
  assert.deepEqual(quiz.map(t => t.frames.find(f => f.ask || f.choices)).map(f => f.ask ?? f.choices[0].move.san),
    ["Bb8", "Ra3", "h3", "c4", "Bd3", "Nd6", "Bd3", "Be2", "Qe1",
      "Ng5", "Bh3", "Ne6", "Ng5", "Qc8", "Rf1", "Qf3", "e3", "h4", "f5"]);
  assert.match(quiz[7].position, /Reconstruction/);
  assert.match(quiz[8].position, /Leningrad/);
});

test("Sense keeps the book order, page references and each returning variation", () => {
  const headings = ["Sense", "Counterplay", "Prophylaxis = Time Saved", "Critical Positions",
    "Plus-moves", "Visualize the Rooks", "Quiz"];
  const counts = [[2, 1, 5], [6, 2, 2], [0, 4], [5, 6, 0, 7], [5, 1, 7], [1, 3], [4, 1, 2, 2, 3, 2]];
  checkBookOrder(sense, headings, counts);
});

test("Winnability covers pages 106–131 and quizzes 32–37 in order", () => {
  const headings = ["Winnability", "The Necessary ‘How’", "Golden Rule", "Positional, Not Material",
    "The Winning Hierarchy", "When the Plan Outweighs the Ranking", "Quiz · 32–34", "Quiz · 35–37"];
  const counts = [[1, 2, 2, 2], [4, 6, 1, 0], [6, 4, 4], [10, 2, 6],
    [2, 4], [3, 2], [0, 1, 2], [4, 2, 0]];
  checkBookOrder(winnability, headings, counts);
  checkCoverage(winnability, counts, 106, 131);
  const quiz = winnability.slice(-2).flatMap(doc => doc.visualTopics);
  assert.deepEqual(quiz.map(t => t.title.split(" · ")[0]), ["32", "33", "34", "35", "36", "37"]);
});

test("Easier covers pages 132–147, every return and the four quiz positions", () => {
  const headings = ["Easier", "Work Load", "Work Load · The Championship Clock", "Easiness Equation",
    "Easiness Equation · The Endgame", "Reducing Three Results to Two",
    "Reducing Three Results to Two · Defense", "Quiz · 38–41"];
  const counts = [[0, 6, 0, 0], [3, 1, 2], [3, 4, 4], [1, 6, 2], [1, 0, 3], [0, 6, 5], [5, 0], [4, 3, 6, 4]];
  checkBookOrder(easier, headings, counts);
  checkCoverage(easier, counts, 132, 147);
  const quiz = compileTopics(easier.at(-1), Chess);
  assert.deepEqual(quiz.map(t => [t.title.split(" · ")[0], t.frames.find(f => f.ask).ask]),
    [["38", "Ka8"], ["39", "Rxc6"], ["40", "O-O"], ["41", "Bxc2"]]);
});

function checkCoverage(docs, counts, start, end) {
  const pages = new Set();
  let previous = start;
  for (const [i, doc] of docs.entries()) {
    assert.deepEqual(validateSection(doc), []);
    const topics = compileTopics(doc, Chess);
    assert.equal(topics.length, counts[i].length);
    for (const topic of topics) {
      const [first, last = first] = topic.pages.split("–").map(Number);
      assert.ok(first >= previous && first <= last, topic.title);
      previous = first;
      for (let page = first; page <= last; page++) pages.add(page);
      assert.ok(topic.frames[0].paragraphs?.length);
      const question = topic.frames.find(f => f.ask || f.choices);
      assert.ok(question?.hintAudio && question.guide, topic.title);
      assert.equal(topic.orientation ?? "white", new Chess(question.fen).turn() === "w" ? "white" : "black");
    }
  }
  assert.deepEqual([...pages], Array.from({ length: end - start + 1 }, (_, i) => i + start));
}

test("Winnability historical moves match the corresponding game until analysis begins", () => {
  checkHistory(winnability, 6);
});

test("Easier historical moves match the corresponding game until analysis begins", () => {
  checkHistory(easier, 7);
});

function checkHistory(docs, chapter) {
  const syllabus = JSON.parse(readFileSync(new URL("../syllabus/book.json", import.meta.url), "utf8"));
  const seeds = readFileSync(new URL("../data/source/games.pgn", import.meta.url), "utf8").split(/(?=^\[Event )/m);
  for (const [i, doc] of docs.entries()) {
    const spec = syllabus.chapters[chapter - 1].sections[i].spec;
    const positions = new Map();
    for (const event of spec.seedGames) {
      const pgn = seeds.find(s => s.startsWith(`[Event "${event}"]`));
      const game = new Chess();
      assert.ok(game.load_pgn(pgn.trim()), event);
      const moves = game.history();
      game.reset();
      for (const [ply, move] of moves.entries()) {
        positions.set(game.fen(), { moves, ply });
        game.move(move);
      }
    }
    for (const topic of compileTopics(doc, Chess)) {
      if (topic.position === "Two bishops · illustrative study") {
        assert.equal(doc, easier[3]);
        assert.ok(new Chess(topic.frames.at(-1).fen).in_checkmate());
        continue;
      }
      if (topic.position.includes("reconstructed")) {
        assert.match(topic.position, /^Polovodin vs Tseitlin/);
        continue;
      }
      const position = positions.get(topic.fen);
      assert.ok(position, topic.title);
      const path = [...topic.frames, ...(topic.frames.at(-1).choices?.[0].frames ?? [])];
      let { moves, ply } = position;
      for (const frame of path) {
        if (frame.kind === "Analysis") break;
        if (frame.move && !frame.variation) assert.equal(frame.move.san, moves[ply++], topic.title);
      }
    }
  }
}

function checkBookOrder(docs, headings, counts) {
  for (const [i, doc] of docs.entries()) {
    const chapter = doc.chapter.match(/Chapter (\d+)/)[1];
    assert.equal(doc.section, `${chapter}.${i + 1} — ${headings[i]}`);
    for (const [j, topic] of compileTopics(doc, Chess).entries()) {
      assert.match(topic.pages, /^\d+(–\d+)?$/);
      const choices = topic.frames.at(-1).choices;
      const paths = choices ? choices.map(c => compareLines(topic, c)) : [topic.frames];
      for (const path of paths) {
        const starts = path.filter(f => f.variation && f.reset);
        assert.equal(starts.length, counts[i][j], topic.title);
        let anchor;
        for (const [index, frame] of path.entries()) {
          if (!frame.variation) {
            if (anchor) {
              assert.ok(frame.resume);
              assert.equal(frame.before, anchor);
              anchor = null;
            }
          } else {
            anchor ??= path[index - 1].fen;
            assert.equal(frame.before, frame.reset ? anchor : path[index - 1].fen);
            assert.ok(frame.move);
          }
        }
        assert.ok(!anchor);
      }
    }
  }
}

test("a bad move or recording inside a variation fails validation", () => {
  for (const change of [{ move: "Ke8" }, { audio: "0123456789ab" }]) {
    const doc = structuredClone(urgency);
    const nested = doc.visualTopics[0].frames.at(-1).choices[0].frames[0].lines[0];
    Object.assign(nested.frames[0], change);
    assert.ok(validateSection(doc).some(error => error.path === "visualTopics"));
  }
});
