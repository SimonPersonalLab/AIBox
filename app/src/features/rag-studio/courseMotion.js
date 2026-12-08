import { tutorOrbUrl } from "./assets";

function make(tag, className, copy) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (copy !== undefined) element.textContent = copy;
  return element;
}

function icon(name, className = "") {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  const use = document.createElementNS(namespace, "use");
  svg.setAttribute("class", ("icon " + className).trim());
  svg.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#rag-course-i-" + name);
  svg.append(use);
  return svg;
}

export function createCourseMotion(root, lifecycle) {
  const { requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, ResizeObserver, listen, signal: closed } = lifecycle;
  const $ = (selector, parent = root) => parent.querySelector(selector);
  const $$ = (selector, parent = root) => Array.from(parent.querySelectorAll(selector));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const compactLayout = { get matches() { return root.clientWidth <= 780; } };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const orbAsset = tutorOrbUrl;

  function pause(milliseconds, signal) {
    if (signal.aborted || closed.aborted) return Promise.resolve(false);
    return new Promise(resolve => {
      const finish = completed => {
        signal.removeEventListener("abort", interrupt);
        closed.removeEventListener("abort", interrupt);
        resolve(completed);
      };
      const interrupt = () => {
        clearTimeout(timer);
        finish(false);
      };
      const timer = setTimeout(() => finish(true), milliseconds);
      signal.addEventListener("abort", interrupt, { once: true });
      closed.addEventListener("abort", interrupt, { once: true });
    });
  }

  function painted(signal) {
    if (signal.aborted || closed.aborted) return Promise.resolve(false);
    return new Promise(resolve => {
      const finish = completed => {
        signal.removeEventListener("abort", interrupt);
        closed.removeEventListener("abort", interrupt);
        resolve(completed);
      };
      const interrupt = () => {
        cancelAnimationFrame(frame);
        finish(false);
      };
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => finish(true));
      });
      signal.addEventListener("abort", interrupt, { once: true });
      closed.addEventListener("abort", interrupt, { once: true });
    });
  }

  class LiquidSlider {
    constructor(root, onChange) {
      this.root = root;
      this.options = $$("button[data-value]", root);
      this.attribute = root.role === "tablist" ? "aria-selected" : "aria-checked";
      // 初始选项缺失时回退到第一个按钮，避免 markup 改动导致挂载即崩溃
      const initial = this.options.find(button => button.getAttribute(this.attribute) === "true") ?? this.options[0];
      this.value = initial?.dataset.value;
      this.onChange = onChange;
      this.far = make("span", "liquid-layer liquid-ghost far");
      this.near = make("span", "liquid-layer liquid-ghost near");
      this.thumb = make("span", "liquid-layer liquid-thumb");
      for (const layer of [this.far, this.near, this.thumb]) layer.setAttribute("aria-hidden", "true");
      root.prepend(this.far, this.near, this.thumb);
      this.axes = ["x", "y", "w", "h"];
      this.velocity = { x: 0, y: 0, w: 0, h: 0 };
      this.history = [];
      this.frame = 0;
      this.lastTime = 0;

      this.options.forEach(button => button.addEventListener("click", () => this.select(button.dataset.value, true)));
      root.addEventListener("keydown", event => this.keydown(event));
      new ResizeObserver(() => this.snap()).observe(root);
      listen(reducedMotion, "change", () => this.snap());
      this.snap();
    }

    measure() {
      const button = this.options.find(option => option.dataset.value === this.value);
      if (!button || !button.offsetWidth) return null;
      return { x: button.offsetLeft, y: button.offsetTop, w: button.offsetWidth, h: button.offsetHeight };
    }

    paint(layer, position, scale = 0) {
      layer.style.width = position.w + "px";
      layer.style.height = position.h + "px";
      layer.style.transform = "translate3d(" + position.x + "px, " + position.y + "px, 0) scaleX(" +
        (1 + scale) + ") scaleY(" + (1 - scale * 0.3) + ")";
    }

    snap(measured = this.measure()) {
      if (!measured) return;
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.lastTime = 0;
      this.target = measured;
      this.position = { ...measured };
      this.axes.forEach(axis => { this.velocity[axis] = 0; });
      this.history = Array.from({ length: 6 }, () => ({ ...measured }));
      this.paint(this.thumb, measured);
      this.paint(this.near, measured);
      this.paint(this.far, measured);
      this.near.style.opacity = "0";
      this.far.style.opacity = "0";
    }

    select(value, notify = false) {
      if (value === this.value) return;
      this.value = value;
      this.options.forEach(button => {
        const selected = button.dataset.value === value;
        button.setAttribute(this.attribute, String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      this.target = this.measure();
      if (this.target) {
        if (!this.position || reducedMotion.matches) {
          this.snap(this.target);
        } else if (!this.frame) {
          this.frame = requestAnimationFrame(time => this.tick(time));
        }
      }
      if (notify) this.onChange(value);
    }

    tick(time) {
      const stiffness = 235;
      const damping = 27;
      const elapsed = this.lastTime ? Math.min((time - this.lastTime) / 1000, 0.036) : 1 / 60;
      this.lastTime = time;
      const count = Math.max(1, Math.ceil(elapsed / 0.008));
      const dt = elapsed / count;
      for (let step = 0; step < count; step++) {
        this.axes.forEach(axis => {
          const displacement = this.target[axis] - this.position[axis];
          this.velocity[axis] += (stiffness * displacement - damping * this.velocity[axis]) * dt;
          this.position[axis] += this.velocity[axis] * dt;
        });
      }
      const stretch = Math.min(0.14, Math.abs(this.velocity.x) * 0.00018);
      const speed = Math.hypot(this.velocity.x, this.velocity.y, this.velocity.w * 0.4);
      const light = Math.min(1, speed / 470);
      this.history.unshift({ ...this.position });
      this.history.length = 6;
      this.paint(this.thumb, this.position, stretch);
      this.paint(this.near, this.history[2], stretch * 0.65);
      this.paint(this.far, this.history[5], stretch * 0.38);
      this.near.style.opacity = String(light * 0.30);
      this.far.style.opacity = String(light * 0.14);
      const moving = this.axes.some(axis => Math.abs(this.target[axis] - this.position[axis]) > 0.2 || Math.abs(this.velocity[axis]) > 3);
      if (moving) {
        this.frame = requestAnimationFrame(next => this.tick(next));
      } else {
        this.snap(this.target);
      }
    }

    keydown(event) {
      const button = event.target.closest("button[data-value]");
      if (!button || event.altKey || event.ctrlKey || event.metaKey) return;
      const index = this.options.indexOf(button);
      const columns = this.options.filter(option => option.offsetTop === this.options[0].offsetTop).length;
      const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: columns === this.options.length ? -1 : -columns, ArrowDown: columns === this.options.length ? 1 : columns };
      let next;
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = this.options.length - 1;
      else if (Object.hasOwn(steps, event.key)) next = (index + steps[event.key] + this.options.length) % this.options.length;
      else return;
      event.preventDefault();
      this.select(this.options[next].dataset.value, true);
      this.options[next].focus({ preventScroll: true });
    }
  }

  const segmenter = "Segmenter" in Intl ? new Intl.Segmenter("zh-CN", { granularity: "word" }) : null;
  const onlyHan = /^\p{Script=Han}+$/u;
  const evidenceIds = { 1: "B", 2: "A", 3: "C" };
  const richParts = /(\[\[(?:mark:[a-z0-9-]+:(?:highlight|circle):(?:amber|cobalt|jade)|target:[a-z0-9-]+)\]\]|\[[1-3]\]|\*\*[^*]+\*\*)/u;

  function inkUnits(text) {
    const runs = text.match(/\d{1,2}:\d{2}|[\p{Script=Han}]+|[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*|[^\p{Script=Han}A-Za-z0-9]/gu) || [];
    return runs.flatMap(run => {
      if (!onlyHan.test(run)) return [run];
      if (!segmenter) return run.match(/.{1,3}/gu);
      const units = [];
      let buffer = "";
      for (const { segment } of segmenter.segment(run)) {
        for (const slice of segment.match(/.{1,3}/gu)) {
          if (buffer.length + slice.length > 3) {
            units.push(buffer);
            buffer = "";
          }
          buffer += slice;
        }
      }
      if (buffer) units.push(buffer);
      return units;
    });
  }

  function citation(number) {
    const button = make("button", "citation", "[" + number + "]");
    button.type = "button";
    button.dataset.citation = evidenceIds[number];
    button.setAttribute("aria-label", "定位出处，片段 " + evidenceIds[number]);
    button.setAttribute("aria-pressed", "false");
    return button;
  }

  class FluidStreamer {
    constructor(output, onUpdate = () => {}) {
      this.output = output;
      this.onUpdate = onUpdate;
      this.runId = 0;
    }

    cancel() {
      this.runId++;
      this.controller?.abort();
      this.controller = null;
      this.cursor?.remove();
      this.cursor = null;
      this.output.setAttribute("aria-busy", "false");
    }

    async start(paragraphs, { instant = reducedMotion.matches, signal, onMark } = {}) {
      if (signal?.aborted || closed.aborted) return false;
      this.cancel();
      const runId = this.runId;
      const controller = new AbortController();
      this.controller = controller;
      const interrupt = () => controller.abort();
      signal?.addEventListener("abort", interrupt, { once: true });
      this.output.replaceChildren();
      this.output.setAttribute("aria-busy", "true");
      const cursor = make("span", "ink-tail active");
      cursor.setAttribute("aria-hidden", "true");
      if (!instant) this.cursor = cursor;

      try {
        for (const text of paragraphs) {
          if (controller.signal.aborted || runId !== this.runId) return false;
          const line = make("p");
          this.output.append(line);
          let pendingMarks = [];
          let pendingTarget = "";
          for (const part of text.split(richParts).filter(Boolean)) {
            const marker = /^\[\[mark:([a-z0-9-]+):(highlight|circle):(amber|cobalt|jade)\]\]$/u.exec(part);
            if (marker) {
              pendingMarks.push({ id: marker[1], type: marker[2], tone: marker[3] });
              continue;
            }
            const locator = /^\[\[target:([a-z0-9-]+)\]\]$/u.exec(part);
            if (locator) {
              pendingTarget = locator[1];
              continue;
            }
            const ref = /^\[([1-3])\]$/.exec(part);
            if (ref) {
              line.append(citation(ref[1]));
              if (!instant) line.append(cursor);
              this.onUpdate();
              continue;
            }
            const bold = part.startsWith("**") && part.endsWith("**");
            const words = bold ? part.slice(2, -2) : part;
            const marks = pendingMarks;
            const anchor = marks.length && onMark ? make("button", "ink-anchor") : null;
            const container = anchor || (bold ? make("strong") : line);
            if (anchor) {
              anchor.type = "button";
              anchor.dataset.tone = marks[0].tone;
              anchor.setAttribute("aria-label", "定位沙盘圈注，" + words);
            }
            if (pendingTarget) container.id = pendingTarget;
            if (container !== line) line.append(container);
            pendingMarks = [];
            pendingTarget = "";
            let first = true;
            for (const token of inkUnits(words)) {
              container.append(instant ? document.createTextNode(token) : make("span", "ink-word", token));
              if (first && anchor) onMark(marks, anchor);
              first = false;
              if (instant) continue;
              line.append(cursor);
              this.onUpdate();
              const length = /[。！？!?]/u.test(token) ? 89 : /[，、；：,;]/u.test(token) ? 42 : 16;
              if (!await pause(length, controller.signal) || runId !== this.runId) return false;
            }
          }
        }
        if (runId !== this.runId || controller.signal.aborted) return false;
        cursor.classList.remove("active");
        if (!instant) setTimeout(() => cursor.remove(), 190);
        this.onUpdate();
        return true;
      } finally {
        signal?.removeEventListener("abort", interrupt);
        if (runId === this.runId) {
          this.output.setAttribute("aria-busy", "false");
          if (controller.signal.aborted) cursor.remove();
        }
      }
    }
  }

  let prismId = 0;
  class ThinkingPrism {
    constructor(brief) {
      this.node = make("div", "thinking is-active is-open");
      this.node.dataset.tone = brief.tone || "cool";
      this.toggle = make("button", "think-toggle");
      this.toggle.type = "button";
      this.toggle.disabled = true;
      this.toggle.setAttribute("aria-expanded", "true");
      const prism = make("span", "prism-point");
      const orb = make("img", "orb-image");
      orb.src = orbAsset;
      orb.alt = "";
      prism.append(orb);
      this.label = make("span", "", brief.headline || "思考与检索中");
      this.toggle.append(prism, this.label, icon("chevron", "think-chevron"));
      const body = make("div", "think-body");
      body.id = "thinking-steps-" + ++prismId;
      this.toggle.setAttribute("aria-controls", body.id);
      const clip = make("div", "think-clip");
      const list = make("ol", "think-steps");
      this.steps = brief.steps.map(step => make("li", "", step));
      list.append(...this.steps);
      clip.append(list);
      body.append(clip);
      this.node.append(this.toggle, body);
      this.toggle.addEventListener("click", () => this.setOpen(!this.node.classList.contains("is-open")));
    }

    setOpen(open) {
      clearTimeout(this.foldTimer);
      this.node.classList.toggle("is-open", open);
      this.node.classList.toggle("is-folding", !open && !reducedMotion.matches);
      this.toggle.setAttribute("aria-expanded", String(open));
      if (!open) this.foldTimer = setTimeout(() => this.node.classList.remove("is-folding"), 340);
    }

    async trace(brief, signal, onUpdate) {
      const started = performance.now();
      const interval = reducedMotion.matches ? 0 : 175;
      for (const [index, step] of this.steps.entries()) {
        if (index && !await pause(interval, signal)) return false;
        step.classList.add("is-revealed");
        onUpdate();
      }
      if (interval && !await pause(230, signal)) return false;
      if (signal.aborted) return false;
      const duration = (performance.now() - started) / 1000;
      this.finish(brief.summary + (interval ? " · " + duration.toFixed(2) + "s" : ""));
      return true;
    }

    finish(summary) {
      this.label.textContent = summary;
      this.toggle.disabled = false;
      this.node.classList.remove("is-active");
      this.setOpen(false);
    }
  }

  return { $, $$, make, icon, reducedMotion, compactLayout, clamp, pause, painted, LiquidSlider, FluidStreamer, ThinkingPrism };
}
