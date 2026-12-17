// The browser and validator replay exactly the same positions and branches.
export function compileTopics(doc, Chess) {
  const game = new Chess(doc.baseFen);
  const starts = new Map();
  for (const section of doc.sections) {
    for (const step of section.steps) {
      if (step.fen) game.load(step.fen);
      starts.set(step.title, { fen: game.fen(), flash: step.flash });
      for (const san of step.moves ?? []) game.move(san);
      if (step.quiz) game.move(step.quiz.solution);
    }
  }

  function sequence(frames, fen) {
    if (!Array.isArray(frames) || !frames.length) throw Error("Missing frames");
    const line = new Chess(fen);
    return frames.map((frame, index) => {
      const before = line.fen();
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
        return { ...choice, frames: branch, move: branch[0].move };
      });
      if (choices && choices[0].move.san === choices[1].move.san) throw Error("Duplicate candidate");
      return { ...frame, move, before, fen: line.fen(), choices };
    });
  }

  return (doc.visualTopics ?? []).map((topic) => {
    const start = starts.get(topic.start);
    if (!start) throw Error(`Unknown starting position: ${topic.start}`);
    const frames = sequence(topic.frames, start.fen);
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
    return { ...topic, frames, ...start };
  });
}
