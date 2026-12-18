/* global Chess, PIECES */
import { compileTopics, compareLines } from "./story.js";

const $ = (selector) => document.querySelector(selector);
const icons = {
  book: "M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20",
  listen: "M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19",
  muted: "M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15",
  previous: "M6 5V19M19 5L9 12L19 19Z",
  next: "M18 5V19M5 5L15 12L5 19Z",
  play: "M7 4L20 12L7 20Z",
  pause: "M6 5H9V19H6ZM15 5H18V19H15Z",
  replay: "M3 11A9 9 0 1 1 5 18M3 4V11H10",
  arrow: "M4 12H20M13 5L20 12L13 19",
  hint: "M9 17C9 14 5 14 5 9A7 7 0 0 1 19 9C19 14 15 14 15 17ZM10 21H14",
  check: "M4 12L10 18L20 6",
  down: "M6 9L12 15L18 9",
};
function icon(name) {
  const filled = ["previous", "next", "play", "pause"].includes(name);
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`;
}

function button(label, action, style = "quiet") {
  const el = document.createElement("button");
  el.type = "button";
  el.className = style;
  el.innerHTML = label;
  el.onclick = action;
  return el;
}

function miniBoard(fen, orientation) {
  const board = document.createElement("span");
  board.className = "thumbnail";
  board.setAttribute("aria-hidden", "true");
  const pieces = new Chess(fen).board().flat();
  if (orientation === "black") pieces.reverse();
  for (const piece of pieces) {
    const square = document.createElement("i");
    if (piece) square.style.backgroundImage = `url(${PIECES[piece.color + piece.type.toUpperCase()]})`;
    board.append(square);
  }
  return board;
}

export function startVisual(doc, id, Board) {
  const topics = compileTopics(doc, Chess);
  document.title = doc.section;
  document.body.className = "cinema";
  document.body.innerHTML = `
    <header class="mast">
      <a class="library" href="index.html" aria-label="Contents">${icon("book")}<span>${doc.book}</span></a>
      <span class="section-name">${doc.section}</span>
      <details id="slide-menu">
        <summary>Text slides <span id="slide-count"></span>${icon("down")}</summary>
        <nav id="slides" aria-label="Text slides"></nav>
      </details>
    </header>
    <main>
      <div class="scene">
        <div id="board" role="group" aria-label="Chessboard"></div>
        <section class="director">
          <div class="byline">
            <span id="opening"></span>
            <span id="turn"></span>
          </div>
          <div class="instruction">
            <h1 tabindex="-1"></h1>
            <div id="caption" aria-live="polite"></div>
            <div id="actions"></div>
            <div id="assist"></div>
          </div>
          <div class="player">
            <div id="timeline" role="group" aria-label="Lesson timeline"></div>
            <div class="transport">
              <button id="prev" title="Previous frame" aria-label="Previous frame">${icon("previous")}</button>
              <button id="play"></button>
              <button id="next-frame" title="Next frame" aria-label="Next frame">${icon("next")}</button>
              <span id="count"></span>
              <button id="speed" title="Playback speed">1×</button>
              <button id="sound"></button>
            </div>
          </div>
        </section>
      </div>
      <nav class="chapters" aria-label="Lessons">
        <div class="chapter-head">
          <details><summary>${doc.chapter}${icon("down")}</summary><div id="sections"></div></details>
          <span id="topic-number"></span>
        </div>
        <div id="topics"></div>
      </nav>
    </main>`;
  const player = new VisualPlayer(topics, new Board($("#board")));
  const url = new URL(location.href);
  const slide = player.slides[Number(url.searchParams.get("slide")) - 1];
  player.select(slide?.topic ?? Number(url.searchParams.get("topic")) - 1, false, slide?.index);
  fetch("../content/index.json").then((res) => res.json()).then((index) => {
    let chapter;
    for (const entry of index.sections) {
      if (entry.chapter !== chapter) {
        chapter = entry.chapter;
        const heading = document.createElement("h2");
        heading.textContent = chapter;
        $("#sections").append(heading);
      }
      const link = document.createElement("a");
      link.href = `?s=${entry.id}`;
      link.textContent = entry.section;
      if (entry.id === id) link.setAttribute("aria-current", "page");
      $("#sections").append(link);
    }
    const current = index.sections.findIndex((section) => section.id === id);
    player.nextSection = index.sections[current + 1];
    player.changesChapter = player.nextSection && player.nextSection.chapter !== doc.chapter;
    if (player.last && !player.question) player.nextAction();
  });
}

// Only run the current frame's clock. A seek cancels both loading and speaking.
class Narrator {
  constructor() {
    this.enabled = true;
    this.speed = 1;
    this.token = 0;
    this.cache = new Map();
  }

  async unlock() {
    if (!window.AudioContext) return;
    this.context ??= new AudioContext();
    if (this.context.state === "suspended") await this.context.resume();
  }

  stop() {
    this.token++;
    clearTimeout(this.timer);
    this.source?.stop();
    this.source = null;
  }

  async speak(frame, done) {
    this.stop();
    const token = this.token;
    const fallback = () => {
      const duration = Math.max(2300, frame.caption.split(" ").length * 360 + 500);
      this.timer = setTimeout(done, duration / this.speed);
    };
    if (!this.enabled) return fallback();
    try {
      await this.unlock();
      if (token !== this.token) return;
      if (!this.context) throw Error("Audio unavailable");
      if (!this.cache.has(frame.audio)) {
        const res = await fetch(`voice/${frame.audio}.mp3`, { signal: AbortSignal.timeout(6000) });
        if (!res.ok) throw Error("Missing narration");
        this.cache.set(frame.audio, await this.context.decodeAudioData(await res.arrayBuffer()));
      }
      if (token !== this.token) return;
      if (this.context.state !== "running") throw Error("Audio paused");
      const source = this.context.createBufferSource();
      source.buffer = this.cache.get(frame.audio);
      source.playbackRate.value = this.speed;
      source.connect(this.context.destination);
      source.onended = () => {
        if (token !== this.token) return;
        this.source = null;
        this.timer = setTimeout(done, 420 / this.speed);
      };
      this.source = source;
      source.start();
    } catch {
      if (token !== this.token) return;
      $("#sound").title = "Audio unavailable. Following captions.";
      fallback();
    }
  }
}

class VisualPlayer {
  constructor(topics, board) {
    this.board = board;
    this.topics = topics;
    this.voice = new Narrator();
    this.serial = 0;
    this.slides = topics.flatMap((topic, i) => topic.frames.flatMap((frame, index) =>
      frame.reading ? [{ topic: i, index, frame }] : []));
    $("#slide-menu").hidden = !this.slides.length;
    $("#slide-count").textContent = this.slides.length;
    this.slides.forEach(({ topic, index, frame }, number) => {
      const entry = button(`<span>${number + 1}</span>${frame.heading}`, () => {
        $("#slide-menu").open = false;
        this.select(topic, false, index);
        $("h1").focus({ preventScroll: true });
      }, "slide-entry");
      $("#slides").append(entry);
    });
    $("#slide-menu").ontoggle = () => {
      if ($("#slide-menu").open && this.playing) this.toggle();
    };
    board.onSquare = (square) => this.square(square);
    this.dragBoard();
    topics.forEach((topic, index) => {
      const tile = button(`<span>${topic.title}</span>`, () => this.select(index), "topic");
      const preview = miniBoard(topic.fen, topic.orientation);
      if (topic.flash) preview.classList.add("recall");
      tile.prepend(preview);
      $("#topics").append(tile);
    });
    $("#play").onclick = () => this.toggle();
    $("#prev").onclick = () => this.show(this.index - 1);
    $("#next-frame").onclick = () => this.forward();
    $("#speed").onclick = () => {
      const rates = [1, 1.15, 1.3, 0.85];
      this.voice.speed = rates[(rates.indexOf(this.voice.speed) + 1) % rates.length];
      $("#speed").textContent = this.voice.speed + "×";
      if (this.voice.source) this.voice.source.playbackRate.value = this.voice.speed;
      else if (this.playing) this.play();
    };
    $("#sound").onclick = () => {
      this.voice.enabled = !this.voice.enabled;
      if (this.paused) this.stop();
      this.updateControls();
      if (this.playing || this.voice.enabled) this.play();
    };
    document.addEventListener("keydown", (event) => {
      if (event.target instanceof HTMLSelectElement) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || this.testing) return;
      if (event.key === "ArrowLeft") this.show(this.index - 1);
      if (event.key === "ArrowRight") this.forward();
      if (event.code === "Space" && !event.target.closest("button,summary,a")) {
        event.preventDefault();
        this.toggle();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.playing) this.stop();
    });
    document.addEventListener("click", (event) => {
      for (const menu of document.querySelectorAll("details[open]")) {
        if (!menu.contains(event.target)) menu.open = false;
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        for (const menu of document.querySelectorAll("details[open]")) menu.open = false;
      }
    });
  }

  select(index, play = true, start = 0) {
    if (!this.topics[index]) index = 0;
    this.topicIndex = index;
    this.topic = this.topics[index];
    this.board.orient(this.topic.orientation === "black");
    this.frames = this.topic.frames;
    this.branch = null;
    $("#opening").textContent = this.topic.position;
    const pages = this.topic.pages;
    const reference = pages ? `${pages.includes("–") ? "pp." : "p."} ${pages} · ` : "";
    $("#topic-number").textContent = `${reference}Lesson ${index + 1} of ${this.topics.length}`;
    [...$("#topics").children].forEach((tile, i) => {
      if (index === i) tile.setAttribute("aria-current", "step");
      else tile.removeAttribute("aria-current");
    });
    this.show(start, play);
    window.scrollTo(0, 0);
  }

  get frame() { return this.frames[this.index]; }
  get last() { return this.index === this.frames.length - 1; }
  get question() {
    const frame = this.frame;
    return !!(frame.ask || frame.choices || frame.target || frame.memory);
  }

  stop() {
    this.voice.stop();
    this.paused = false;
    this.playing = false;
    this.updateControls();
  }

  toggle() {
    if (this.testing) return;
    if (this.playing) {
      if (!this.voice.source) return this.stop();
      this.voice.context.suspend();
      this.paused = true;
      this.playing = false;
      this.updateControls();
      return;
    }
    if (this.paused) {
      this.voice.unlock();
      this.paused = false;
      this.playing = true;
      this.updateControls();
      return;
    }
    if (this.finished) this.show(this.branch ? this.topic.frames.length : 0, true);
    else this.play();
  }

  play() {
    this.playing = true;
    this.updateControls();
    const paragraphs = this.frame.paragraphs;
    const script = this.hinted ? { caption: this.frame.hint, audio: this.frame.hintAudio }
      : paragraphs ? paragraphs[this.paragraph] : this.frame;
    this.voice.speak(script, () => {
      if (paragraphs && this.paragraph + 1 < paragraphs.length) {
        this.paragraph++;
        return this.play();
      }
      this.finished = this.last && !this.question;
      if (this.last || this.question) this.stop();
      else this.show(this.index + 1, true);
    });
  }

  forward() {
    if (this.testing || this.question) return;
    if (!this.last) this.show(this.index + 1);
    else this.advance();
  }

  advance() {
    if (this.topicIndex + 1 < this.topics.length) this.select(this.topicIndex + 1);
    else location.href = this.nextSection ? `?s=${this.nextSection.id}` : "index.html";
  }

  show(index, play = false) {
    if (!this.frames[index]) return;
    const serial = ++this.serial;
    this.index = index;
    this.paragraph = 0;
    this.finished = false;
    this.paused = false;
    this.playing = false;
    this.voice.stop();
    clearInterval(this.memoryTimer);
    this.testing = false;
    this.memoryAnswer = null;
    this.hinted = false;
    $(".player").hidden = false;
    this.board.coverEl.classList.remove("on");
    this.board.coverEl.textContent = "";
    this.board.hidePieces(false);
    this.board.deselect();
    const frame = this.frame;
    const slide = this.slides.findIndex(item => item.frame === frame);
    const url = new URL(location.href);
    url.searchParams.delete("mode");
    url.searchParams.set("topic", this.topicIndex + 1);
    if (slide === -1) url.searchParams.delete("slide");
    else url.searchParams.set("slide", slide + 1);
    history.replaceState(null, "", url);
    [...$("#slides").children].forEach((entry, i) => {
      if (slide === i) entry.setAttribute("aria-current", "step");
      else entry.removeAttribute("aria-current");
    });
    this.board.el.hidden = !!frame.reading;
    $(".scene").classList.toggle("reading", !!frame.reading);
    if (frame.reading) {
      this.renderSlide(slide);
      if (play) this.play();
      return;
    }
    const shuffle = frame.illustration === "shuffle";
    this.board.squaresEl.inert = shuffle;
    this.board.el.setAttribute("aria-label", shuffle ? "Illustration of randomly scattered pieces" : "Chessboard");
    this.board.setPosition(frame.before);
    this.clearFocus();
    this.render();
    if (frame.move) {
      this.board.el.getBoundingClientRect();
      this.board.animateMove(frame.move).then(() => {
        if (serial !== this.serial) return;
        this.board.setPosition(frame.fen);
        this.decorate();
      });
    } else {
      this.decorate();
      if (shuffle) this.scatter();
    }
    if (play) this.play();
  }

  // Only the illustration moves. Keep the original game and its square labels intact.
  scatter() {
    const squares = Object.keys(this.board.squares);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const piece of Object.values(this.board.pieceEls)) {
      const [square] = squares.splice(Math.floor(Math.random() * squares.length), 1);
      const [x, y] = this.board.center(square).map(n => (n - .5) * 100);
      piece.animate([{ transform: piece.style.transform }, { transform: `translate(${x}%, ${y}%)` }],
        { duration: still ? 0 : 900, delay: still ? 0 : 1300, easing: "ease-in-out", fill: "forwards" });
    }
  }

  clearFocus() {
    for (const square of Object.values(this.board.squares)) {
      square.classList.remove("focus", "warm", "danger", "origin", "destination", "candidate");
    }
    this.board.el.classList.remove("spotlight");
    this.board.clearShapes();
  }

  decorate() {
    this.clearFocus();
    const frame = this.frame;
    const arrows = this.hinted ? frame.guide?.split(" ") ?? [] : frame.arrows ?? [];
    const focus = new Set(frame.focus ?? []);
    for (const arrow of arrows) {
      focus.add(arrow.slice(0, 2));
      focus.add(arrow.slice(2, 4));
    }
    for (const square of focus) this.board.squares[square].classList.add("focus");
    this.board.el.classList.toggle("spotlight", !!focus.size);
    for (const [square, piece] of Object.entries(this.board.pieceEls)) {
      piece.classList.toggle("lit", focus.has(square));
    }
    if (frame.move) {
      this.board.squares[frame.move.from].classList.add("origin");
      this.board.squares[frame.move.to].classList.add("destination");
    }
    for (const arrow of arrows) {
      const from = arrow.slice(0, 2);
      const to = arrow.slice(2, 4);
      const tone = arrow[4] === "!" ? "danger" : arrow[4] === "+" ? "warm" : "mint";
      if (tone !== "mint") this.board.squares[to].classList.add(tone);
      if (frame.choices && !this.hinted && tone !== "mint") this.board.squares[from].classList.add(tone);
      this.drawArrow(from, to, tone);
    }
    if (this.board.selected) this.board.showDots(this.game().moves({ square: this.board.selected, verbose: true }).map((m) => m.to));
  }

  drawArrow(from, to, tone) {
    const [x, y] = this.board.center(from);
    const [endX, endY] = this.board.center(to);
    const length = Math.hypot(endX - x, endY - y);
    const angle = Math.atan2(endY - y, endX - x) * 180 / Math.PI;
    const start = this.board.pieceEls[from] ? 0.31 : 0.08;
    const end = length - (this.board.pieceEls[to] ? 0.29 : 0.06);
    const neck = end - Math.min(0.27, (end - start) * 0.52);
    this.board.shapesEl.insertAdjacentHTML("beforeend",
      `<g transform="translate(${x} ${y}) rotate(${angle})"><path class="arrow ${tone}"
        d="M ${start} -.064 H ${neck} V -.178 L ${end} 0 L ${neck} .178 V .064 H ${start} Z"/></g>`);
  }

  caption(text) {
    const el = $("#caption");
    el.replaceChildren();
    for (const part of text.split(/\b([a-h][1-8])\b/)) {
      if (!/^[a-h][1-8]$/.test(part)) {
        el.append(part);
        continue;
      }
      const locate = () => {
        const square = this.board.squares[part];
        square.getAnimations().filter(a => a.id === "locate").forEach(a => a.cancel());
        square.animate([{ boxShadow: "inset 0 0 0 6px #ffe270" }, { boxShadow: "inset 0 0 0 2px #ffe270" }],
          { id: "locate", duration: 680, iterations: 2, direction: "alternate" });
      };
      const pin = button(part, locate, "coordinate");
      pin.title = "Find " + part + " on the board";
      pin.onpointerenter = locate;
      el.append(pin);
    }
  }

  renderSlide(number) {
    const frame = this.frame;
    $("#opening").innerHTML = icon("book") + frame.kind;
    $("#turn").textContent = `Text slide ${number + 1} of ${this.slides.length}`;
    $("h1").textContent = frame.heading;
    const body = $("#caption");
    body.replaceChildren();
    for (const { caption } of frame.paragraphs) {
      const p = document.createElement("p");
      p.textContent = caption;
      body.append(p);
    }
    $("#assist").replaceChildren();
    $("#actions").replaceChildren();
    if (this.last) this.nextAction();
    this.updateControls();
  }

  nextAction() {
    let label = "Contents";
    if (this.topics[this.topicIndex + 1]) label = "Next lesson";
    else if (this.nextSection) label = this.changesChapter ? "Next chapter" : "Next section";
    $("#actions").replaceChildren(button(label + icon("arrow"), () => this.advance(), "primary"));
  }

  render() {
    const frame = this.frame;
    $("h1").textContent = frame.variation ?? frame.heading ?? this.topic.title;
    $("#opening").textContent = frame.illustration === "shuffle" ? "Shuffled illustration" : this.topic.position;
    this.caption(frame.caption);
    const game = this.game();
    const side = game.turn() === "w" ? "White" : "Black";
    $("#turn").textContent = (frame.resume ? "Back · " : "") + (frame.kind ?? (frame.target ? "Find the target" : game.in_checkmate() ? "Checkmate" : this.question && !frame.memory
      ? side + " to play" : frame.move ? this.notation(frame) : "Watch"));
    $("#turn").classList.toggle("context", !!frame.kind);
    const actions = $("#actions");
    const assist = $("#assist");
    actions.replaceChildren();
    assist.replaceChildren();
    if (frame.memory) {
      this.board.hidePieces(true);
      this.board.coverEl.textContent = this.topic.flash.seconds + " s";
      this.board.coverEl.classList.add("on");
      actions.append(button(`Start ${this.topic.flash.seconds}-second test ${icon("arrow")}`, () => this.memory(), "primary"));
    } else if (frame.choices && !frame.blind) {
      this.choices(frame.choices);
    } else if (frame.ask || frame.target || frame.blind) {
      actions.textContent = frame.target ? "Tap a square" : "Play on the board";
    } else if (this.last) {
      this.nextAction();
      if (this.branch) {
        assist.append(button(`${icon("replay")} Try again`, () => {
          this.frames = this.topic.frames;
          this.branch = null;
          this.show(this.frames.length - 1);
        }));
      }
    } else if (frame.move) {
      const moves = this.frames.slice(0, this.index + 1);
      const reset = moves.findLastIndex(f => f.reset && (!f.variation || frame.variation));
      moves.forEach((f, i) => {
        if (!f.move || i < reset || (f.variation && !frame.variation)) return;
        const step = button(this.notation(f), () => this.show(i), "played");
        if (i === this.index) step.setAttribute("aria-current", "step");
        actions.append(step);
      });
      // Keep the current move visible without adding rows beneath long demonstrations.
      actions.scrollLeft = actions.scrollWidth;
    }
    if (frame.hint) {
      assist.append(button(`${icon("hint")} Hint`, () => this.hint()));
      if (!frame.choices || frame.blind) assist.append(button("Show me", () => this.reveal()));
    }
    if (frame.kind === "Opening") {
      const start = this.frames.findIndex((f, i) => i > this.index && f.kind !== "Opening");
      if (start >= 0) assist.append(button("Jump to position", () => this.show(start, this.playing)));
    } else if (frame.variation || frame.lines) {
      const back = this.frames.findIndex((f, i) => i > this.index && !f.variation);
      let anchor = this.index;
      while (this.frames[anchor].variation) anchor--;
      const menu = document.createElement("select");
      menu.ariaLabel = "Explore variations";
      menu.add(new Option("Explore variations", anchor));
      this.frames.slice(anchor + 1, back).forEach((f, i) => {
        if (f.reset) menu.add(new Option(f.variation, anchor + i + 1));
      });
      menu.value = frame.variation ? this.frames.slice(0, this.index + 1).findLastIndex(f => f.reset) : anchor;
      menu.onfocus = () => { if (this.playing) this.stop(); };
      menu.onchange = () => this.show(Number(menu.value), true);
      assist.append(menu, button(frame.variation ? "Return to game" : "Skip variations",
        () => this.show(back, this.playing)));
    }
    this.updateControls();
  }

  choices(choices) {
    for (const [i, choice] of choices.entries()) {
      const pawn = PIECES[choice.move.color + choice.move.piece.toUpperCase()];
      const option = button(`<img src="${pawn}" alt=""><span><b>${choice.move.san}</b><small>${choice.label}</small></span>${icon("arrow")}`,
        () => this.choose(choice), "option " + (i ? "warm" : "mint"));
      $("#actions").append(option);
    }
  }

  notation(frame) {
    const number = frame.before.split(" ")[5];
    return number + (frame.move.color === "b" ? "…" : ". ") + frame.move.san;
  }

  updateControls() {
    const reading = !!this.frame.reading;
    if (reading) {
      [...$("#caption").children].forEach((p, i) => {
        p.classList.toggle("spoken", (this.playing || this.paused) && this.paragraph === i);
      });
    }
    const toBoard = reading && !this.last && !this.frames[this.index + 1].reading;
    const next = $("#next-frame");
    next.innerHTML = toBoard ? "To board " + icon("arrow") : icon("next");
    next.ariaLabel = next.title = toBoard ? "To board" : "Next frame";
    next.classList.toggle("to-board", toBoard);
    const label = this.playing ? "Pause" : this.paused ? "Resume" : this.question ? "Listen" : this.finished ? "Replay" : "Play";
    const symbol = this.playing ? "pause" : label === "Replay" ? "replay" : "play";
    const start = !this.index && !this.question && !this.playing && !this.paused;
    $("#play").classList.toggle("start", start);
    const { frameCount } = this.topic;
    $("#play").innerHTML = icon(symbol) + (start ? "Start lesson" : frameCount === 1 ? label : "");
    $("#play").ariaLabel = $("#play").title = start ? "Start lesson" : label;
    $("#sound").innerHTML = icon(this.voice.enabled ? "listen" : "muted");
    $("#sound").ariaLabel = $("#sound").title = this.voice.enabled ? "Mute narration" : "Enable narration";
    $("#prev").disabled = !this.index;
    $("#next-frame").disabled = this.question;
    $("#play").disabled = this.question && !this.voice.enabled && !this.playing;
    $("#count").textContent = frameCount === 1 ? "" : `${this.index + 1} / ${frameCount}`;
    const timeline = $("#timeline");
    timeline.hidden = frameCount === 1;
    $("#prev").hidden = frameCount === 1 || (reading && !this.index);
    next.hidden = frameCount === 1 || (reading && this.last);
    timeline.replaceChildren();
    this.frames.forEach((frame, i) => {
      const segment = button("", () => this.show(i), i <= this.index ? "past" : "");
      segment.ariaLabel = frame.reading ? `Text slide · ${frame.heading}` : `Frame ${i + 1}`;
      segment.title = (frame.variation ? frame.variation + " · " : "") +
        (frame.heading ?? (frame.move ? this.notation(frame) : frame.caption));
      if (frame.kind) segment.classList.add("context");
      if (frame.reading) segment.classList.add("page-mark");
      if (i === this.index) segment.setAttribute("aria-current", "step");
      timeline.append(segment);
    });
    for (let i = this.frames.length; i < frameCount; i++) {
      const pending = document.createElement("button");
      pending.disabled = true;
      pending.ariaLabel = pending.title = "Choose a move to see the comparison";
      timeline.append(pending);
    }
  }

  hint() {
    this.stop();
    this.hinted = !this.hinted;
    this.caption(this.hinted ? this.frame.hint : this.frame.caption);
    $("#assist button").innerHTML = icon("hint") + (this.hinted ? "Hide hint" : "Hint");
    this.decorate();
    if (this.hinted && this.voice.enabled) this.play();
  }

  choose(choice) {
    this.branch = choice;
    this.frames = compareLines(this.topic, choice);
    this.show(this.topic.frames.length, true);
  }

  reveal() {
    if (this.frame.choices) this.choose(this.frame.choices[0]);
    else this.show(this.index + 1, true);
  }

  game() { return new Chess(this.frame.fen); }

  square(square) {
    if (this.testing) return this.memoryAnswer?.(square);
    if (this.frame.memory) return;
    const frame = this.frame;
    if (frame.target) {
      if (square === frame.target) return this.reveal();
      return this.retry();
    }
    if (!this.question) return;
    const game = this.game();
    if (this.board.selected === square) return this.board.deselect();
    if (game.get(square)?.color === game.turn()) {
      this.board.select(square);
      this.board.showDots(game.moves({ square, verbose: true }).map((move) => move.to));
      return;
    }
    if (!this.board.selected) return;
    const move = game.move({ from: this.board.selected, to: square, promotion: "q" });
    this.board.deselect();
    if (!move) return;
    if (move.san === frame.ask) return this.reveal();
    const choice = frame.choices?.find((item) => item.move.san === move.san);
    if (choice) return this.choose(choice);
    this.retry();
  }

  retry() {
    if (!this.hinted) this.hint();
    this.caption("Try again. " + this.frame.hint);
  }

  dragBoard() {
    const el = this.board.el;
    let drag;
    el.addEventListener("pointerdown", (event) => {
      if (!this.question || this.testing || this.frame.target || this.frame.memory || event.button !== 0) return;
      const square = event.target.dataset.square;
      const piece = this.board.pieceEls[square];
      if (piece && this.game().get(square)?.color === this.game().turn()) {
        drag = { x: event.clientX, y: event.clientY, square, piece, serial: this.serial };
      }
    });
    el.addEventListener("pointermove", (event) => {
      if (!drag || drag.serial !== this.serial) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.active && Math.hypot(dx, dy) < 6) return;
      if (!drag.active) {
        drag.active = true;
        el.setPointerCapture(event.pointerId);
        this.board.deselect();
        this.square(drag.square);
        drag.piece.classList.add("dragging");
      }
      drag.piece.style.translate = `${dx}px ${dy}px`;
    });
    const finish = (event) => {
      if (!drag) return;
      const current = drag;
      drag = null;
      if (!current.active) return;
      current.piece.classList.remove("dragging");
      current.piece.style.translate = "";
      const target = document.elementFromPoint(event.clientX, event.clientY)?.dataset.square;
      if (event.type === "pointerup" && current.serial === this.serial && target && target !== current.square) this.square(target);
      else this.board.deselect();
    };
    el.addEventListener("pointerup", finish);
    el.addEventListener("pointercancel", finish);
    window.addEventListener("pointerup", () => { drag = null; });
  }

  memory() {
    this.stop();
    if (this.voice.enabled) this.voice.unlock();
    this.testing = true;
    this.board.clearShapes();
    const { seconds, questions } = this.topic.flash;
    this.board.coverEl.classList.remove("on");
    this.board.coverEl.textContent = "";
    this.board.hidePieces(false);
    $(".player").hidden = true;
    $("#assist").replaceChildren();
    let left = seconds;
    const tick = () => {
      $("#turn").textContent = "Study";
      $("#caption").textContent = "Remember the position.";
      $("#actions").textContent = left + " s";
    };
    tick();
    this.memoryTimer = setInterval(() => {
      if (--left > 0) return tick();
      clearInterval(this.memoryTimer);
      this.board.hidePieces(true);
      let score = 0;
      const ask = (i) => {
        this.clearFocus();
        const question = questions[i];
        if (!question) {
          this.show(this.index + 1, true);
          $("#assist").textContent = `${score} of ${questions.length} correct`;
          return;
        }
        $("#turn").textContent = `Question ${i + 1} of ${questions.length}`;
        this.caption(question.q);
        this.voice.speak({ caption: question.q, audio: question.audio }, () => {});
        $("#actions").replaceChildren();
        const squares = question.options.every(option => /^[a-h][1-8]$/.test(option));
        const answer = (j) => {
          this.memoryAnswer = null;
          this.voice.stop();
          if (j === question.answer) score++;
          const buttons = [...$("#actions").children];
          buttons.forEach((el) => { el.disabled = true; });
          buttons[j].classList.add("miss");
          buttons[question.answer].classList.add("correct");
          if (squares) {
            this.clearFocus();
            const target = question.options[question.answer];
            this.board.squares[target].classList.add("focus");
            this.board.pieceEls[target]?.classList.add("recalled");
            if (j !== question.answer) this.board.squares[question.options[j]].classList.add("focus", "danger");
          } else {
            this.board.pieceEls[question.square]?.classList.add("recalled");
          }
          this.memoryTimer = setTimeout(() => ask(i + 1), 1100);
        };
        if (squares) {
          for (const square of question.options) this.board.squares[square].classList.add("candidate");
          this.memoryAnswer = (square) => {
            const j = question.options.indexOf(square);
            if (j !== -1) answer(j);
          };
        } else if (question.square) {
          this.board.squares[question.square].classList.add("focus");
        }
        question.options.forEach((option, j) => {
          const piece = question.pieces?.[j];
          const image = piece ? `<img src="${PIECES[piece]}" alt="">` : "";
          $("#actions").append(button(image + option, () => answer(j), "answer"));
        });
      };
      ask(0);
    }, 1000);
  }
}
