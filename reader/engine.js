// The scroll and guided readers share the board, lesson positions, and quizzes.
// Loads the section named by ?s=<id> (see content/*.json for the format).
/* global Chess, PIECES */

// ---------- Board ----------

class Board {
  constructor(el) {
    this.el = el;
    this.pieceEls = {}; // square -> element
    this.build();
  }

  build() {
    this.el.innerHTML = `
      <div class="squares"></div>
      <div class="pieces"></div>
      <svg class="shapes" viewBox="0 0 8 8"></svg>
      <div class="cover"></div>`;
    this.squaresEl = this.el.querySelector(".squares");
    this.piecesEl = this.el.querySelector(".pieces");
    this.shapesEl = this.el.querySelector(".shapes");
    this.coverEl = this.el.querySelector(".cover");
    this.squares = {};
    const files = "abcdefgh";
    for (let r = 8; r >= 1; r--) {
      for (let f = 0; f < 8; f++) {
        const square = files[f] + r;
        const d = document.createElement("button");
        d.type = "button";
        d.dataset.square = square;
        d.tabIndex = square === "a8" ? 0 : -1;
        d.className = "square " + ((f + r) % 2 ? "dark" : "light");
        this.squares[square] = d;
      }
    }
    this.orient(false);
    this.el.addEventListener("click", (e) => {
      const square = e.target.dataset.square;
      if (square) this.onSquare(square);
    });
    this.squaresEl.addEventListener("focusin", (e) => {
      this.squaresEl.querySelector('[tabindex="0"]').tabIndex = -1;
      e.target.tabIndex = 0;
    });
    this.squaresEl.addEventListener("keydown", (e) => {
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key];
      if (!direction) return;
      e.preventDefault();
      e.stopPropagation();
      const [file, rank] = e.target.dataset.square;
      const sign = this.flipped ? -1 : 1;
      const nextFile = files[files.indexOf(file) + sign * direction[0]];
      this.squares[nextFile + (+rank + sign * direction[1])]?.focus({ preventScroll: true });
    });
  }

  // Set the viewer's side before loading a position. Keep algebraic square IDs stable.
  orient(flipped) {
    if (this.flipped === flipped) return;
    this.flipped = flipped;
    const squares = Object.values(this.squares);
    this.squaresEl.replaceChildren(...(flipped ? squares.reverse() : squares));
    for (const [square, button] of Object.entries(this.squares)) {
      const [x, y] = this.center(square);
      const label = (y === 7.5 ? square[0] : "") + (x === 0.5 ? square[1] : "");
      if (label) button.dataset.coord = label;
      else delete button.dataset.coord;
      button.toggleAttribute("data-rank-label", x === 0.5);
    }
  }

  center(square) {
    const x = "abcdefgh".indexOf(square[0]) + 0.5;
    const y = 8.5 - Number(square[1]);
    return this.flipped ? [8 - x, 8 - y] : [x, y];
  }

  setPosition(fen) {
    this.piecesEl.innerHTML = "";
    this.pieceEls = {};
    const rows = fen.split(" ")[0].split("/");
    rows.forEach((row, i) => {
      let file = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) { file += +ch; continue; }
        const color = ch === ch.toUpperCase() ? "w" : "b";
        this.addPiece(color + ch.toUpperCase(), "abcdefgh"[file] + (8 - i));
        file++;
      }
    });
    this.clearShapes();
    this.labelSquares();
  }

  addPiece(key, square) {
    const d = document.createElement("div");
    d.className = "piece";
    d.dataset.piece = key;
    d.style.backgroundImage = `url(${PIECES[key]})`;
    this.piecesEl.appendChild(d);
    this.pieceEls[square] = d;
    this.place(d, square);
    return d;
  }

  place(d, square) {
    d.dataset.square = square;
    const [x, y] = this.center(square);
    d.style.transform = `translate(${(x - .5) * 100}%, ${(y - .5) * 100}%)`;
  }

  animateMove(m) {
    return new Promise((resolve) => {
      const captured = m.captured ? this.squareOfCapture(m.to, m.color) : null;
      if (captured) {
        captured.classList.add("dying");
        setTimeout(() => captured.remove(), 170);
      }
      const piece = this.pieceEls[m.from];
      delete this.pieceEls[m.from];
      this.pieceEls[m.to] = piece;
      this.place(piece, m.to);
      if (m.promotion) {
        setTimeout(() => {
          piece.dataset.piece = m.color + m.promotion.toUpperCase();
          piece.style.backgroundImage = `url(${PIECES[piece.dataset.piece]})`;
        }, 150);
      }
      if (m.san.startsWith("O-O")) {
        const rank = m.color === "w" ? 1 : 8;
        const queenside = m.san === "O-O-O";
        const rookFrom = (queenside ? "a" : "h") + rank;
        const rookTo = (queenside ? "d" : "f") + rank;
        const rook = this.pieceEls[rookFrom];
        if (rook) {
          delete this.pieceEls[rookFrom];
          this.pieceEls[rookTo] = rook;
          this.place(rook, rookTo);
        }
      }
      setTimeout(resolve, 220);
    });
  }

  squareOfCapture(to, moverColor) {
    if (this.pieceEls[to]) return this.pieceEls[to];
    const side = moverColor === "w" ? to[0] + (+to[1] - 1) : to[0] + (+to[1] + 1);
    return this.pieceEls[side] || null;
  }

  setShapes(arrows = [], circles = [], highlights = []) {
    this.clearShapes();
    const ns = "http://www.w3.org/2000/svg";
    const center = (s) => this.center(s);
    for (const sq of highlights) {
      const [x, y] = center(sq);
      const r = document.createElementNS(ns, "rect");
      r.setAttribute("x", x - 0.5); r.setAttribute("y", y - 0.5);
      r.setAttribute("width", 1); r.setAttribute("height", 1);
      r.setAttribute("fill", "rgba(226,167,94,.55)");
      this.shapesEl.appendChild(r);
    }
    for (const sq of circles) {
      const [x, y] = center(sq);
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 0.44);
      c.setAttribute("fill", "none");
      c.setAttribute("stroke", "#e2a75e");
      c.setAttribute("stroke-width", 0.055);
      this.shapesEl.appendChild(c);
    }
    for (const [from, to] of arrows) {
      let [x1, y1] = center(from), [x2, y2] = center(to);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
      const pad = 0.26;
      x1 += (dx / len) * pad; y1 += (dy / len) * pad;
      x2 -= (dx / len) * pad; y2 -= (dy / len) * pad;
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", x1); line.setAttribute("y1", y1);
      line.setAttribute("x2", x2); line.setAttribute("y2", y2);
      line.setAttribute("stroke", "#e2a75e");
      line.setAttribute("stroke-width", 0.11);
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("opacity", "0.9");
      this.shapesEl.appendChild(line);
      const head = document.createElementNS(ns, "polygon");
      const ux = dx / len, uy = dy / len;
      const px = -uy, py = ux, w = 0.13, l = 0.3;
      head.setAttribute("points",
        `${x2},${y2} ${x2 - ux * l + px * w},${y2 - uy * l + py * w} ${x2 - ux * l - px * w},${y2 - uy * l - py * w}`);
      head.setAttribute("fill", "#e2a75e");
      head.setAttribute("opacity", "0.9");
      this.shapesEl.appendChild(head);
    }
  }

  clearShapes() {
    this.shapesEl.innerHTML = "";
  }

  showDots(squares) {
    this.hideDots();
    const ns = "http://www.w3.org/2000/svg";
    for (const sq of squares) {
      const [x, y] = this.center(sq);
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", x); c.setAttribute("cy", y);
      c.setAttribute("r", 0.13);
      c.setAttribute("fill", "rgba(20,20,20,.4)");
      c.dataset.dot = "1";
      this.shapesEl.appendChild(c);
    }
  }

  hideDots() {
    this.shapesEl.querySelectorAll("[data-dot]").forEach((d) => d.remove());
  }

  select(square) {
    this.selected = square;
    this.el.querySelectorAll(".selected").forEach((e) => e.classList.remove("selected"));
    this.squares[square].classList.add("selected");
  }

  deselect() {
    this.selected = null;
    this.el.querySelectorAll(".selected").forEach((e) => e.classList.remove("selected"));
    this.hideDots();
  }

  hidePieces(hidden) {
    this.el.classList.toggle("blindfold", hidden);
    this.labelSquares();
  }

  labelSquares() {
    const names = { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight", P: "pawn" };
    const hidden = this.el.classList.contains("blindfold");
    for (const [square, button] of Object.entries(this.squares)) {
      const piece = !hidden && this.pieceEls[square]?.dataset.piece;
      const label = piece ? `${piece[0] === "w" ? "White" : "Black"} ${names[piece[1]]} on ${square}` : square;
      button.setAttribute("aria-label", label);
    }
  }
}

// ---------- Reader ----------

const $ = (sel) => document.querySelector(sel);
const normalizeSan = (san) => san.replace(/[+#!?]/g, "");

const renderText = (raw) => raw.split("\n\n").map((paragraph) =>
  `<p>${paragraph
    .replace(/<m ([^>]+)>([\s\S]*?)<\/m>/g, '<button type="button" class="mref" data-san="$1">$2</button>')
    .replace(/\n/g, "<br>")}</p>`
).join("");

function timeline(game, moves) {
  const fens = [game.fen()];
  const plies = moves.map((san) => {
    const move = game.move(san);
    fens.push(game.fen());
    return move;
  });
  return { fens, plies };
}

class Reader {
  constructor(lesson, mode) {
    this.lesson = lesson;
    this.active = -1;
    this.token = 0;
    const carried = new Chess(lesson.baseFen);
    this.steps = lesson.sections.flatMap((section) => section.steps.map((step, i) => {
      if (step.fen) carried.load(step.fen);
      step.heading = i === 0 ? section.title : "";
      step.timeline = timeline(carried, step.moves ?? []);
      step.quizFen = carried.fen();
      if (step.quiz) {
        step.solution = carried.move(step.quiz.solution);
        step.solvedFen = carried.fen();
        step.variations = (step.quiz.variations ?? []).map((line) => ({
          ...line,
          timeline: timeline(new Chess(step.quizFen), line.moves),
        }));
      }
      return step;
    }));
    this.buildArticles();
    this.board = new Board($("#board"));
    this.board.onSquare = (sq) => this.onSquare(sq);
    $("#chapter-head").textContent = lesson.guided ? lesson.section : `${lesson.chapter} · ${lesson.section}`;
    document.title = lesson.section;
    this.setMode(lesson.guided && mode === "guided" ? "guided" : "scroll");
    this.wireNavigation();
  }

  buildArticles() {
    this.articles = this.steps.map((step, i) => {
      const article = document.createElement("article");
      article.className = "step";
      article.dataset.step = i;
      const head = step.heading ? `<div class="section-head"><span>${step.heading}</span></div>` : "";
      article.innerHTML = `${head}
        <h2 tabindex="-1">${step.title}</h2>
        <div class="step-text">${renderText(step.text)}</div>
        <div class="quiz-zone"></div>`;
      $("#steps").appendChild(article);
      step.zone = article.querySelector(".quiz-zone");
      return article;
    });
    $("#steps").addEventListener("click", (event) => {
      const ref = event.target.closest(".mref");
      if (!ref) return;
      const i = Number(ref.closest(".step").dataset.step);
      if (i !== this.active) this.goTo(i);
      this.showRef(ref, this.steps[i]);
    });
  }

  wireNavigation() {
    $("#back").addEventListener("click", () => this.goTo(this.active - 1, true));
    $("#next").addEventListener("click", () => this.goTo(this.active + 1, true));
    for (const button of document.querySelectorAll("[data-mode]")) {
      button.addEventListener("click", () => {
        this.setMode(button.dataset.mode);
        const url = new URL(location.href);
        url.searchParams.set("mode", this.mode);
        history.replaceState(null, "", url);
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const offset = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
      if (!offset) return;
      event.preventDefault();
      this.goTo(this.active + offset, this.mode === "guided");
    });

    const sync = () => {
      if (this.mode !== "scroll" || this.scrollFrame) return;
      this.scrollFrame = requestAnimationFrame(() => {
        this.scrollFrame = null;
        if (this.mode !== "scroll") return;
        const line = this.readingLine();
        let i = this.articles.findLastIndex((article) => article.getBoundingClientRect().top <= line);
        if (i < 0) i = 0;
        if (i !== this.active) this.setActive(i);
      });
    };
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  readingLine() {
    if (this.lesson.guided && matchMedia("(max-width: 880px)").matches) {
      return $(".board-col").getBoundingClientRect().bottom + Math.min(104, innerHeight / 7);
    }
    return Math.min(220, innerHeight / 3);
  }

  setMode(mode) {
    if (mode === this.mode) return;
    const starting = this.active < 0;
    this.mode = mode;
    document.body.classList.toggle("pilot", !!this.lesson.guided);
    document.body.classList.toggle("guided", mode === "guided");
    $("#mode").hidden = !this.lesson.guided;
    $("#step-nav").hidden = mode !== "guided";
    for (const button of document.querySelectorAll("[data-mode]")) {
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    }
    if (starting) this.setActive(0);
    else {
      this.markStep();
      this.placeStep();
    }
  }

  goTo(i, focus = false) {
    if (i < 0 || i >= this.steps.length) return;
    if (i !== this.active) this.setActive(i);
    this.placeStep();
    if (focus) this.articles[i].querySelector("h2").focus({ preventScroll: true });
  }

  placeStep() {
    if (this.mode === "guided" || this.active === 0) {
      window.scrollTo(0, 0);
      return;
    }
    const articleTop = this.articles[this.active].getBoundingClientRect().top + scrollY;
    const mobile = this.lesson.guided && matchMedia("(max-width: 880px)").matches;
    const readingLine = mobile ? $(".board-col").offsetHeight + 24 : this.readingLine();
    window.scrollTo(0, articleTop - readingLine + 4);
  }

  setActive(i) {
    this.token++;
    this.busy = false;
    this.cancelFlash();
    this.active = i;
    this.markStep();
    this.board.deselect();
    this.quiz = null;
    this.freeGame = null;

    const step = this.steps[i];
    this.line = step.review?.timeline ?? step.timeline;
    const reviewing = !!step.review;
    const showEnd = reviewing || step.quiz || this.lesson.guided;
    this.ply = showEnd ? this.line.plies.length : 0;
    let fen = this.line.fens[this.ply];
    if (step.solved && !reviewing) fen = step.solvedFen;
    this.showPosition(fen, !reviewing);
    this.renderStrip();
    this.setStatus("");
    if (step.flash && !step.flashComplete) this.runFlash(step);
    if (step.quiz && !reviewing && !step.solved) this.armQuiz(step);
    if (reviewing || step.solved) this.renderQuiz(step);
  }

  markStep() {
    for (const [i, article] of this.articles.entries()) {
      article.hidden = this.mode === "guided" && i !== this.active;
      if (i === this.active) article.setAttribute("aria-current", "step");
      else article.removeAttribute("aria-current");
    }
    $("#bar").style.width = `${100 * (this.active + 1) / this.steps.length}%`;
    $("#pos").textContent = `${this.active + 1} / ${this.steps.length}`;
    $("#back").disabled = this.active === 0;
    $("#next").disabled = this.active === this.steps.length - 1;
  }

  showPosition(fen, withShapes = true) {
    this.displayFen = fen;
    this.board.setPosition(fen);
    if (withShapes) {
      const { arrows, circles, highlight } = this.steps[this.active];
      this.board.setShapes(arrows ?? [], circles ?? [], highlight ?? []);
    }
  }

  renderStrip() {
    const strip = $("#movestrip");
    strip.hidden = this.line.plies.length === 0;
    strip.replaceChildren();
    if (strip.hidden) return;

    strip.append(this.button("Replay", () => this.replay(), "link"));
    strip.append(this.button("Start", () => this.jumpPly(0), "ply"));
    this.line.plies.forEach((move, i) => {
      const number = this.line.fens[i].split(" ")[5];
      const prefix = move.color === "w" ? `${number}.` : i === 0 ? `${number}…` : "";
      strip.append(this.button(`${prefix}${move.san}`, () => this.jumpPly(i + 1), "ply"));
    });
    this.markPly();
  }

  markPly() {
    const strip = $("#movestrip");
    strip.querySelectorAll(".ply").forEach((button, i) => {
      if (i === this.ply && !this.freeGame) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    const current = strip.querySelector("[aria-current]");
    if (this.lesson.guided && current && strip.scrollWidth > strip.clientWidth) {
      const bounds = current.getBoundingClientRect();
      const right = strip.getBoundingClientRect().right;
      const left = strip.querySelector(".link").getBoundingClientRect().right;
      if (bounds.right > right) strip.scrollLeft += bounds.right - right + 4;
      if (bounds.left < left) strip.scrollLeft -= left - bounds.left + 4;
    }
  }

  jumpPly(i) {
    if (this.flash || this.quiz) return;
    this.token++;
    this.busy = false;
    this.freeGame = null;
    this.ply = i;
    this.board.deselect();
    this.showPosition(this.line.fens[i], !this.steps[this.active].review);
    this.setStatus("");
    this.markPly();
  }

  async replay() {
    if (this.busy || this.flash || this.quiz) return;
    this.jumpPly(0);
    const token = this.token;
    this.busy = true;
    for (const [i, move] of this.line.plies.entries()) {
      await this.board.animateMove(move);
      if (token !== this.token) return;
      this.displayFen = this.line.fens[i + 1];
      this.ply = i + 1;
      this.markPly();
      this.board.labelSquares();
    }
    this.busy = false;
  }

  showRef(ref, step) {
    if (this.flash || this.quiz) return;
    const san = normalizeSan(ref.dataset.san);
    const feedback = ref.closest(".quiz-zone");
    const line = feedback && step.review ? step.review.timeline : step.timeline;
    const own = line.plies.findIndex((move) => normalizeSan(move.san) === san);
    if (own >= 0 && line === this.line) {
      this.jumpPly(own + 1);
      return;
    }
    const end = feedback && step.solved && !step.review ? step.solvedFen : line.fens.at(-1);
    const game = new Chess(own >= 0 ? line.fens[own + 1] : end);
    if (own < 0 && !game.move(ref.dataset.san)) return;
    this.token++;
    this.busy = false;
    this.board.deselect();
    this.showPosition(game.fen(), false);
    this.freeGame = game;
    this.showReset();
  }

  onSquare(square) {
    if (this.flash || this.busy) return;
    const step = this.steps[this.active];
    const game = this.quiz ?? this.freeGame ?? new Chess(this.displayFen);
    const selected = this.board.selected;
    if (selected === square) {
      this.board.deselect();
      return;
    }
    const attempted = selected && game.moves({ square: selected, verbose: true }).find(
      (move) => move.to === square && (!move.promotion || move.promotion === "q")
    );
    if (!attempted) {
      this.board.deselect();
      if (game.get(square)?.color === game.turn()) {
        this.board.select(square);
        this.board.showDots(game.moves({ square, verbose: true }).map((move) => move.to));
      }
      return;
    }
    this.board.deselect();
    if (this.quiz) {
      this.attemptQuiz(step, attempted);
      return;
    }
    game.move(attempted.san);
    this.freeGame = game;
    this.showPosition(game.fen(), false);
    this.showReset();
  }

  button(text, action, className = "control") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.addEventListener("click", action);
    return button;
  }

  setStatus(text) {
    $("#status").textContent = text;
  }

  showReset() {
    this.markPly();
    $("#status").replaceChildren(this.button("Return to lesson", () => this.setActive(this.active), "link"));
  }

  armQuiz(step) {
    this.quiz = new Chess(step.quizFen);
    this.setStatus(`${this.quiz.turn() === "w" ? "White" : "Black"} to move`);
    this.renderQuiz(step);
  }

  attemptQuiz(step, attempted) {
    if (this.busy) return;
    const san = normalizeSan(attempted.san);
    if (step.variations.length) {
      const line = step.variations.find(({ moves }) => normalizeSan(moves[0]) === san);
      if (line) this.review(step, line);
      else this.renderQuiz(step, "Try a move that addresses the question.");
      return;
    }
    if (san === normalizeSan(step.solution.san)) this.solve(step, true);
    else this.renderQuiz(step, "Try again.");
  }

  review(step, line) {
    if (this.busy || step !== this.steps[this.active]) return;
    this.quiz = null;
    step.solved = true;
    step.review = line;
    this.line = line.timeline;
    this.setStatus("");
    this.ply = 0;
    this.renderStrip();
    this.renderQuiz(step);
    this.replay();
  }

  solve(step, solved) {
    this.quiz = null;
    step.solved = true;
    step.verdict = solved ? "Solved" : "Solution";
    this.showPosition(step.solvedFen);
    this.setStatus("");
    this.renderQuiz(step);
  }

  renderQuiz(step, note) {
    const zone = step.zone;
    const focused = zone.contains(document.activeElement) ? document.activeElement : null;
    zone.replaceChildren();
    const controls = document.createElement("div");
    controls.className = "quiz-controls ui";

    if (step.review || step.solved) {
      const feedback = document.createElement("div");
      feedback.className = "praise";
      feedback.setAttribute("role", "status");
      if (!step.review) feedback.innerHTML = `<span class="verdict">${step.verdict}</span>`;
      feedback.insertAdjacentHTML("beforeend", renderText(step.review?.feedback ?? step.quiz.praise));
      zone.append(feedback);

      if (step.review) {
        for (const line of step.variations) {
          const button = this.button(`Compare ${line.moves[0]}`, () => this.review(step, line));
          button.setAttribute("aria-pressed", String(line === step.review));
          controls.append(button);
        }
        controls.append(this.button("Try again", () => {
          if (this.busy) return;
          step.review = null;
          step.solved = false;
          this.setActive(this.active);
        }, "link"));
      }
    } else {
      const hint = document.createElement("p");
      hint.className = "quiz-hint";
      hint.textContent = step.quiz.hint;
      hint.hidden = !note;
      if (note) {
        const message = document.createElement("p");
        message.className = "note";
        message.setAttribute("role", "status");
        message.textContent = note;
        zone.append(message);
      }
      zone.append(hint);
      const hintButton = this.button(hint.hidden ? "Hint" : "Hide hint", () => {
        hint.hidden = !hint.hidden;
        hintButton.textContent = hint.hidden ? "Hint" : "Hide hint";
        hintButton.setAttribute("aria-expanded", String(!hint.hidden));
      });
      hintButton.setAttribute("aria-expanded", String(!hint.hidden));
      controls.append(hintButton, this.button("Show solution", () => {
        if (this.busy || step !== this.steps[this.active]) return;
        const solution = step.variations.find(({ moves }) => normalizeSan(moves[0]) === normalizeSan(step.solution.san));
        if (solution) this.review(step, solution);
        else this.solve(step, false);
      }, "link"));
    }
    if (controls.childElementCount) zone.append(controls);
    if (focused) {
      const buttons = [...controls.querySelectorAll("button")];
      const next = buttons.find((button) => button.textContent === focused.textContent) ?? buttons[0];
      next?.focus({ preventScroll: true });
    }
  }

  runFlash(step) {
    const flash = { step, left: step.flash.seconds };
    this.flash = flash;
    const countdown = () => {
      this.board.coverEl.innerHTML = `<div class="count">${flash.left}</div>`;
    };
    countdown();
    this.board.coverEl.classList.add("on");
    flash.timer = setInterval(() => {
      flash.left--;
      if (flash.left > 0) {
        countdown();
        return;
      }
      clearInterval(flash.timer);
      this.board.hidePieces(true);
      this.board.coverEl.classList.remove("on");
      this.askFlash(step, 0, 0);
    }, 1000);
  }

  askFlash(step, i, score) {
    const questions = step.flash.questions;
    if (i === questions.length) {
      step.flashComplete = true;
      this.flash = null;
      this.board.hidePieces(false);
      step.zone.innerHTML = `<p class="praise">${score} / ${questions.length} correct</p>`;
      return;
    }
    const question = questions[i];
    step.zone.innerHTML = `<p class="flash-q">${question.q}</p>`;
    const buttons = question.options.map((option, j) => this.button(option, () => {
      const got = j === question.answer;
      buttons[j].classList.add(got ? "good" : "bad");
      buttons[question.answer].classList.add("good");
      buttons.forEach((button) => { button.disabled = true; });
      this.flash.advance = setTimeout(() => this.askFlash(step, i + 1, score + Number(got)), 650);
    }, "flash-opt"));
    step.zone.append(...buttons);
  }

  cancelFlash() {
    if (!this.flash) return;
    clearInterval(this.flash.timer);
    clearTimeout(this.flash.advance);
    this.flash.step.zone.replaceChildren();
    this.flash = null;
    this.board.coverEl.classList.remove("on");
    this.board.hidePieces(false);
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(location.search);
  const id = params.get("s") ?? "1.1";
  let lesson;
  try {
    if (!/^\d+\.\d+$/.test(id)) throw new Error("invalid section ID");
    const res = await fetch(`../content/${id}.json`);
    if (!res.ok) throw new Error(res.status);
    lesson = await res.json();
  } catch {
    $("#steps").innerHTML = '<p>Section unavailable. <a href="index.html">Back to the contents</a>.</p>';
    return;
  }
  if (lesson.visualTopics?.length) {
    const { startVisual } = await import("./visual.js");
    startVisual(lesson, id, Board);
    return;
  }
  new Reader(lesson, params.get("mode"));
  buildFooter(id);
});

async function buildFooter(id) {
  let index;
  try {
    index = await (await fetch("../content/index.json")).json();
  } catch {
    return;
  }
  const i = index.sections.findIndex((s) => s.id === id);
  const prev = index.sections[i - 1];
  const next = index.sections[i + 1];
  const html = [];
  html.push(`<span>${prev ? `<a href="?s=${prev.id}">← ${prev.section}</a>` : ""}</span>`);
  html.push(`<a href="index.html">contents</a>`);
  html.push(`<span>${next ? `<a href="?s=${next.id}">${next.section} →</a>` : ""}</span>`);
  html.push(`<span class="hint"><span class="kbd">←</span> <span class="kbd">→</span> move between steps</span>`);
  $("#foot").innerHTML = html.join("");
}
