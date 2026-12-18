// The browser and validator replay exactly the same positions and branches.
export function compileTopics(doc, Chess) {
  const game = new Chess(doc.baseFen);
  const starts = new Map();
  const readings = new Map();
  for (const section of doc.sections) {
    for (const step of section.steps) {
      if (step.fen) game.load(step.fen);
      starts.set(step.title, { fen: game.fen(), flash: step.flash });
      if (step.slideAudio) {
        const paragraphs = step.text.split(/\n\n+/);
        if (readings.has(step.title) || paragraphs.length !== step.slideAudio.length ||
            paragraphs.some(text => !text.trim() || /<[^>]+>/.test(text))) {
          throw Error(`Invalid text slide: ${step.title}`);
        }
        readings.set(step.title, paragraphs.map((caption, i) => ({ caption, audio: step.slideAudio[i] })));
      }
      for (const san of step.moves ?? []) game.move(san);
      if (step.quiz) game.move(step.quiz.solution);
    }
  }

  function sequence(frames, fen, main = false) {
    if (!Array.isArray(frames) || !frames.length) throw Error("Missing frames");
    const line = new Chess(fen);
    const path = frames.map((frame, index) => {
      const before = line.fen();
      if (frame.reading) {
        const paragraphs = readings.get(frame.reading);
        if (!main || !paragraphs || !frame.heading || !frame.kind ||
            Object.keys(frame).some(key => !["reading", "heading", "kind"].includes(key))) {
          throw Error(`Invalid or repeated text slide: ${frame.reading}`);
        }
        readings.delete(frame.reading);
        return { ...frame, paragraphs, before, fen: before };
      }
      if (frame.illustration && (frame.illustration !== "shuffle" || frame.move || frame.ask || frame.target ||
          frame.choices || frame.memory || frame.focus || frame.arrows)) {
        throw Error("Shuffled illustrations must be separate from playable positions");
      }
      const move = frame.move ? line.move(frame.move) : null;
      if (frame.move && !move) throw Error(`Illegal move ${frame.move} at ${before}`);
      if (!frame.caption?.trim() || !/^[a-f0-9]{12}$/.test(frame.audio)) throw Error("Missing caption or voice");
      for (const square of [...(frame.focus ?? []), ...(frame.target ? [frame.target] : [])]) {
        if (!/^[a-h][1-8]$/.test(square)) throw Error(`Invalid square ${square}`);
      }
      for (const arrow of [...(frame.arrows ?? []), ...(frame.guide?.split(" ") ?? [])]) {
        if (!/^[a-h][1-8][a-h][1-8][!+]?$/.test(arrow) || arrow.slice(0, 2) === arrow.slice(2, 4)) {
          throw Error(`Invalid arrow ${arrow}`);
        }
      }
      if (frame.ask && (frames[index + 1]?.move !== frame.ask || !line.moves().includes(frame.ask))) {
        throw Error(`Missing or illegal solution ${frame.ask}`);
      }
      if (frame.choices && (index !== frames.length - 1 || frame.choices.length !== 2)) {
        throw Error("The comparison must end with two branches");
      }
      const choices = frame.choices?.map((choice) => {
        const branch = sequence(choice.frames, line.fen());
        if (!branch[0].move) throw Error("Comparison needs a candidate move");
        if (!choice.compare || choice.compare.move || choice.compare.choices) {
          throw Error("Introduce the comparison from the original position");
        }
        const [compare] = sequence([choice.compare], line.fen());
        return { ...choice, compare, frames: branch, move: branch[0].move };
      });
      if (choices && choices[0].move.san === choices[1].move.san) throw Error("Duplicate candidate");
      return { ...frame, move, before, fen: line.fen(), choices };
    });
    // Replay each detour from its own copy of the anchor. The next game
    // frame already has the correct before-position, even after a capture.
    const expanded = [];
    for (const [index, frame] of path.entries()) {
      expanded.push(frame);
      if (frame.lines === undefined) continue;
      if (!Array.isArray(frame.lines) || !frame.lines.length || frame.ask || frame.choices ||
          frame.target || frame === path.at(-1)) throw Error("Variation needs a return to the lesson");
      for (const { title, frames: moves } of frame.lines) {
        if (!title?.trim() || !Array.isArray(moves) || moves.some(f =>
          !f.move || f.lines || f.ask || f.target || f.memory || f.choices || f.reading)) {
          throw Error("Invalid variation");
        }
        const branch = sequence(moves, frame.fen);
        branch.forEach((step, i) => expanded.push({
          ...step, variation: title, kind: "Variation", reset: i === 0,
        }));
      }
      path[index + 1].resume = true;
    }
    return expanded;
  }

  const topics = (doc.visualTopics ?? []).map((topic) => {
    if (topic.orientation !== undefined && !["white", "black"].includes(topic.orientation)) {
      throw Error(`Invalid board orientation: ${topic.orientation}`);
    }
    const start = starts.get(topic.start);
    if (!start) throw Error(`Unknown starting position: ${topic.start}`);
    const frames = sequence(topic.frames, start.fen, true);
    if (frames.some((frame) => frame.memory) && !start.flash) throw Error("Missing memory questions");
    if (start.flash) {
      const position = new Chess(start.fen);
      for (const question of start.flash.questions) {
        const square = question.square ?? question.options[question.answer];
        const expected = question.piece ?? question.pieces?.[question.answer];
        const piece = position.get(square);
        const actual = piece ? piece.color + piece.type.toUpperCase() : null;
        if (!/^[a-h][1-8]$/.test(square) || actual !== expected) {
          throw Error(`Memory answer doesn't match the board at ${square}`);
        }
      }
    }
    // The order of the lines is unknown until the move, but their combined length is fixed.
    const choices = frames.at(-1).choices;
    const frameCount = frames.length + (choices ? 1 + choices[0].frames.length + choices[1].frames.length : 0);
    return { ...topic, frames, frameCount, ...start };
  });
  if (readings.size) throw Error(`Missing text slide: ${[...readings.keys()].join(", ")}`);
  return topics;
}

// Both replies belong to the lesson. The student's choice determines which plays first.
export function compareLines(topic, choice) {
  const other = topic.frames.at(-1).choices.find(candidate => candidate !== choice);
  return [...topic.frames, ...choice.frames, { ...other.compare, reset: true }, ...other.frames];
}
