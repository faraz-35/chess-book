import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { validateSection } from "./validate.mjs";

const pilot = JSON.parse(readFileSync(new URL("../content/1.2.json", import.meta.url), "utf8"));

test("memory answers must match the hidden position", () => {
  const doc = JSON.parse(readFileSync(new URL("../content/1.1.json", import.meta.url), "utf8"));
  const step = doc.sections.flatMap(s => s.steps).find(step => step.flash);
  step.flash.questions[0].answer = 0;
  assert.ok(validateSection(doc).some(error => error.message.includes("Memory answer")));
});

test("the pilot replays each variation from its quiz position and carries only the solution", () => {
  assert.deepEqual(validateSection(pilot), []);
});

const invalidChess = [
  ["illegal visual branch", (doc) => {
    doc.visualTopics[0].frames[0].choices[0].frames[1].move = "Qh8#";
  }, "visualTopics"],
  ["invalid board arrow", (doc) => {
    doc.visualTopics[0].frames[0].arrows = ["a1i9"];
  }, "visualTopics"],
  ["outdated voice clip", (doc) => {
    doc.visualTopics[0].frames[0].caption = "Changed narration";
  }, "visualTopics"],
  ["outdated hint recording", (doc) => {
    doc.visualTopics[0].frames[0].hint = "Changed hint";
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
