// Ground truth for everything the pipeline produces or seeds.
//   node pipeline/validate.mjs content/1.2.json      validate one section
//   node pipeline/validate.mjs --all                 validate sections and seed games
//   node pipeline/validate.mjs data/source/games.pgn replay seed games
//   node pipeline/validate.mjs --all --json          errors as JSON (for the repair loop)
//
// Exit 0 = clean. Exit 1 = at least one failure.

import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { compileTopics } from "../reader/story.js";
import { createHash } from "node:crypto";

const require = createRequire(import.meta.url);
const { Chess } = require("chess.js");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT_DIR = path.join(ROOT, "content");

const SQUARE = /^[a-h][1-8]$/;

class Errors {
  constructor() { this.list = []; }
  add(path, message) { this.list.push({ path, message }); }
  get ok() { return this.list.length === 0; }
}

const err = (errors, path, message) => errors.add(path, message);

const isSquare = (sq) => typeof sq === "string" && SQUARE.test(sq);

function checkFen(fen, path, errors) {
  if (typeof fen !== "string" || !fen.trim()) {
    err(errors, path, "missing fen");
    return false;
  }
  const result = new Chess().validate_fen(fen);
  if (!result.valid) {
    err(errors, path, `invalid fen "${fen}": ${result.error}`);
    return false;
  }
  const pieces = fen.split(" ")[0];
  if (pieces.split("K").length !== 2 || pieces.split("k").length !== 2) {
    err(errors, path, "position must contain one king per side");
    return false;
  }
  return true;
}

function playSan(game, san, path, errors) {
  const move = typeof san === "string" && game.move(san);
  if (move) return move;
  const legal = game.moves().slice(0, 10).join(", ");
  err(errors, path, `"${san}" is illegal here. Legal moves include: ${legal}`);
  return null;
}

// A step's board position = its own fen (jump) or the carried position after
// its scripted moves. Returns the game as it stands AFTER the step's moves.
function replayStep(step, i, carried, errors) {
  const p = `steps[${i}]`;
  if (!step || typeof step !== "object") {
    err(errors, p, "step is not an object");
    return null;
  }
  if (typeof step.title !== "string" || !step.title.trim()) err(errors, `${p}.title`, "missing or empty");
  if (typeof step.text !== "string" || !step.text.trim()) err(errors, `${p}.text`, "missing or empty");

  let game;
  const hasFen = step.fen !== undefined;
  if (hasFen) {
    if (!checkFen(step.fen, `${p}.fen`, errors)) return null;
    game = new Chess(step.fen);
  } else if (carried) {
    game = carried;
  } else {
    err(errors, `${p}.fen`, "no fen and no carried position (check the previous step)");
    return null;
  }

  const moves = step.moves ?? [];
  if (!Array.isArray(moves)) {
    err(errors, `${p}.moves`, "must be an array");
    return game;
  }
  for (const [j, san] of moves.entries()) {
    if (!playSan(game, san, `${p}.moves[${j}]`, errors)) return game;
  }

  checkShapes(step, p, errors);
  scanRefs(step.text, `${p}.text`, game.fen(), moves, errors);
  checkQuiz(step, p, game, errors);
  checkFlash(step, p, errors);
  return game;
}

function checkShapes(step, p, errors) {
  const arrows = step.arrows ?? [];
  if (!Array.isArray(arrows)) return err(errors, `${p}.arrows`, "must be an array");
  arrows.forEach((pair, j) => {
    if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(isSquare) || pair[0] === pair[1]) {
      err(errors, `${p}.arrows[${j}]`, "expected two distinct squares");
    }
  });
  for (const key of ["circles", "highlight"]) {
    const list = step[key] ?? [];
    if (!Array.isArray(list)) return err(errors, `${p}.${key}`, "must be an array");
    list.forEach((sq, j) => {
      if (!isSquare(sq)) err(errors, `${p}.${key}[${j}]`, `"${sq}" is not a square`);
    });
  }
}

function checkQuiz(step, p, game, errors) {
  if (!step.quiz) return;
  const q = step.quiz;
  const qp = `${p}.quiz`;
  if (typeof q.solution !== "string" || !q.solution.trim()) return err(errors, `${qp}.solution`, "missing or empty");
  if (typeof q.hint !== "string" || !q.hint.trim()) err(errors, `${qp}.hint`, "missing or empty — every puzzle teaches through its hint");
  if (typeof q.praise !== "string" || !q.praise.trim()) err(errors, `${qp}.praise`, "missing or empty — every puzzle explains itself after solving");
  const startFen = game.fen();
  const solution = playSan(game, q.solution, `${qp}.solution`, errors);
  if (solution) scanRefs(q.praise, `${qp}.praise`, game.fen(), step.moves ?? [], errors);
  if (q.variations === undefined) return;
  if (!Array.isArray(q.variations) || q.variations.length < 2) {
    err(errors, `${qp}.variations`, "expected at least two candidate lines");
    return;
  }
  const candidates = new Set();
  q.variations.forEach((line, i) => {
    const lp = `${qp}.variations[${i}]`;
    if (!Array.isArray(line?.moves) || line.moves.length === 0) {
      err(errors, `${lp}.moves`, "expected a candidate move and its continuation");
      return;
    }
    if (typeof line.feedback !== "string" || !line.feedback.trim()) {
      err(errors, `${lp}.feedback`, "missing explanation");
    }
    const branch = new Chess(startFen);
    for (const [j, san] of line.moves.entries()) {
      const move = playSan(branch, san, `${lp}.moves[${j}]`, errors);
      if (!move) return;
      if (j === 0) {
        if (candidates.has(move.san)) err(errors, `${lp}.moves[0]`, "duplicate candidate");
        candidates.add(move.san);
      }
    }
    scanRefs(line.feedback, `${lp}.feedback`, branch.fen(), line.moves, errors);
  });
  if (solution && !candidates.has(solution.san)) {
    err(errors, `${qp}.variations`, "the solution must have a candidate line");
  }
}

// <m SAN>words</m> move references in prose must be resolvable where the
// reader sees them: either legal right there (played live), or one of the
// step's own moves (the board scrubs back and shows it). Text is read at
// the step's display position (after its moves); praise after the quiz
// solution has been played.
function scanRefs(text, path, baseFen, moves, errors) {
  if (typeof text !== "string") return;
  const norm = (san) => san.replace(/[+#!?]/g, "");
  for (const match of text.matchAll(/<m ([^>]+)>([\s\S]*?)<\/m>/g)) {
    const san = match[1];
    const game = new Chess(baseFen);
    if (moves.some((move) => norm(move) === norm(san)) || game.move(san)) continue;
    const legal = game.moves().slice(0, 10).join(", ");
    err(errors, path, `move reference <m ${san}> is not legal there and is not one of this step's moves. Legal moves include: ${legal}`);
  }
}

function checkFlash(step, p, errors) {
  if (!step.flash) return;
  const f = step.flash;
  const fp = `${p}.flash`;
  if (!Number.isInteger(f.seconds) || f.seconds < 3 || f.seconds > 60) err(errors, `${fp}.seconds`, `must be an integer 3–60, got ${JSON.stringify(f.seconds)}`);
  if (!Array.isArray(f.questions) || f.questions.length < 2) return err(errors, `${fp}.questions`, "need at least 2 questions");
  f.questions.forEach((q, j) => {
    const qp = `${fp}.questions[${j}]`;
    if (typeof q?.q !== "string" || !q.q.trim()) err(errors, `${qp}.q`, "missing or empty");
    if (!Array.isArray(q?.options) || q.options.length < 3) { err(errors, `${qp}.options`, "need at least 3 options"); return; }
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) {
      err(errors, `${qp}.answer`, `${JSON.stringify(q.answer)} is out of range for ${q.options.length} options`);
    }
  });
}

export function validateSection(doc) {
  const errors = new Errors();
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    errors.add("document", "not a JSON object");
    return errors.list;
  }
  for (const key of ["book", "author", "chapter", "section", "baseFen"]) {
    if (typeof doc[key] !== "string" || !doc[key].trim()) err(errors, key, "missing or empty");
  }
  if (!doc.baseFen || !checkFen(doc.baseFen, "baseFen", errors)) return errors.list;

  if (!Array.isArray(doc.sections)) {
    err(errors, "sections", "expected an array of subsections");
    return errors.list;
  }
  if (doc.sections.length < 2) {
    err(errors, "sections", "need at least 2 subsections (an opening and a closing)");
  }

  // The board flows across subsections: a step continues the previous step's
  // position after its moves, unless it carries its own fen (a jump).
  let carried = new Chess(doc.baseFen);
  let quizzes = 0;
  let stepsTotal = 0;
  (doc.sections ?? []).forEach((sec, si) => {
    const sp = `sections[${si}]`;
    if (typeof sec?.title !== "string" || !sec.title.trim()) err(errors, `${sp}.title`, "missing or empty");
    if (!Array.isArray(sec?.steps) || sec.steps.length === 0) {
      err(errors, `${sp}.steps`, "missing or empty");
      return;
    }
    sec.steps.forEach((step, ti) => {
      const game = replayStep(step, `${sp}.steps[${ti}]`, carried, errors);
      if (game) carried = game;
      if (step?.quiz) quizzes++;
      stepsTotal++;
    });
  });

  if (stepsTotal < 5 || stepsTotal > 24) err(errors, "steps", `${stepsTotal} steps — a section is 5–24 steps`);
  if (quizzes < 2) err(errors, "quiz", `only ${quizzes} quiz steps — a section needs at least 2 board puzzles`);
  if (quizzes > 6) err(errors, "quiz", `${quizzes} quiz steps is too many — cap at 6`);

  if (doc.visualTopics && errors.ok) {
    try {
      const clip = (caption, audio) => {
        const key = createHash("sha256").update(caption).digest("hex").slice(0, 12);
        if (audio !== key || !fs.existsSync(path.join(ROOT, "reader/voice", key + ".mp3"))) {
          err(errors, "visualTopics", `Missing or stale narration for "${caption}"`);
        }
      };
      const checkVoice = (frame) => {
        if (frame.reading) {
          frame.paragraphs.forEach(({ caption, audio }) => clip(caption, audio));
          return;
        }
        clip(frame.caption, frame.audio);
        if (frame.hint) clip(frame.hint, frame.hintAudio);
        frame.choices?.forEach((choice) => {
          checkVoice(choice.compare);
          choice.frames.forEach(checkVoice);
        });
      };
      compileTopics(doc, Chess).forEach((topic) => {
        topic.frames.forEach(checkVoice);
        topic.flash?.questions.forEach((question) => clip(question.q, question.audio));
      });
    } catch (error) {
      err(errors, "visualTopics", error.message);
    }
  }

  return errors.list;
}

// ---------- PGN seeds ----------

function replayPgn(text, file, errors) {
  const games = text.split(/(?=^\[Event\s)/m).filter((block) => block.startsWith("[Event "));
  if (games.length === 0) err(errors, file, "no PGN games with an Event tag");
  for (const [gi, block] of games.entries()) {
    const p = `${file}#games[${gi}]`;
    const fenLine = block.match(/\[FEN "([^"]+)"\]/);
    const header = (block.match(/\[Event "([^"]+)"\]/) || [])[1] || `game ${gi}`;
    if (fenLine && !checkFen(fenLine[1], p, errors)) continue;
    const game = new Chess(fenLine?.[1]);
    const movetext = block
      .replace(/\{[^}]*\}/g, " ")   // comments
      .replace(/^\s*;.*$/gm, " ")
      .replace(/\[[^\]]*\]/g, " ")  // headers
      .replace(/\d+\.{1,3}/g, " ")  // move numbers, incl. "5..."
      .replace(/(1-0|0-1|1\/2-1\/2|\*)/g, " ");
    const sans = movetext.split(/\s+/).filter(Boolean);
    if (sans.length === 0) err(errors, p, `no moves in "${header}"`);
    for (const [mi, san] of sans.entries()) {
      if (!game.move(san)) {
        const prefix = sans.slice(Math.max(0, mi - 3), mi).join(" ");
        err(errors, p, `"${san}" illegal after "${prefix}" in "${header}"`);
        break;
      }
    }
  }
}

// ---------- CLI ----------

export function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const targets = args.filter((a) => a !== "--all" && a !== "--json");

  const files = targets.map((target) => path.resolve(ROOT, target));
  if (args.includes("--all")) {
    const sections = fs.readdirSync(CONTENT_DIR)
      .filter((file) => file.endsWith(".json") && file !== "index.json").sort();
    files.push(...sections.map((file) => path.join(CONTENT_DIR, file)), path.join(ROOT, "data/source/games.pgn"));
  }

  if (files.length === 0) {
    console.error("nothing to validate — pass a file, a .pgn, or --all");
    process.exit(1);
  }

  let failed = false;
  const allErrors = [];
  for (const file of files) {
    const rel = path.relative(ROOT, file);
    if (!fs.existsSync(file)) {
      failed = true;
      allErrors.push({ file: rel, path: "-", message: "file not found" });
      console.log(` FAIL  ${rel} — file not found`);
      continue;
    }
    if (file.endsWith(".pgn")) {
      const errors = new Errors();
      replayPgn(fs.readFileSync(file, "utf-8"), rel, errors);
      report(rel, errors.list, asJson);
      if (errors.list.length) failed = true;
      allErrors.push(...errors.list.map((e) => ({ file: rel, ...e })));
      continue;
    }
    let doc;
    try {
      doc = JSON.parse(fs.readFileSync(file, "utf-8"));
    } catch (e) {
      failed = true;
      allErrors.push({ file: rel, path: "JSON", message: e.message });
      console.log(` FAIL  ${rel} — JSON does not parse: ${e.message}`);
      continue;
    }
    const errors = validateSection(doc);
    report(rel, errors, asJson);
    if (errors.length) failed = true;
    allErrors.push(...errors.map((e) => ({ file: rel, ...e })));
  }

  if (asJson) console.log(JSON.stringify(allErrors, null, 2));
  process.exit(failed ? 1 : 0);
}

function report(file, errors, asJson) {
  if (asJson) return;
  const steps = errors.length;
  if (steps === 0) {
    console.log(`  ok   ${file}`);
    return;
  }
  for (const e of errors) console.log(` FAIL  ${file} · ${e.path}: ${e.message}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
