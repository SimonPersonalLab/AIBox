export function createCourseTutor({ root, workspace, lifecycle, motion, jumpTo, scrollToEvidence,
  lessonContext, contextMatches, restoreMarkContext, resolveReplayTarget }) {
  const { requestAnimationFrame, setTimeout, clearTimeout, ResizeObserver, listen, signal } = lifecycle;
  const { $, make, icon, clamp, reducedMotion, compactLayout, pause, painted, FluidStreamer, ThinkingPrism } = motion;

  class TutorTheater {
    constructor(annotator) {
      this.annotator = annotator;
      this.messages = $("#tutor-scroll");
      this.status = $("#tutor-state");
      this.statusText = $("#tutor-state-text");
      this.panel = $("#tutor-panel");
      this.announcer = $("#tutor-announcer");
      this.followFrame = 0;
    }

    follow() {
      if (this.followFrame) return;
      this.followFrame = requestAnimationFrame(() => {
        this.messages.scrollTop = this.messages.scrollHeight;
        this.followFrame = 0;
      });
    }

    phase(phase, label) {
      this.status.dataset.phase = phase;
      this.panel.dataset.phase = phase;
      this.statusText.textContent = label;
    }

    receipt(label) {
      const entry = make("p", "turn turn-receipt");
      entry.append(icon("echo"), make("span", "", label));
      this.messages.append(entry);
      this.follow();
    }

    question(text) {
      const turn = make("div", "turn turn-user");
      const bubble = make("div", "user-text");
      bubble.append(make("span", "", "你的提问"), make("p", "", text));
      turn.append(bubble);
      this.messages.append(turn);
      this.follow();
    }

    interrupt() {
      if (this.pending) {
        this.pending.controller.abort();
        this.pending.streamer.cancel();
        this.pending.entry.remove();
        this.pending = null;
      }
      this.phase("idle", "待命");
    }

    async review(brief, context) {
      this.interrupt();
      const entry = make("article", "turn turn-tutor");
      entry.setAttribute("aria-label", "AI 导师回复");
      const prism = new ThinkingPrism(brief);
      const answer = make("div", "answer tutor-answer");
      entry.append(prism.node, answer);
      this.messages.append(entry);
      const controller = new AbortController();
      const follow = () => this.follow();
      const streamer = new FluidStreamer(answer, follow);
      const run = { controller, streamer, entry };
      const records = [];
      this.pending = run;
      this.phase("thinking", "思考与检索中");
      this.follow();

      if (!await prism.trace(brief, controller.signal, follow) || this.pending !== run) return;
      this.phase("speaking", "讲述中");
      const onMark = (marks, anchor) => {
        const group = marks.map(marker => ({ ...marker, anchor, context }));
        records.push(...group);
        this.annotator.bind(anchor, group);
        group.forEach(record => this.annotator.show(record));
      };
      if (!await streamer.start(brief.answer, { onMark }) || this.pending !== run) return;
      if (records.length) {
        const replay = make("button", "annotate-replay");
        replay.type = "button";
        const tray = make("span", "icon-tray");
        tray.append(icon("play"));
        replay.append(tray, make("span", "", "重放圈注"));
        replay.addEventListener("click", () => this.annotator.replay(records));
        entry.append(replay);
      }
      this.pending = null;
      this.announcer.textContent = answer.textContent;
      this.phase("idle", "待命");
      this.follow();
    }
  }

  const markerTones = {
    amber: { band: "#f5bf639e", stroke: "#ae6316" },
    cobalt: { band: "#8ebfff99", stroke: "#246bd8" },
    jade: { band: "#7bdcc298", stroke: "#148774" }
  };

  class TutorAnnotator {
    constructor() {
      this.layer = $("#annotation-layer");
      this.ring = $(".annotation-ring", this.layer);
      this.guide = $(".annotation-guide", this.layer);
      this.tag = $("#annotation-tag");
      this.dock = $("#annotation-dock");
      this.panel = $("#sandbox-panel");
      this.jump = $(".focus-line .compact-jump");
      this.highlights = new Map();
      this.frame = 0;
      const place = () => {
        if (!this.frame && this.circle) this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          this.position();
        });
      };
      listen(root, "scroll", place, { capture: true, passive: true });
      const geometry = new ResizeObserver(place);
      geometry.observe(root);
      geometry.observe(this.panel);
      geometry.observe($("#tutor-panel"));
      const changes = new MutationObserver(records => {
        if (records.some(record => record.target !== this.tag)) place();
      });
      changes.observe(this.panel, { childList: true, characterData: true, subtree: true, attributeFilter: ["hidden", "aria-expanded"] });
      signal.addEventListener("abort", () => changes.disconnect(), { once: true });
      this.jump.addEventListener("click", event => {
        event.preventDefault();
        if (this.jump.classList.contains("annotation-ready") && this.latest && this.find(this.latest.id)) {
          this.replay([this.latest]);
        } else {
          jumpTo(this.panel);
        }
      });
    }

    find(id) {
      const node = $("#" + CSS.escape(id));
      return node?.getClientRects().length ? node : null;
    }

    bind(anchor, records) {
      const revisit = () => {
        if (contextMatches(records[0].context)) records.forEach(record => this.show(record));
      };
      anchor.addEventListener("pointerenter", revisit);
      anchor.addEventListener("focus", revisit);
      anchor.addEventListener("click", () => this.replay(records));
    }

    clearCircle() {
      clearTimeout(this.circleTimer);
      this.circle = null;
      this.layer.classList.remove("drawing");
      delete this.layer.dataset.target;
      this.tag.classList.remove("drawing");
      this.tag.hidden = true;
      this.dock.classList.remove("is-on");
    }

    clearVisuals() {
      this.clearCircle();
      for (const [node, timer] of this.highlights) {
        clearTimeout(timer);
        node.classList.remove("tutor-mark--highlight");
      }
      this.highlights.clear();
      this.latest = null;
      this.jump.classList.remove("annotation-ready");
    }

    clear() {
      this.replayRun?.abort();
      this.clearVisuals();
    }

    show(record, reveal = false) {
      const node = this.find(record.id);
      if (!node) return;
      this.latest = record;
      this.jump.classList.add("annotation-ready");
      if (reveal || !compactLayout.matches) scrollToEvidence(node, reveal);
      const color = markerTones[record.tone];
      if (record.type === "highlight") {
        clearTimeout(this.highlights.get(node));
        node.classList.remove("tutor-mark--highlight");
        node.style.setProperty("--marker-color", color.band);
        void node.offsetWidth;
        node.classList.add("tutor-mark--highlight");
        const timer = setTimeout(() => {
          node.classList.remove("tutor-mark--highlight");
          this.highlights.delete(node);
          if (!this.circle && !this.highlights.size) this.jump.classList.remove("annotation-ready");
        }, 2640);
        this.highlights.set(node, timer);
        return;
      }
      this.clearCircle();
      this.circle = { node, anchor: record.anchor };
      this.layer.dataset.target = record.id;
      this.layer.style.setProperty("--annotation-stroke", color.stroke);
      this.position();
      void this.layer.getBoundingClientRect();
      this.layer.classList.add("drawing");
      this.tag.classList.add("drawing");
      this.circleTimer = setTimeout(() => {
        this.clearCircle();
        if (!this.highlights.size) this.jump.classList.remove("annotation-ready");
      }, 2820);
    }

    position() {
      if (!this.circle) return;
      const { node, anchor } = this.circle;
      const rect = node.getBoundingClientRect();
      const viewport = this.layer.getBoundingClientRect();
      const sandbox = $("#sandbox-scroll").getBoundingClientRect();
      const visible = node.isConnected && rect.width > 0 && rect.height > 0 &&
        rect.bottom > Math.max(sandbox.top, viewport.top) && rect.top < Math.min(sandbox.bottom, viewport.bottom) &&
        rect.right > Math.max(sandbox.left, viewport.left) && rect.left < Math.min(sandbox.right, viewport.right);
      this.layer.style.visibility = visible ? "visible" : "hidden";
      if (!visible) {
        this.tag.hidden = true;
        this.dock.classList.add("is-on");
        return;
      }
      this.layer.setAttribute("viewBox", "0 0 " + viewport.width + " " + viewport.height);
      const x = rect.left - viewport.left + rect.width / 2;
      const y = rect.top - viewport.top + rect.height / 2;
      const rx = rect.width / 2 + Math.min(17, 6 + rect.width * .035);
      const ry = rect.height / 2 + Math.min(17, 7 + rect.height * .08);
      const at = (u, v) => (x + u * rx).toFixed(1) + " " + (y + v * ry).toFixed(1);
      this.ring.setAttribute("d", [
        "M" + at(-.75, -.70),
        "C" + at(-.33, -1.13) + " " + at(.64, -1.19) + " " + at(.94, -.54),
        "C" + at(1.27, .17) + " " + at(.70, 1.10) + " " + at(.03, 1.00),
        "C" + at(-.67, 1.02) + " " + at(-1.09, .66) + " " + at(-1.01, .03),
        "C" + at(-.99, -.35) + " " + at(-.90, -.64) + " " + at(-.64, -.79)
      ].join(" "));
      const source = anchor?.getBoundingClientRect();
      const tutor = $("#tutor-panel").getBoundingClientRect();
      const sourceX = Math.min(tutor.right - 9, source?.right ?? tutor.right - 9) - viewport.left;
      const sourceY = clamp(source ? source.top + source.height / 2 : rect.top + rect.height / 2, tutor.top + 14, tutor.bottom - 15) - viewport.top;
      const endX = rect.left - viewport.left - 7;
      const span = endX - sourceX;
      this.guide.setAttribute("d", compactLayout.matches || span < 12 ? "" : [
        "M", sourceX, sourceY - 4, "C", sourceX + span * .33, sourceY - 31,
        endX - span * .31, y - 22, endX, y - 1
      ].join(" "));
      this.positionTag(node, rect, viewport);
    }

    positionTag(node, rect, viewport) {
      this.dock.classList.remove("is-on");
      const width = this.dock.offsetWidth;
      const height = this.dock.offsetHeight;
      const scroller = $("#sandbox-scroll");
      const frame = scroller.getBoundingClientRect();
      const leftEdge = Math.max(viewport.left + 5, frame.left + 7);
      const rightEdge = Math.min(viewport.right - 5, frame.left + scroller.clientWidth - 7);
      const topEdge = Math.max(viewport.top + 5, frame.top + 5);
      const bottomEdge = Math.min(viewport.bottom - 5, frame.bottom - 6);
      const candidates = [];
      const atRowEnd = row => {
        if (!row) return;
        const bounds = row.getBoundingClientRect();
        candidates.push([Math.min(rightEdge, bounds.right - 5) - width, bounds.top + (bounds.height - height) / 2]);
      };
      atRowEnd(node.closest(".evidence-row, .rank-row, .vector-heading, .concept-row, .track-heading, .decision-item"));
      const section = node.closest(".inspect, .comparison-lesson, .blueprint, .answer-result, .lab-block, .source-card");
      atRowEnd(section && $("h3, h4, .lab-head", section));
      const middle = rect.top + (rect.height - height) / 2;
      const above = rect.top - height - 9;
      const below = rect.bottom + 9;
      for (const y of [middle, above, below]) {
        candidates.push([rect.right + 13, y], [rect.left - width - 12, y], [rightEdge - width, y]);
      }
      candidates.push([rect.right - width, above], [rect.left, above], [rect.right - width, below]);
      for (const offset of [18, 36, 54, 72, 90]) {
        for (const y of [middle - offset, middle + offset]) {
          candidates.push([rightEdge - width, y], [leftEdge, y]);
        }
      }

      const occupied = [rect];
      const walk = document.createTreeWalker(this.panel, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walk.nextNode()) {
        const text = walk.currentNode;
        const parent = text.parentElement;
        if (!text.textContent.trim() || !parent?.getClientRects().length || parent.closest(".annotation-tag, .annotation-dock") ||
          getComputedStyle(parent).visibility !== "visible") continue;
        range.selectNodeContents(text);
        for (const line of range.getClientRects()) {
          if (line.width && line.height && line.top < bottomEdge && line.bottom > topEdge) occupied.push(line);
        }
      }
      const safe = candidates.find(([x, y]) => x >= leftEdge && y >= topEdge && x + width <= rightEdge && y + height <= bottomEdge &&
        !occupied.some(line => x < line.right + 3 && x + width > line.left - 3 && y < line.bottom + 3 && y + height > line.top - 3));
      if (safe) {
        this.tag.style.left = (safe[0] - frame.left + scroller.scrollLeft) + "px";
        this.tag.style.top = (safe[1] - frame.top + scroller.scrollTop) + "px";
        this.tag.hidden = false;
      } else {
        this.tag.hidden = true;
        this.dock.classList.add("is-on");
      }
    }

    async replay(records) {
      this.replayRun?.abort();
      this.clearVisuals();
      const run = new AbortController();
      this.replayRun = run;
      const context = records[0].context;
      if (!contextMatches(context) || records.some(record => !this.find(record.id))) {
        await restoreMarkContext(context, run.signal);
      }
      for (const record of records) {
        if (run.signal.aborted) return;
        const id = resolveReplayTarget(record.id, this.find(record.id));
        this.show({ ...record, id }, true);
        if (!await pause(reducedMotion.matches ? 250 : 740, run.signal)) return;
      }
    }
  }

  class SandboxSequence {
    constructor(theater, annotator) {
      this.theater = theater;
      this.annotator = annotator;
      this.slot = $("#sandbox-process");
    }

    cancel(clearMarks = true) {
      this.active?.abort();
      this.active = null;
      this.theater.interrupt();
      if (clearMarks) this.annotator.clear();
    }

    async run({ visual, present = () => true, brief, receipt }) {
      this.cancel();
      const run = new AbortController();
      this.active = run;
      const signal = run.signal;
      workspace.dataset.sequence = "sandbox";
      const prism = new ThinkingPrism(visual);
      this.slot.replaceChildren(prism.node);
      if (!await prism.trace(visual, signal, () => {})) return;
      const [done] = await Promise.all([present(signal), pause(reducedMotion.matches ? 0 : 330, signal)]);
      if (done === false || !await painted(signal)) return;
      workspace.dataset.sequence = "ready";
      if (brief) {
        if (!await pause(340, signal)) return;
        workspace.dataset.sequence = "tutor";
        if (receipt) this.theater.receipt(receipt);
        await this.theater.review(brief, lessonContext());
      }
      if (this.active === run) {
        workspace.dataset.sequence = "idle";
        this.active = null;
      }
    }

    settled(visual) {
      this.cancel(false);
      const prism = new ThinkingPrism(visual);
      prism.steps.forEach(step => step.classList.add("is-revealed"));
      prism.finish(visual.summary);
      this.slot.replaceChildren(prism.node);
      workspace.dataset.sequence = "idle";
    }
  }

  const annotator = new TutorAnnotator();
  const theater = new TutorTheater(annotator);
  const sequence = new SandboxSequence(theater, annotator);
  return { annotator, theater, sequence };
}
