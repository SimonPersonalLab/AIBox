import { nodeCustomUrl, nodeKnowledgeUrl, nodeLlmUrl, nodeRetrieverUrl } from './assets.js';
import { createRagLifecycle } from './lifecycle.js';
import { createLabEngine, CORE_PAIRS, DEFAULT_CORPUS, RETRIEVAL, SCENARIOS } from './labEngine.js';
import { labMarkup } from './labMarkup.js';
import { BLANK_PROJECT_ID, CAMPUS_PROJECT_ID, readAgentProject, writeAgentProject } from './ragStudioState.js';

export function mountLabCanvas(root, { mode, handoff, focusTab, onCourse, onSubmit }) {
  const sandbox = mode === "sandbox";
  const lifetime = createRagLifecycle(root);
  const {
    requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, ResizeObserver,
    animate: playAnimation, listen, signal, dispose,
  } = lifetime;
  root.innerHTML = labMarkup(sandbox);

  const $ = (selector, parent = root) => parent.querySelector(selector);
  const $$ = (selector, parent = root) => [...parent.querySelectorAll(selector)];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const smallScreen = { get matches() { return root.clientWidth <= 880; } };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const icon = (name) => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  const sleep = (ms) => new Promise(resolve => {
    if (signal.aborted) { resolve(); return; }
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, motion.matches ? Math.min(ms, 30) : ms);
    signal.addEventListener("abort", finish, { once: true });
  });
  const assets = { knowledge: nodeKnowledgeUrl, lens: nodeRetrieverUrl, llm: nodeLlmUrl, custom: nodeCustomUrl };
  const asset = key => assets[key];
  const corpus = DEFAULT_CORPUS.map(doc => {
    const entry = handoff?.documents?.find(item => item?.id === doc.id && typeof item.text === "string" && item.text.trim());
    return entry ? { ...doc, title: typeof entry.title === "string" ? entry.title.slice(0, 90) : doc.title, text: entry.text.slice(0, 2200) } : doc;
  });
  const initialQuestion = typeof handoff?.question === "string" && handoff.question.trim() ? handoff.question.slice(0, 280) : SCENARIOS[0].question;
  const TONES = { blue: "#4b8ee7", mint: "#45ae9e", violet: "#8580e5" };
  const CUSTOM_ROLES = {
    knowledge: {
      label: "知识增强", field: "私有规则", name: "学姐补充贴士",
      text: "期末复习周三楼灯塔自习室每晚 22:30 起免费提供热咖啡，凭线上预约码在入口领取。",
      help: "写下规则、适用时段和条件。接入链路后，相关提问会带上自建知识出处。"
    },
    rewrite: {
      label: "前置改写", field: "改写规则", name: "方言口语规整",
      text: "补全「本校 2026 春季规定」",
      help: "可填写补充词，也可用“把「咋进」改为「如何入馆」”。"
    },
    output: {
      label: "输出加工", field: "加工指令", name: "结构化要点整理",
      text: "用温暖学姐口吻分点作答，并附一句加油语。",
      help: "可组合“分点”“学姐口吻”“保留证据”，或用“开头：…”指定一句话。"
    }
  };
  const NODE_INFO = {
    query: { title: "用户提问", image: "lens", tone: "blue", description: "为校园 Agent 提供本轮提问。也可以在实战试炼里换一道题。" },
    knowledge: { title: "校园手册", image: "knowledge", tone: "mint", description: "提供 2026 春季修订的校园条款。把手册接进输出链路，条款才能进入检索。" },
    chunk: { title: "文档切片", image: "knowledge", tone: "blue", description: "切片越短，通宵规则与预约条件越容易被拆开。重叠可保留片段边界附近的上下文。" },
    retrieve: { title: "语义检索", image: "lens", tone: "blue", description: "按相关度对条款排序。语义 Top-2 同时比较场景含义和词面，取回两条依据。" },
    generate: { title: "大模型生成", image: "llm", tone: "violet", description: "用检索片段组织回答，明确引用范围，并决定找不到依据时怎么答。" },
    output: { title: "溯源输出", image: "llm", tone: "mint", description: "输出答复及依据。在实战试炼中点击引用，可逐段核对原文。" },
    filter: { title: "旧公告过滤", image: "lens", tone: "mint", description: "按资料有效期剔除失效条款，让旧修缮公告退出检索上下文。" },
    rewrite: { title: "查询改写", image: "lens", tone: "blue", description: "把口语中的入馆、通宵与福利补齐为可检索的条件，并在运行回执中记录变化。" },
    guard: { title: "拒答守卫", image: "lens", tone: "mint", description: "最高匹配度低于阈值时拦截回答，避免把相近条款误作依据。" },
    verify: { title: "引用核验器", image: "llm", tone: "blue", description: "逐句核验来源。缺少出处的事实句会被排除，经核验的事实附带原文。" },
    custom: { title: "自定义节点", image: "custom", tone: "violet", description: "接入可运行链路后，节点会按所选角色注入规则、改写问题或加工回答。" }
  };
  const BASE_POS = {
    query: [0, 27], knowledge: [47, 248], chunk: [362, 4], retrieve: [732, 29],
    generate: [491, 240], output: [826, 220]
  };
  const BLANK_POS = { query: [0, 27], output: [44, 205] };
  const BASE_EDGES = [CORE_PAIRS[0], ["knowledge", "chunk"], ...CORE_PAIRS.slice(1)];
  const NODE_W = 246;
  const NODE_H = 134;
  const CORE_IDS = Object.keys(BASE_POS);
  const nodes = new Map();
  const edges = new Map();
  const edgeKey = (start, end) => start + ":" + end;
  let activeProject = CAMPUS_PROJECT_ID;
  let nextNodeId = 1;

  function nodeConfig(kind, saved = {}, courseStarter = false) {
    const text = (value, fallback, limit) => typeof value === "string" && value.trim() ? value.slice(0, limit) : fallback;
    switch (kind) {
      case "query": return { question: text(saved.question, initialQuestion, 280) };
      case "chunk": {
        const size = [30, 120, 300].includes(saved.size) ? saved.size : courseStarter ? 30 : 120;
        const overlap = Number.isInteger(saved.overlap) && saved.overlap >= 0 && saved.overlap <= 100 && saved.overlap < size
          ? saved.overlap : size === 120 ? 20 : 0;
        return { size, overlap };
      }
      case "retrieve": return { method: Object.hasOwn(RETRIEVAL, saved.method) ? saved.method : courseStarter ? "keyword" : "semantic" };
      case "generate": return {
        grounded: typeof saved.grounded === "boolean" ? saved.grounded : !courseStarter,
        cite: typeof saved.cite === "boolean" ? saved.cite : true,
        refuse: typeof saved.refuse === "boolean" ? saved.refuse : !courseStarter,
      };
      case "guard": return { threshold: Number.isFinite(saved.threshold) ? clamp(saved.threshold, 0, 1) : .72 };
      case "custom": {
        const role = Object.hasOwn(CUSTOM_ROLES, saved.role) ? saved.role : "knowledge";
        return {
          role, name: text(saved.name, CUSTOM_ROLES[role].name, 28), content: text(saved.content, CUSTOM_ROLES[role].text, 700),
          tone: Object.hasOwn(TONES, saved.tone) ? saved.tone : "violet",
        };
      }
      default: return {};
    }
  }

  function createNode(id, kind, x, y, config = {}) {
    const node = { id, kind, x, y, config, receipt: null, runStatus: "" };
    nodes.set(id, node);
    return node;
  }
  function storeEdge(start, end) {
    const edge = { id: edgeKey(start, end), start, end };
    edges.set(edge.id, edge);
    return edge;
  }

  const { reachable, sortGraph, planGraph, executeGraph } = createLabEngine(nodes, edges, corpus);

  function loadProject() {
    const blank = activeProject === BLANK_PROJECT_ID;
    const starter = blank ? BLANK_POS : BASE_POS;
    const snapshot = readAgentProject(activeProject);
    const savedNodes = snapshot?.nodes.filter(node => typeof node?.id === "string" && Object.hasOwn(NODE_INFO, node.kind) &&
      (CORE_IDS.includes(node.kind) ? node.id === node.kind : /^extra-\d+$/.test(node.id)) &&
      Number.isFinite(node.x) && Number.isFinite(node.y));
    if (savedNodes && ["query", "output"].every(id => savedNodes.some(node => node.id === id))) {
      for (const { id, kind, x, y, config } of savedNodes) createNode(id, kind, x, y, nodeConfig(kind, config ?? {}));
      for (const edge of snapshot.edges) {
        if (edge && !invalidLink(edge.start, edge.end)) storeEdge(edge.start, edge.end);
      }
      return true;
    }
    for (const [kind, [x, y]] of Object.entries(starter)) createNode(kind, kind, x, y, nodeConfig(kind, {}, !sandbox));
    if (!blank) {
      for (const [start, end] of BASE_EDGES) {
        if (sandbox || start !== "chunk" || end !== "retrieve") storeEdge(start, end);
      }
    }
    return false;
  }

  function saveProject() {
    writeAgentProject(activeProject, {
      nodes: [...nodes.values()].map(({ id, kind, x, y, config }) => ({ id, kind, x, y, config: { ...config } })),
      edges: [...edges.values()].map(({ start, end }) => ({ start, end })),
    });
  }

  class LiquidSlider {
    constructor(root, index, onChange) {
      this.root = root;
      this.buttons = $$("button", root);
      this.onChange = onChange;
      this.layers = ["liquid-ghost far", "liquid-ghost near", "liquid-thumb"].map(kind => {
        const layer = document.createElement("span");
        layer.className = "liquid-layer " + kind;
        layer.setAttribute("aria-hidden", "true");
        return layer;
      });
      root.prepend(...this.layers);
      this.frame = 0;
      this.velocity = [0, 0];
      this.trail = [];
      this.set(index, false, true);
      this.buttons.forEach((button, choice) => button.addEventListener("click", () => this.set(choice, true)));
      root.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const last = this.buttons.length - 1;
        const next = event.key === "Home" ? 0 : event.key === "End" ? last :
          (this.index + (event.key === "ArrowRight" ? 1 : last)) % this.buttons.length;
        this.buttons[next].focus();
        this.set(next, true);
      });
      new ResizeObserver(() => this.set(this.index, false, true)).observe(root);
    }
    set(index, notify = false, snap = false) {
      const change = index !== this.index;
      this.index = index;
      const button = this.buttons[index];
      this.buttons.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
      this.target = [button.offsetLeft, button.offsetWidth];
      if (snap || motion.matches || !this.position) {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.position = [...this.target];
        this.velocity = [0, 0];
        this.trail.length = 0;
        this.paint(0);
      } else if (!this.frame && change) {
        this.last = performance.now();
        this.frame = requestAnimationFrame(time => this.tick(time));
      }
      if (notify && change) this.onChange(index);
    }
    tick(time) {
      const elapsed = Math.min(.032, (time - this.last) / 1000);
      this.last = time;
      const count = Math.max(1, Math.ceil(elapsed / .006));
      for (let step = 0; step < count; step++) for (let axis = 0; axis < 2; axis++) {
        const acceleration = (this.target[axis] - this.position[axis]) * 490 - this.velocity[axis] * 40;
        this.velocity[axis] += acceleration * elapsed / count;
        this.position[axis] += this.velocity[axis] * elapsed / count;
      }
      const speed = Math.min(1, Math.abs(this.velocity[0]) / 420);
      this.trail.unshift([...this.position]);
      this.trail.length = Math.min(this.trail.length, 7);
      this.paint(speed);
      if (this.position.some((position, axis) => Math.abs(position - this.target[axis]) > .16 || Math.abs(this.velocity[axis]) > 2)) {
        this.frame = requestAnimationFrame(next => this.tick(next));
      } else this.set(this.index, false, true);
    }
    paint(speed) {
      const positions = [this.trail.at(-1) || this.position, this.trail[Math.min(2, this.trail.length - 1)] || this.position, this.position];
      this.layers.forEach((layer, index) => {
        const [x, width] = positions[index];
        layer.style.width = width + "px";
        layer.style.transform = "translate3d(" + x + "px,0,0) scaleX(" + (1 + speed * [.16, .12, .08][index]) + ")";
        if (index < 2) layer.style.opacity = String(speed * [.48, .64][index]);
      });
    }
  }

  const canvas = $("#canvas");
  const workbench = $("#workbench");
  const world = $("#world");
  const edgeLayer = $("#fibers");
  const svgDefs = $("#fiber-layer defs");
  const canvasNodes = $("#nodes");
  const gapPaths = $$("#gap-paths path");
  const draft = $("#draft-wire");
  const inspector = $("#inspector");
  const trial = $("#trial");
  const tutor = $("#tutor");
  const camera = { x: 0, y: 0, scale: 1 };
  let cameraFrame = 0;
  let layoutFrame = 0;
  let worldFrame = 0;
  let userMovedCamera = false;
  let selectedNode = null;
  let selectedEdge = null;
  let wire = null;
  let magnetic = null;
  let gesture = null;
  let spaceHeld = false;
  let guideMode = !sandbox;
  const activePulses = new Map();
  const wirePort = (id, direction) => nodes.get(id)?.element.querySelector('[data-direction="' + direction + '"]');
  const coordinates = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const worldPoint = (screen) => ({ x: (screen.x - camera.x) / camera.scale, y: (screen.y - camera.y) / camera.scale });
  const screenPoint = (point) => ({ x: camera.x + point.x * camera.scale, y: camera.y + point.y * camera.scale });
  const portPoint = (id, direction) => {
    const node = nodes.get(id);
    return { x: node.x + (direction === "out" ? NODE_W : 0), y: node.y + NODE_H / 2 };
  };
  const nodeName = (id) => {
    const node = nodes.get(id);
    return node?.config.name || NODE_INFO[node?.kind]?.title || "";
  };
  const nodeTone = (node) => node.config.tone || NODE_INFO[node.kind].tone;
  const canRemove = id => !["query", "output"].includes(id) && (sandbox || !CORE_IDS.includes(id));
  const svg = (name, attrs = {}) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    return element;
  };

  function summaryFor(node) {
    const config = node.config;
    switch (node.kind) {
      case "query": return [config.question.split(/[？?]/)[0], "校园问答 · 文本输入"];
      case "knowledge": return ["2026 春季修订", corpus.length + " 份校园条款"];
      case "chunk": return [config.size + " 字 · 重叠 " + config.overlap + " 字", config.size === 30 ? "片段过碎 · 易丢预约条件" : "保留规则和适用条件"];
      case "retrieve": return [RETRIEVAL[config.method], config.method === "semantic" ? "按语义相关度排序" : config.method === "archive" ? "旧公告参与召回" :
        reachable("chunk").has("retrieve") ? "仅按词面排序" : "等待切片 · 仅按词面"];
      case "generate": return [config.grounded ? "仅依据检索片段" : "开放生成 · 等待约束", (config.cite ? "引用已开启" : "自由输出") + (config.refuse ? " · 无依据拒答" : " · 待设拒答")];
      case "output": return ["校园答复 · 逐条溯源", "在实战试炼核对原文"];
      case "filter": return ["保留现行条款", "剔除 2024 修缮旧公告"];
      case "rewrite": return ["补齐场景与入馆条件", "保留提问原意"];
      case "guard": return ["相似度阈值 " + config.threshold.toFixed(2), "低于阈值自动拒答"];
      case "verify": return ["逐句校对原文", "保留可核对的事实句"];
      case "custom": return [CUSTOM_ROLES[config.role].label, config.content];
    }
  }
  function addNodeElement(node, animate = false) {
    const element = document.createElement("article");
    element.className = "node";
    element.dataset.node = node.id;
    element.tabIndex = 0;
    element.setAttribute("role", "group");
    const ports = ["in", "out"].filter(direction => node.kind !== (direction === "in" ? "query" : "output"));
    element.innerHTML = '<div class="node-head"><span class="node-icon"><img alt="" width="34" height="34" draggable="false" src="' +
      asset(NODE_INFO[node.kind].image) + '"></span><h3 class="node-name"></h3><span class="node-state" role="img"></span></div>' +
      '<div class="node-config"><span></span><span></span></div><div class="node-receipt" hidden></div>' +
      ports.map(direction => '<button class="port" type="button" data-direction="' + direction + '"></button>').join("");
    element.addEventListener("keydown", event => {
      if (event.target !== element || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      openInspector(node.id);
    });
    element.addEventListener("click", event => {
      if (event.detail === 0 && !event.target.closest(".port")) openInspector(node.id);
    });
    for (const port of $$(".port", element)) {
      port.addEventListener("click", event => {
        if (event.detail === 0) choosePort(node.id, port.dataset.direction);
      });
    }
    node.element = element;
    canvasNodes.append(element);
    updateNode(node);
    if (animate && !motion.matches) playAnimation(element, [{ opacity: 0, scale: .92 }, { opacity: 1, scale: 1 }], { duration: 350, easing: "cubic-bezier(.2,.75,.2,1)" });
  }
  function pending(node) {
    if (node.kind === "chunk") return node.config.size === 30;
    if (node.kind === "retrieve") return !reachable("chunk").has("retrieve") || node.config.method !== "semantic";
    if (node.kind === "generate") return !Object.values(node.config).every(Boolean);
    return canRemove(node.id) && ![...edges.values()].some(edge => edge.start === node.id || edge.end === node.id);
  }
  function updateNode(node) {
    const element = node.element;
    const name = nodeName(node.id);
    const state = node.runStatus || (pending(node) ? "pending" : "ready");
    element.dataset.tone = nodeTone(node);
    element.dataset.status = state;
    element.setAttribute("aria-label", name + "节点，按回车检视");
    $(".node-name", element).textContent = name;
    const badge = $(".node-state", element);
    badge.title = { pending: "待配置", ready: "就绪", running: "运行中" }[state];
    badge.setAttribute("aria-label", badge.title);
    const [line1, line2] = $$(".node-config span", element);
    const [first, second] = summaryFor(node);
    line1.textContent = line1.title = first;
    line2.textContent = line2.title = second;
    const receipt = $(".node-receipt", element);
    receipt.hidden = !node.receipt;
    if (node.receipt) {
      receipt.textContent = node.receipt.short;
      receipt.title = node.receipt.detail;
      receipt.dataset.tone = node.receipt.tone;
    }
    const incoming = [...edges.values()].some(edge => edge.end === node.id);
    const outgoing = [...edges.values()].some(edge => edge.start === node.id);
    element.classList.toggle("sleeping", node.kind === "knowledge" && !outgoing);
    for (const port of $$(".port", element)) {
      const isInput = port.dataset.direction === "in";
      port.classList.toggle("is-wired", isInput ? incoming : outgoing);
      port.setAttribute("aria-label", name + (isInput ? " 输入端口" : " 输出端口"));
      port.title = name + (isInput ? " · 输入" : " · 输出，拖动连线");
    }
  }
  function makeEdgeElement(edge) {
    const gradient = svg("linearGradient", { id: "fiber-" + edge.id.replace(":", "-"), gradientUnits: "userSpaceOnUse" });
    const first = svg("stop", { offset: "0%" });
    const last = svg("stop", { offset: "100%" });
    gradient.append(first, last);
    svgDefs.append(gradient);
    const color = "url(#" + gradient.id + ")";
    const group = svg("g", { class: "fiber-edge" });
    const halo = svg("path", { class: "fiber-glow", stroke: color });
    const core = svg("path", { class: "fiber-core", stroke: color });
    const glint = svg("path", { class: "fiber-glint" });
    const hit = svg("path", { class: "fiber-hit", tabindex: "0", role: "button" });
    const bead = svg("circle", { class: "fiber-idle", r: "2.4", "aria-hidden": "true" });
    hit.addEventListener("click", event => {
      event.stopPropagation();
      pickEdge(edge.id);
    });
    hit.addEventListener("keydown", event => {
      if (!["Enter", " ", "Delete"].includes(event.key)) return;
      event.preventDefault();
      pickEdge(edge.id);
      if (event.key === "Delete") disconnectSelected();
      else $("#disconnect").focus();
    });
    group.append(halo, core, glint, bead, hit);
    edgeLayer.append(group);
    Object.assign(edge, { group, paths: [halo, core, glint, hit], hit, core, bead, gradient, first, last, length: 0 });
    labelEdge(edge);
    paintEdge(edge);
  }
  function labelEdge(edge) {
    edge.hit.setAttribute("aria-label", nodeName(edge.start) + " 到 " + nodeName(edge.end) + "的连线");
    edge.first.setAttribute("stop-color", TONES[nodeTone(nodes.get(edge.start))]);
    edge.last.setAttribute("stop-color", TONES[nodeTone(nodes.get(edge.end))]);
  }
  function curve(start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const control = dx >= 0 ? clamp(dx * .53, 26, 154) : clamp(-dx * .22 + Math.abs(dy) * .2, 42, 132);
    const lift = Math.abs(dy) < 18 ? 11 : 0;
    return "M" + start.x + " " + start.y + " C" + (start.x + control) + " " + (start.y - lift) + " " +
      (end.x - control) + " " + (end.y + lift) + " " + end.x + " " + end.y;
  }
  function paintEdge(edge) {
    const start = portPoint(edge.start, "out");
    const end = portPoint(edge.end, "in");
    const path = curve(start, end);
    if (path !== edge.path) {
      edge.path = path;
      for (const part of edge.paths) part.setAttribute("d", path);
      for (const [key, value] of Object.entries({ x1: start.x, y1: start.y, x2: end.x, y2: end.y })) edge.gradient.setAttribute(key, value);
      edge.length = edge.core.getTotalLength();
    }
    if (selectedEdge === edge.id) {
      const middle = edge.core.getPointAtLength(edge.length / 2);
      $("#disconnect").style.transform = "translate(" + middle.x + "px," + middle.y + "px)";
    }
  }
  function paintGap() {
    const missing = !sandbox && nodes.has("chunk") && nodes.has("retrieve") && !reachable("chunk").has("retrieve");
    const begin = missing ? portPoint("chunk", "out") : null;
    const end = missing ? portPoint("retrieve", "in") : null;
    const visible = missing && end.x - begin.x > 92 && Math.abs(end.y - begin.y) < 120;
    $("#gap-badge").hidden = !visible;
    $("#gap-paths").setAttribute("visibility", visible ? "visible" : "hidden");
    if (!visible) return;
    const leg = (end.x - begin.x - 90) / 2;
    const dy = (end.y - begin.y) * .2;
    const smallCurve = (pt, direction) => "M" + pt.x + " " + pt.y + " c" + (leg * direction * .36) + " 0 " +
      (leg * direction * .68) + " " + (direction * dy * .64) + " " + (leg * direction) + " " + (direction * dy);
    gapPaths[0].setAttribute("d", smallCurve(begin, 1));
    gapPaths[1].setAttribute("d", smallCurve(end, -1));
    $("#gap-badge").style.transform = "translate(" + ((begin.x + end.x) / 2) + "px," + ((begin.y + end.y) / 2) + "px)";
  }
  function paintDraft() {
    draft.setAttribute("visibility", wire ? "visible" : "hidden");
    if (!wire) return;
    const begin = portPoint(wire.start, "out");
    const target = magnetic ? portPoint(magnetic, "in") : wire.screen ? worldPoint(wire.screen) : { x: begin.x + 38, y: begin.y + 5 };
    const path = curve(begin, target);
    for (const shape of $$("path", draft)) shape.setAttribute("d", path);
  }
  function drawWorld() {
    worldFrame = 0;
    world.style.transform = "translate3d(" + camera.x + "px," + camera.y + "px,0) scale(" + camera.scale + ")";
    const dots = $("#dot-field");
    const spacing = 28 * camera.scale;
    const radius = .8 * camera.scale;
    dots.style.backgroundImage = "radial-gradient(circle at " + radius + "px " + radius + "px, var(--lab-dot-color, rgba(255,255,255,.1)) " +
      Math.max(.27, radius - .16) + "px, transparent " + (radius + .22) + "px)";
    dots.style.backgroundSize = spacing + "px " + spacing + "px";
    dots.style.backgroundPosition = (camera.x % spacing) + "px " + (camera.y % spacing) + "px";
    $("#zoom-value").value = Math.round(camera.scale * 100) + "%";
    for (const node of nodes.values()) node.element.style.transform = "translate3d(" + node.x + "px," + node.y + "px,0)";
    for (const edge of edges.values()) paintEdge(edge);
    paintGap();
    paintDraft();
    annotator.paint();
  }
  function scheduleWorld() {
    if (!worldFrame) worldFrame = requestAnimationFrame(drawWorld);
  }
  function transportLights(now) {
    let index = 0;
    for (const edge of edges.values()) {
      if (!edge.length) continue;
      const progress = motion.matches ? .46 : (now / 4400 + index++ * .19) % 1;
      const point = edge.core.getPointAtLength(edge.length * progress);
      edge.bead.setAttribute("cx", point.x);
      edge.bead.setAttribute("cy", point.y);
    }
    for (const pulse of activePulses.values()) {
      const { edge } = pulse;
      const progress = clamp((now - pulse.start) / pulse.duration, 0, 1);
      if (!edge.group.isConnected || progress === 1 || pulse.signal?.aborted) {
        pulse.group.remove();
        activePulses.delete(pulse.group);
        pulse.finish();
        continue;
      }
      if (!edge.length) continue;
      const length = edge.length * (.08 * progress + .92 * (progress * progress * (3 - 2 * progress)));
      const head = edge.core.getPointAtLength(length);
      const tailPoints = [27, 17, 8, 0].map(offset => edge.core.getPointAtLength(Math.max(0, length - offset)));
      const [a, b, c, d] = tailPoints;
      pulse.tail.setAttribute("d", "M" + a.x + " " + a.y + " C" + b.x + " " + b.y + " " + c.x + " " + c.y + " " + d.x + " " + d.y);
      pulse.head.setAttribute("cx", head.x);
      pulse.head.setAttribute("cy", head.y);
      pulse.halo.setAttribute("cx", head.x);
      pulse.halo.setAttribute("cy", head.y);
    }
    requestAnimationFrame(transportLights);
  }
  function pulseEdge(edge, signal) {
    if (motion.matches) return sleep(65);
    const group = svg("g", { "aria-hidden": "true" });
    const tail = svg("path", { stroke: "#82c9ff", "stroke-width": "3", opacity: ".75" });
    const halo = svg("circle", { class: "pulse-halo", r: "7" });
    const head = svg("circle", { class: "pulse-head", r: "3.7" });
    group.append(tail, halo, head);
    edge.group.append(group);
    return new Promise(finish => activePulses.set(group, {
      edge, signal, group, tail, halo, head, finish, start: performance.now(), duration: clamp(edge.length * 1.08, 200, 480)
    }));
  }

  function displayBox(reservePanel = true) {
    const bounds = canvas.getBoundingClientRect();
    const drawer = reservePanel && !smallScreen.matches && $(".drawer.is-open");
    const available = bounds.width - (drawer ? drawer.offsetWidth + 26 : 0);
    const top = $(".canvas-heading").getBoundingClientRect().bottom - bounds.top + 27;
    const bottom = Math.max(top + 90, $("#canvas-tools").getBoundingClientRect().top - bounds.top - 13);
    return { x: available * .5, y: (top + bottom) / 2, width: Math.max(170, available - (smallScreen.matches ? 26 : 74)), height: bottom - top };
  }
  function fitTarget(box, positions, maxScale = 1) {
    const x1 = Math.min(...positions.map(pos => pos.x));
    const y1 = Math.min(...positions.map(pos => pos.y));
    const x2 = Math.max(...positions.map(pos => pos.x + pos.w));
    const y2 = Math.max(...positions.map(pos => pos.y + pos.h));
    const scale = clamp(Math.min(box.width / Math.max(1, x2 - x1), box.height / Math.max(1, y2 - y1), maxScale), .55, 1.6);
    return { x: box.x - (x1 + x2) * scale / 2, y: box.y - (y1 + y2) * scale / 2, scale };
  }
  function nodeBounds(node) { return { x: node.x, y: node.y, w: NODE_W, h: NODE_H }; }
  function moveCamera(target, duration = 430) {
    cancelAnimationFrame(cameraFrame);
    cameraFrame = 0;
    if (motion.matches || !duration) {
      Object.assign(camera, target);
      scheduleWorld();
      return;
    }
    const start = { ...camera };
    const began = performance.now();
    const animate = now => {
      const p = clamp((now - began) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      for (const key of ["x", "y", "scale"]) camera[key] = start[key] + (target[key] - start[key]) * eased;
      scheduleWorld();
      cameraFrame = p < 1 ? requestAnimationFrame(animate) : 0;
    };
    cameraFrame = requestAnimationFrame(animate);
  }
  function fitCamera(duration = 430) {
    moveCamera(fitTarget(displayBox(), [...nodes.values()].map(nodeBounds)), duration);
  }
  function zoomAt(ratio, screen, duration = 140) {
    userMovedCamera = true;
    const focus = worldPoint(screen);
    const scale = clamp(camera.scale * ratio, .55, 1.6);
    moveCamera({ scale, x: screen.x - focus.x * scale, y: screen.y - focus.y * scale }, duration);
  }
  function focusCue(cue, duration = 420) {
    if (!cue) return;
    userMovedCamera = true;
    const targets = (cue.focusTargets ?? cue.targets).filter(target => nodes.has(target.id));
    if (!targets.length) return;
    const positions = targets.map(target => {
      if (!target.port) return nodeBounds(nodes.get(target.id));
      const point = portPoint(target.id, target.port);
      return { x: point.x - 30, y: point.y - 36, w: 60, h: 72 };
    });
    moveCamera(fitTarget(displayBox(), positions, smallScreen.matches ? 1 : Math.max(.98, Math.min(camera.scale, 1.12))), duration);
  }
  function defaultCamera() {
    if (smallScreen.matches && (!sandbox || nodes.size > 2)) {
      focusCue((!sandbox && stepCue(currentStep)) || { targets: [{ id: "query" }] }, 0);
    } else {
      fitCamera(0);
    }
    userMovedCamera = false;
  }
  function arrangeNodes() {
    const starter = activeProject === BLANK_PROJECT_ID ? BLANK_POS : BASE_POS;
    const positions = new Map(Object.entries(starter).filter(([id]) => nodes.has(id)));
    if (positions.size !== nodes.size || [...edges.values()].some(edge => !BASE_EDGES.some(pair => edge.id === edgeKey(...pair)))) {
      const { sorted, edges: links } = sortGraph(new Set(nodes.keys()));
      const columns = new Map();
      const levels = new Map();
      for (const id of sorted) {
        if (!links.some(edge => edge.start === id || edge.end === id)) continue;
        const level = Math.max(0, ...links.filter(edge => edge.end === id).map(edge => 1 + levels.get(edge.start)));
        const group = columns.get(level) || [];
        levels.set(id, level);
        group.push(id);
        columns.set(level, group);
      }
      positions.clear();
      const deepest = Math.max(0, ...columns.keys());
      const rowCount = Math.max(1, ...[...columns.values()].map(group => group.length));
      for (const [level, group] of columns) group.forEach((id, row) => {
        positions.set(id, [level * 324, (row + (rowCount - group.length) / 2) * 174 + (level % 2) * 27]);
      });
      sorted.filter(id => !positions.has(id)).forEach((id, index) => {
        positions.set(id, [(index % (deepest + 1)) * 324, (rowCount + Math.floor(index / (deepest + 1))) * 174 + 48]);
      });
    }
    const before = new Map([...nodes].map(([id, node]) => [id, [node.x, node.y]]));
    const destination = [...positions.values()].map(([x, y]) => ({ x, y, w: NODE_W, h: NODE_H }));
    cancelAnimationFrame(layoutFrame);
    userMovedCamera = true;
    moveCamera(fitTarget(displayBox(), destination), 540);
    const began = performance.now();
    const animate = now => {
      const p = motion.matches ? 1 : clamp((now - began) / 540, 0, 1);
      const ease = p === 1 ? 1 : (1 - (1 + 7 * p) * Math.exp(-7 * p)) / (1 - 8 * Math.exp(-7));
      for (const [id, node] of nodes) {
        if (!positions.has(id)) continue;
        const [x, y] = before.get(id);
        const [tx, ty] = positions.get(id);
        node.x = x + (tx - x) * ease;
        node.y = y + (ty - y) * ease;
      }
      scheduleWorld();
      if (p === 1) saveProject();
      layoutFrame = p < 1 ? requestAnimationFrame(animate) : 0;
    };
    layoutFrame = requestAnimationFrame(animate);
  }

  class TutorAnnotator {
    constructor() {
      this.element = $("#annotation");
      this.svg = $("#annotation-svg");
      this.groups = $$("#annotation-svg g");
      this.label = $("#annotation-label");
    }
    show(cue) {
      this.cue = cue;
      this.element.hidden = !cue;
      this.element.classList.remove("is-drawing");
      if (!cue) return;
      while (this.groups.length < cue.targets.length) {
        const group = this.groups[0].cloneNode(true);
        this.svg.append(group);
        this.groups.push(group);
      }
      const palette = { blue: ["#347df6", "#194fbc"], mint: ["#249b8a", "#086b59"], amber: ["#c48736", "#854d11"] };
      const [ink, text] = palette[cue.tone || "blue"];
      this.element.style.setProperty("--annotation", ink);
      this.element.style.setProperty("--annotation-text", text);
      $("span", this.label).textContent = "导师指引 · " + cue.label;
      this.paint();
      void this.element.offsetWidth;
      this.element.classList.add("is-drawing");
    }
    bounds(target) {
      const node = nodes.get(target.id);
      if (!node) return null;
      if (target.port) {
        const p = screenPoint(portPoint(node.id, target.port));
        const radius = Math.max(14, 18 * camera.scale);
        return { x: p.x - radius, y: p.y - radius, w: radius * 2, h: radius * 2 };
      }
      const item = screenPoint(node);
      return { ...item, w: NODE_W * camera.scale, h: NODE_H * camera.scale };
    }
    paint() {
      if (!this.cue) return;
      const bounds = this.cue.targets.map(target => this.bounds(target));
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const usable = bounds.filter(rect => rect && rect.x + rect.w > 0 && rect.x < width && rect.y + rect.h > 0 && rect.y < height);
      this.groups.forEach((group, index) => {
        const rect = bounds[index];
        group.style.display = rect ? "" : "none";
        if (!rect) return;
        const { x, y, w, h } = rect;
        const padX = Math.min(13, w * .19);
        const padY = Math.min(11, h * .19);
        const left = x - padX, right = x + w + padX, top = y - padY, bottom = y + h + padY;
        const cx = x + w / 2, cy = y + h / 2;
        const r = Math.min(26, (bottom - top) * .38);
        const path = "M" + (cx - r * .55) + " " + (top + 1) +
          " C" + (right - r) + " " + (top - 5) + " " + (right + 3) + " " + (top + r * .54) + " " + (right + 1) + " " + (cy - 2) +
          " C" + (right + 3) + " " + (bottom - r * .4) + " " + (right - r) + " " + (bottom + 4) + " " + cx + " " + (bottom + 2) +
          " C" + (left + r * .46) + " " + (bottom + 4) + " " + (left - 2) + " " + (bottom - r * .22) + " " + left + " " + (cy + 3) +
          " C" + (left - 2) + " " + (top + r * .39) + " " + (left + r * .6) + " " + (top - 3) + " " + (cx + r * .28) + " " + top;
        for (const line of $$("path", group)) line.setAttribute("d", path);
      });
      this.label.hidden = !usable.length;
      if (usable.length) {
        const rect = usable[0];
        const labelWidth = this.label.offsetWidth;
        const minTop = $(".canvas-heading").getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 7;
        const showAbove = rect.y - 44 > minTop;
        const x = clamp(rect.x + rect.w * .25, 8, width - labelWidth - 8);
        const y = clamp(showAbove ? rect.y - 45 : rect.y + rect.h + 13, minTop, height - 41);
        this.label.style.left = x + "px";
        this.label.style.top = y + "px";
      }
    }
  }
  const annotator = new TutorAnnotator();

  const LESSONS = [
    {
      short: "修复文档切片", title: "让规则和适用条件留在一起",
      knowledge: "切块太碎会把「22:00 前线上预约」和通宵规则切散。保留语义完整与适度重叠，是 RAG 的第一道防线。",
      copy: "先打开**文档切片**，把 30 字改为 **120 字**，重叠设为 **20 字**，再应用设置。让通宵规则和 22:00 前预约留在同一段。",
      cue: { targets: [{ id: "chunk" }], label: "把切块调为 120 字", tone: "blue" }
    },
    {
      short: "接通语义检索", title: "让检索找到适用场景",
      knowledge: "语义检索理解「期末周」的场景含义，能召回包含通宵规则的条款。清洗旧公告可以防止过期规则进入上下文。",
      copy: "从**文档切片**右侧的端口拖到**语义检索**左侧，再把召回方式切成 **语义 Top-2**。接入旧公告过滤，还能排除过期规则。",
      cue: { targets: [{ id: "chunk", port: "out" }, { id: "retrieve", port: "in" }], label: "拖线连接到这里", tone: "blue" }
    },
    {
      short: "强化生成约束", title: "用系统提示词约束回答",
      knowledge: "检索把适用的资料交给模型。系统提示词约束它只依据片段作答、交代出处，并在依据不足时明确拒答。",
      copy: "打开**大模型生成**，开启仅据片段作答、标明 **[1]** 和无依据拒答。也可以加一颗自定义节点，写入自己的校内规则。",
      cue: { targets: [{ id: "generate" }], label: "开启三项生成约束", tone: "blue" }
    },
    {
      short: "运行实战试炼", title: "用三类提问验收",
      knowledge: "用核心题检查引用和预约条件，用越界题检查拒答，用口语题检查改写与召回。答完可以对照原文与逐节点回执。",
      copy: "点击 **运行测试**。观察光珠流过整条链路，核对预约条件有没有留下，以及 Agent 能否拒答手册没有收录的收费问题。",
      cue: { targets: [{ id: "output" }], label: "在这里汇集回答和出处", tone: "mint" }
    }
  ];
  const QUICK_ASKS = ["为什么我的测试还答错了？", "重叠 20 字有什么用？", "自建知识怎么生效？"];
  let currentStep = 0;
  let lastCue = sandbox ? null : LESSONS[0].cue;
  let tutorVersion = 0;
  let tutorTimer = 0;
  let feedbackVersion = 0;
  let evaluation = null;
  let lastResult = null;
  let running = null;

  function stepFlags() {
    const chunk = nodes.get("chunk")?.config;
    const generate = nodes.get("generate")?.config;
    return [chunk?.size === 120 && chunk.overlap === 20,
      reachable("chunk").has("retrieve") && nodes.get("retrieve")?.config.method === "semantic",
      Boolean(generate?.grounded && generate.cite && generate.refuse), Boolean(evaluation?.every(Boolean))];
  }
  function renderProgress() {
    if (sandbox) return;
    const flags = stepFlags();
    for (const button of $$(".step")) {
      const index = Number(button.dataset.step);
      button.dataset.done = String(flags[index]);
      if (index === currentStep) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      button.setAttribute("aria-label", "第 " + (index + 1) + " 步 " + $("span:last-child", button).textContent + (flags[index] ? "，已完成" : ""));
    }
    const lesson = LESSONS[currentStep];
    $("#tutor-step").textContent = lesson.short;
    $("#concept-title").textContent = lesson.title;
    $("#concept-text").textContent = lesson.knowledge;
  }
  function stepCue(index) {
    if (index === 1 && reachable("chunk").has("retrieve")) {
      return { targets: [{ id: "retrieve" }], label: "选择语义 Top-2", tone: "blue" };
    }
    const cue = LESSONS[index].cue;
    const targets = cue.targets.filter(target => nodes.has(target.id));
    return targets.length ? { ...cue, targets } : null;
  }
  function lessonCopy(index) {
    const missing = LESSONS[index].cue.targets.find(target => !nodes.has(target.id));
    if (missing) return "先从顶部积木托盘加入**" + NODE_INFO[missing.id].title + "**，再配置参数并接通上下游端口。";
    if (index === 1 && reachable("chunk").has("retrieve")) return "光纤已接通。点开**语义检索**，将召回方式设为 **语义 Top-2**，用期末场景找回适用条款。";
    return LESSONS[index].copy;
  }
  function speak(copy, cue = null, { delay = 340, force = false, instant = false } = {}) {
    clearTimeout(tutorTimer);
    const turn = ++tutorVersion;
    if (cue) lastCue = cue;
    tutor.dataset.phase = instant ? "idle" : "thinking";
    const response = $("#tutor-response");
    const start = () => {
      if (turn !== tutorVersion) return;
      if (cue && (guideMode || force)) annotator.show(cue);
      const parts = copy.split("**").map((text, index) => ({ text, highlight: index % 2 === 1 }));
      const contents = parts.map(part => {
        const element = document.createElement(part.highlight ? "mark" : "span");
        return { ...part, chars: Array.from(part.text), element };
      });
      response.replaceChildren(...contents.map(part => part.element));
      response.scrollTop = 0;
      tutor.dataset.phase = instant || motion.matches ? "idle" : "speaking";
      const began = performance.now();
      const stream = now => {
        if (turn !== tutorVersion) return;
        let remaining = instant || motion.matches ? Infinity : 2 + Math.floor((now - began) / 11);
        let complete = true;
        for (const part of contents) {
          const count = Math.min(remaining, part.chars.length);
          part.element.textContent = part.chars.slice(0, count).join("");
          remaining -= count;
          if (count < part.chars.length) complete = false;
        }
        if (!complete) requestAnimationFrame(stream);
        else {
          tutor.dataset.phase = "idle";
          $("#tutor-live").textContent = parts.map(part => part.text).join("");
        }
      };
      stream(began);
    };
    if (instant || !delay) start();
    else tutorTimer = setTimeout(start, motion.matches ? Math.min(delay, 35) : delay);
  }
  function selectStep(index) {
    currentStep = index;
    renderProgress();
    setDrawer(inspector, false);
    setDrawer(trial, false);
    expandTutor(null);
    const cue = stepCue(index);
    focusCue(cue);
    speak(lessonCopy(index), cue, { delay: 120, force: true });
  }
  function afterEdit(prefix, fallback = null) {
    if (sandbox) {
      speak(prefix);
      return;
    }
    const flags = stepFlags();
    if (guideMode && flags[currentStep]) {
      const next = flags.indexOf(false);
      if (next >= 0) {
        currentStep = next;
        renderProgress();
        const cue = stepCue(next);
        speak(prefix + " " + lessonCopy(next), cue);
        return;
      }
    }
    renderProgress();
    speak(prefix, fallback || stepCue(currentStep));
  }
  function expandTutor(kind) {
    for (const key of sandbox ? ["ask"] : ["concept", "ask"]) {
      const panel = $("#" + key + "-panel");
      const open = key === kind;
      panel.classList.toggle("is-open", open);
      panel.inert = !open;
      $("#" + key + "-toggle").setAttribute("aria-expanded", String(open));
    }
    if (kind === "ask") $("#ask-input").focus({ preventScroll: true });
  }
  function diagnoseCanvas(graph = planGraph()) {
    const active = new Set(graph.sorted);
    const slice = nodes.get("chunk")?.config;
    const retrieval = nodes.get("retrieve")?.config;
    const generation = nodes.get("generate")?.config;
    const cueFor = (id, label) => ({ targets: [{ id }], label, tone: "amber" });
    const basics = ["knowledge", "chunk", "retrieve", "generate"];
    const names = ids => ids.map(id => nodeName(id) || NODE_INFO[id].title).join("、");
    const issues = [];

    if (!graph.complete) {
      const missing = basics.filter(id => !nodes.has(id));
      const [start, end] = graph.gap;
      const cue = gapCue(graph.gap);
      issues.push(missing.length
        ? ["提问还没连到溯源输出。先加入**" + names(missing) + "**，再接通提问到输出的链路", { ...cue, label: "加入并连接基础积木" }]
        : ["**" + nodeName(start) + " → " + nodeName(end) + "** 断开了，把输出端口接到下游输入端口", cue]);
    } else {
      const missing = basics.filter(id => !active.has(id));
      if (missing.length) {
        issues.push(["把**" + names(missing) + "**接入输出链路，让检索和生成拿到适用条款",
          cueFor(missing.find(id => nodes.has(id)) || "output", "补齐 RAG 链路")]);
      } else {
        const routes = [["knowledge", "chunk"], ["chunk", "retrieve"], ["retrieve", "generate"]];
        const outOfOrder = routes.find(([start, end]) => !reachable(start).has(end));
        if (outOfOrder) issues.push(["让**" + nodeName(outOfOrder[0]) + " → " + nodeName(outOfOrder[1]) +
          "**按顺序传递数据", gapCue(outOfOrder)]);
      }
    }
    if (slice?.size === 30) issues.push(["**30 字切片**容易拆散预约条件，试试 120 字切片、重叠 20 字", cueFor("chunk", "调整切片长度")]);
    else if (slice && slice.overlap < 20) issues.push(["将 **" + slice.overlap + " 字重叠**调为 20 字，给片段边界留出上下文", cueFor("chunk", "调整切片重叠")]);
    if (retrieval && retrieval.method !== "semantic") issues.push(["将 **" + RETRIEVAL[retrieval.method] +
      "**切为语义 Top-2 以召回完整的期末规则", cueFor("retrieve", "调整召回方式")]);
    const guarded = (active.has("generate") && (generation.grounded || generation.refuse)) || graph.sorted.some(id => {
      const { kind, config } = nodes.get(id);
      return kind === "guard" || kind === "verify" ||
        (kind === "custom" && config.role === "output" && /保留证据|只用依据|无依据|拒答|事实核验/.test(config.content));
    });
    if (!guarded && (generation || graph.complete)) issues.push(["**缺少拒答约束**，在生成节点开启无依据拒答，或接入拒答守卫",
      cueFor(generation ? "generate" : "output", "补上拒答约束")]);
    const unused = [...nodes.keys()].filter(id => !active.has(id) && id !== "output");
    if (unused.length && graph.complete) issues.push(["**" + unused.map(nodeName).join("、") + "**还没接入运行链路，接到相关步骤的上下游端口",
      { targets: unused.map(id => ({ id })), label: "接入闲置节点", tone: "amber" }]);

    if (issues.length) {
      const copy = issues.map(([message]) => message).join("。") + "。";
      const cue = issues[0][1];
      if (!sandbox) return [copy, cue];
      const targets = issues.flatMap(([, issue]) => issue.targets);
      const uniqueTargets = new Map(targets.map(target => [target.id + ":" + (target.port ?? ""), target]));
      return [copy, { ...cue, targets: [...uniqueTargets.values()], focusTargets: cue.targets }];
    }
    if (lastResult && !evaluation?.every(Boolean)) return ["链路与推荐参数已经接通。打开**节点运行回执**，核对预约片段是否被召回，以及拒答是否触发。", sandbox ? null : stepCue(3)];
    if (sandbox) {
      const activeKinds = new Set(graph.sorted.map(id => nodes.get(id).kind));
      const idea = !activeKinds.has("rewrite") ? "加入**查询改写**，观察口语提问如何补齐入馆条件。"
        : !activeKinds.has("verify") ? "接入**引用核验器**，逐句检查出处。"
          : "添加一条**自建校园规则**，测试何时会带出自建知识引用。";
      return ["**链路健康**。切片、检索和拒答约束已接通。" + idea, null];
    }
    return ["链路已可运行。可在实战试炼换一道题，核对条款、预约与拒答。", stepCue(3)];
  }

  function diagnose(question) {
    const graph = planGraph();
    const slice = nodes.get("chunk")?.config;
    const generation = nodes.get("generate")?.config;
    const active = graph.sorted.map(id => nodes.get(id));
    const custom = [...nodes.values()].filter(node => node.kind === "custom");
    const joined = custom.filter(node => graph.sorted.includes(node.id));
    if (/自建|自定义|工坊/.test(question)) {
      return [
        custom.length ? "画布有 **" + custom.length + " 颗自定义节点**，其中 " + joined.length + " 颗进入" + (graph.complete ? "输出链路。" : "当前可运行链路。") +
          " 知识增强要与提问相关，才能带出 **[自建知识]**。前置改写和输出加工的变化可在运行回执里核对。"
          : "点开**自定义节点**，写下完整的自建规则。把新节点连进主链路，相关问题就会带上 **[自建知识]** 引用。",
        custom.length ? { targets: [{ id: joined[0]?.id || custom[0].id }], label: "检查自建规则的去向", tone: "blue" } : null
      ];
    }
    if (/切块|切片|重叠/.test(question) && !/错|失败/.test(question)) {
      if (!slice) return ["先从托盘加入**文档切片**。建议切成 120 字，重叠 20 字，让规则和预约条件留在同一段。", null];
      return ["当前是 **" + slice.size + " 字、重叠 " + slice.overlap + " 字**。重叠会把边界附近的字句带到下一片。这里要让通宵条款和 **22:00 前预约**进同一次召回。", stepCue(0)];
    }
    if (/引用|出处|溯源/.test(question) && !/错|失败/.test(question)) {
      if (!generation) return ["加入**大模型生成**并开启标明出处。接通检索与溯源输出，运行后就能点击引文核对原文。", null];
      return [generation.cite ? "大模型生成已打开引用。运行后点击 **[1]**，可以看到回答对应的原文；引用核验器还会移除缺出处的事实句。"
        : "当前的生成节点关闭了引用。开启**标明出处**，或加一颗引用核验器，再到实战试炼对照原文。", stepCue(2)];
    }
    if (/拒答|守卫|阈值/.test(question)) {
      const guard = active.find(node => node.kind === "guard");
      return [guard ? "拒答守卫已进链路，相似度阈值为 **" + guard.config.threshold.toFixed(2) + "**。最相关片段也低于阈值时，会直接说明证据不足。"
        : "当前" + (generation?.refuse || generation?.grounded ? "已启用据实约束" : "可以在生成节点开启**无依据拒答**，或接入拒答守卫") + "。用游泳馆收费问题核对 Agent 在证据不足时的回复。",
        guard ? { targets: [{ id: guard.id }], label: "查看阈值与运行回执", tone: "mint" } : stepCue(2)];
    }
    return diagnoseCanvas(graph);
  }
  function askTutor(question) {
    if (!question.trim()) return;
    $("#tutor-question").hidden = false;
    $("#tutor-question").textContent = "你问 · " + question.trim();
    const [copy, cue] = diagnose(question.trim());
    speak(copy, cue, { delay: 170, force: true });
  }

  function setDrawer(drawer, open) {
    drawer.classList.toggle("is-open", open);
    drawer.inert = !open;
    if (drawer === inspector && !open && selectedNode) {
      nodes.get(selectedNode)?.element.classList.remove("is-picked");
      selectedNode = null;
    }
  }
  function validCourseSettings() {
    return handoff && [30, 120, 300].includes(handoff.chunkSize) &&
      Number.isInteger(handoff.overlap) && handoff.overlap >= 0 && handoff.overlap < handoff.chunkSize &&
      Object.hasOwn(RETRIEVAL, handoff.retrieval);
  }
  function applyCourseSettings() {
    if (!validCourseSettings() || !nodes.has("chunk") || !nodes.has("retrieve")) return;
    Object.assign(nodes.get("chunk").config, { size: handoff.chunkSize, overlap: handoff.overlap });
    nodes.get("retrieve").config.method = handoff.retrieval;
    commitCanvasEdit();
    afterEdit("已载入课程的切块、重叠与召回参数，可继续接通链路。");
  }
  function sourcesMarkup() {
    const context = validCourseSettings()
      ? '<div class="course-params"><p>课程参数 · 切块 ' + handoff.chunkSize + ' 字 · 重叠 ' +
        handoff.overlap + ' 字 · ' + RETRIEVAL[handoff.retrieval] +
        '</p>' + (nodes.has("chunk") && nodes.has("retrieve") ? '<button type="button" id="apply-course-params" class="btn">应用课程参数</button>' : '') + '</div>'
      : "";
    return context + corpus.map(doc => '<details class="source-preview"><summary>' + icon("chevron") + '#' + doc.id + ' · ' +
      escapeHTML(doc.title) + '</summary><p>' + escapeHTML(doc.text) + "</p></details>").join("");
  }
  function selectOptions(options, value) {
    return options.map(([key, label]) => '<option value="' + escapeHTML(key) + '"' + (key === value ? " selected" : "") +
      '>' + escapeHTML(label) + '</option>').join("");
  }
  function getInspectorFields(node) {
    const { config } = node;
    const checkbox = (name, label) => '<label class="check-item"><input type="checkbox" name="' + name + '"' + (config[name] ? " checked" : "") + ">" + label + "</label>";
    switch (node.kind) {
      case "query": return '<label class="field">输入问题<textarea name="question" rows="3" maxlength="280" required>' + escapeHTML(config.question) + '</textarea></label>';
      case "chunk": return '<div class="field-row"><label class="field">切块长度<select name="size">' +
        selectOptions([[30, "30 字"], [120, "120 字"], [300, "300 字"]], config.size) +
        '</select></label><label class="field">重叠长度<input type="number" name="overlap" min="0" max="100" step="1" required value="' + config.overlap +
        '"></label></div><p class="field-help">推荐设置为 120 字，重叠 20 字。</p>';
      case "retrieve": return '<label class="field">召回方式<select name="method">' + selectOptions(Object.entries(RETRIEVAL), config.method) +
        '</select></label><p class="field-help">语义 Top-2 兼顾场景和词面，关键词 Top-1 只取一个字面匹配片段。</p>';
      case "generate": return checkbox("grounded", "仅依据检索片段作答") + checkbox("cite", "标明 [1] 出处") + checkbox("refuse", "无依据时明确拒答");
      case "guard": return '<label class="field">相似度阈值<input type="number" name="threshold" min="0" max="1" step=".01" required value="' +
        config.threshold + '"></label><p class="field-help">低于此阈值便拦截作答。</p>';
      case "custom": {
        const role = CUSTOM_ROLES[config.role];
        return '<label class="field">节点名字<input name="name" maxlength="28" required value="' + escapeHTML(config.name) + '"></label>' +
          '<label class="field">' + role.field + '<textarea name="content" rows="5" maxlength="700" required>' + escapeHTML(config.content) +
          '</textarea><small>' + role.help + '</small></label><label class="field">玻璃色温<select name="tone">' +
          selectOptions([["blue", "冰蓝"], ["mint", "海青"], ["violet", "紫靛"]], config.tone) + "</select></label>";
      }
      default: return "";
    }
  }
  function openInspector(id) {
    if (!nodes.has(id)) return;
    setDrawer(trial, false);
    pickEdge(null);
    nodes.get(selectedNode)?.element.classList.remove("is-picked");
    selectedNode = id;
    const node = nodes.get(id);
    node.element.classList.add("is-picked");
    const info = NODE_INFO[node.kind];
    const fields = getInspectorFields(node);
    const removable = canRemove(node.id);
    const form = fields ? '<form class="fields" id="node-form">' + fields + '<button class="btn primary" type="submit">' + icon("check") + '应用设置</button></form>' : "";
    $("#inspector-content").innerHTML = '<div class="node-intro"><img alt="" src="' + asset(info.image) + '"><div><h3>' +
      escapeHTML(nodeName(id)) + '</h3><p>' + (node.kind === "custom" ? CUSTOM_ROLES[node.config.role].label : "节点配置") +
      '</p></div></div><p>' + info.description + '</p>' + form + (node.kind === "knowledge" ? sourcesMarkup() : "") +
      (removable ? '<div class="inspector-actions"><button class="btn danger" id="delete-node" type="button">' + icon("close") + '删除节点</button></div>' : "");
    const nodeForm = $("#node-form");
    if (nodeForm) {
      nodeForm.addEventListener("input", event => event.target.setCustomValidity?.(""));
      nodeForm.addEventListener("submit", event => {
        event.preventDefault();
        saveNodeForm(node, nodeForm);
      });
      if (node.kind === "chunk") nodeForm.elements.size.addEventListener("change", () => nodeForm.elements.overlap.setCustomValidity(""));
    }
    $("#apply-course-params")?.addEventListener("click", applyCourseSettings);
    $("#delete-node")?.addEventListener("click", () => removeNode(id));
    setDrawer(inspector, true);
    $("#inspector-content").scrollTop = 0;
  }
  function saveNodeForm(node, form) {
    const fields = form.elements;
    const config = node.config;
    for (const key of ["question", "name", "content"]) {
      const input = fields.namedItem(key);
      if (!input || input.value.trim()) continue;
      input.setCustomValidity("请输入内容");
      input.reportValidity();
      return;
    }
    if (node.kind === "chunk" && Number(fields.overlap.value) >= Number(fields.size.value)) {
      fields.overlap.setCustomValidity("重叠长度必须小于切块长度");
      fields.overlap.reportValidity();
      return;
    }
    const before = JSON.stringify(config);
    for (const key of Object.keys(config)) {
      const field = fields.namedItem(key);
      if (!field) continue;
      config[key] = field.type === "checkbox" ? field.checked : ["size", "overlap", "threshold"].includes(key) ? Number(field.value) : field.value.trim();
    }
    if (before === JSON.stringify(config)) {
      speak("当前配置已生效。可以继续接线，或运行同一道题检查结果。");
      return;
    }
    commitCanvasEdit();
    if (smallScreen.matches) setDrawer(inspector, false);
    else if (node.kind === "custom") openInspector(node.id);
    if (node.kind === "query") $("#trial-input").value = config.question;
    const copy = node.kind === "chunk" ? "切片现在是 **" + config.size + " 字**，重叠 **" + config.overlap + " 字**。" :
      node.kind === "retrieve" ? "现在使用 **" + RETRIEVAL[config.method] + "** 召回。" : "**" + nodeName(node.id) + "**的设置已应用。";
    afterEdit(copy, { targets: [{ id: node.id }], label: "已应用节点设置", tone: "mint" });
  }

  function refreshTopology() {
    const graph = planGraph();
    $("#canvas-count").textContent = nodes.size + " 个节点 · " + edges.size + " 条连线";
    const status = $("#graph-status");
    status.dataset.tone = graph.complete ? "mint" : "amber";
    $("span", status).textContent = graph.complete ? "链路已贯通" : "链路待接通";
    $("use", status).setAttribute("href", graph.complete ? "#i-link" : "#i-break");
    for (const node of nodes.values()) updateNode(node);
    for (const edge of edges.values()) labelEdge(edge);
    const missing = !sandbox && nodes.has("chunk") && nodes.has("retrieve") && !reachable("chunk").has("retrieve");
    wirePort("chunk", "out")?.classList.toggle("is-gap", missing);
    wirePort("retrieve", "in")?.classList.toggle("is-gap", missing);
    for (const tile of $$("[data-core]")) tile.hidden = nodes.has(tile.dataset.add);
    renderProgress();
    scheduleWorld();
  }
  function commitCanvasEdit() {
    invalidateRun();
    refreshTopology();
    saveProject();
  }
  function gapCue(pair) {
    return { targets: [{ id: pair[0], port: "out" }, { id: pair[1], port: "in" }], label: "接通这一段光纤", tone: "amber" };
  }
  function invalidLink(start, end) {
    if (!nodes.has(start) || !nodes.has(end) || start === "output" || end === "query") return "端口方向需要从输出连到输入。";
    if (start === end || reachable(end).has(start)) return "这条连线会形成回路。请选一颗下游节点。";
    if (edges.has(edgeKey(start, end))) return "这对端口已经接通。";
    return "";
  }
  function pickEdge(id) {
    edges.get(selectedEdge)?.group.classList.remove("is-selected");
    selectedEdge = id;
    const edge = edges.get(id);
    if (edge) {
      edge.group.classList.add("is-selected");
      paintEdge(edge);
    }
    $("#disconnect").hidden = !id;
  }
  function removeEdge(edge) {
    if (selectedEdge === edge.id) pickEdge(null);
    edge.group.remove();
    edge.gradient.remove();
    edges.delete(edge.id);
  }
  function disconnectSelected() {
    const edge = edges.get(selectedEdge);
    if (!edge) return;
    removeEdge(edge);
    commitCanvasEdit();
    afterEdit("已断开 **" + nodeName(edge.start) + " → " + nodeName(edge.end) + "**。", gapCue([edge.start, edge.end]));
  }
  function connectNodes(start, end) {
    const problem = invalidLink(start, end);
    if (problem) {
      speak(problem, gapCue([start, end]));
      return;
    }
    const edge = storeEdge(start, end);
    makeEdgeElement(edge);
    commitCanvasEdit();
    const version = feedbackVersion;
    void pulseEdge(edge).then(() => {
      if (version !== feedbackVersion) return;
      const cue = { targets: [{ id: end, port: "in" }], label: "光纤已接通", tone: "mint" };
      afterEdit("**" + nodeName(start) + " → " + nodeName(end) + "** 已接通。" +
        (!sandbox && end === "retrieve" && nodes.get("retrieve").config.method !== "semantic" && !stepFlags()[currentStep] ? " 接下来，把召回方式改为 **语义 Top-2**。" : ""), cue);
    });
  }
  function setMagnet(id) {
    if (magnetic === id) return;
    wirePort(magnetic, "in")?.classList.remove("is-magnet");
    magnetic = id;
    wirePort(magnetic, "in")?.classList.add("is-magnet");
  }
  function cancelWire() {
    wirePort(wire?.start, "out")?.classList.remove("is-source");
    wire = null;
    setMagnet(null);
    scheduleWorld();
  }
  function startWire(id, screen = null) {
    cancelWire();
    pickEdge(null);
    wire = { start: id, screen };
    wirePort(id, "out").classList.add("is-source");
    scheduleWorld();
  }
  function choosePort(id, direction) {
    if (direction === "out") {
      if (wire?.start === id) cancelWire();
      else startWire(id);
    } else if (wire) {
      const start = wire.start;
      cancelWire();
      connectNodes(start, id);
    } else {
      speak("先点选一个**输出端口**，再点这个输入端口，也可以直接拖线。", null, { delay: 160 });
    }
  }
  function closestInput(point, legal = true) {
    const limit = smallScreen.matches ? 32 : 23;
    let found = null;
    let minDistance = limit;
    for (const node of nodes.values()) {
      if (node.kind === "query" || (legal && invalidLink(wire.start, node.id))) continue;
      const target = screenPoint(portPoint(node.id, "in"));
      const distance = Math.hypot(point.x - target.x, point.y - target.y);
      if (distance < minDistance) { found = node.id; minDistance = distance; }
    }
    return found;
  }

  const pointers = new Map();
  let pinch = null;
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 && event.button !== 1) return;
    if (!spaceHeld && event.target.closest(".world-control, .fiber-hit")) return;
    if (gesture && event.pointerType !== "touch") return;
    const point = coordinates(event);
    pointers.set(event.pointerId, point);
    canvas.setPointerCapture(event.pointerId);
    if (pointers.size === 2 && gesture?.kind === "pan") {
      const [a, b] = pointers.values();
      pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, scale: camera.scale, anchor: worldPoint({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }) };
      gesture.moved = true;
      return;
    }
    if (gesture) return;
    const hit = event.target.closest(".node");
    const node = nodes.get(hit?.dataset.node);
    const port = event.target.closest(".port");
    const kind = spaceHeld || event.button === 1 || !node ? "pan" : port ? "wire" : "node";
    cancelAnimationFrame(cameraFrame);
    cancelAnimationFrame(layoutFrame);
    gesture = { id: event.pointerId, kind, node, point, startX: camera.x, startY: camera.y, x: node?.x, y: node?.y, moved: false, direction: port?.dataset.direction };
    canvas.dataset.gesture = kind;
    if (kind !== "pan") event.preventDefault();
  });
  canvas.addEventListener("pointermove", event => {
    const point = coordinates(event);
    if (pointers.has(event.pointerId)) pointers.set(event.pointerId, point);
    if (pinch && pointers.size === 2) {
      const [a, b] = pointers.values();
      const scale = clamp(pinch.scale * Math.hypot(a.x - b.x, a.y - b.y) / pinch.distance, .55, 1.6);
      camera.scale = scale;
      camera.x = (a.x + b.x) / 2 - pinch.anchor.x * scale;
      camera.y = (a.y + b.y) / 2 - pinch.anchor.y * scale;
      userMovedCamera = true;
      scheduleWorld();
      return;
    }
    if (!gesture || event.pointerId !== gesture.id) {
      if (wire && !gesture && event.pointerType === "mouse") {
        wire.screen = point;
        setMagnet(closestInput(point));
        scheduleWorld();
      }
      return;
    }
    const dx = point.x - gesture.point.x;
    const dy = point.y - gesture.point.y;
    if (!gesture.moved && Math.hypot(dx, dy) < 4) return;
    if (!gesture.moved && gesture.kind === "wire" && gesture.direction === "out") startWire(gesture.node.id, point);
    gesture.moved = true;
    if (gesture.kind === "pan") {
      camera.x = gesture.startX + dx;
      camera.y = gesture.startY + dy;
      userMovedCamera = true;
    } else if (gesture.kind === "node") {
      const node = gesture.node;
      node.x = gesture.x + dx / camera.scale;
      node.y = gesture.y + dy / camera.scale;
      node.element.classList.add("is-lifted");
    } else if (wire) {
      wire.screen = point;
      setMagnet(closestInput(point));
    }
    scheduleWorld();
  });
  function endPointer(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (pinch) {
      pinch = null;
      const next = pointers.entries().next().value;
      gesture = next ? { id: next[0], kind: "pan", point: next[1], startX: camera.x, startY: camera.y, moved: true } : null;
      if (!gesture) delete canvas.dataset.gesture;
      return;
    }
    if (!gesture || gesture.id !== event.pointerId) return;
    const { kind, node, moved, direction } = gesture;
    gesture = null;
    delete canvas.dataset.gesture;
    node?.element.classList.remove("is-lifted");
    if (kind === "node" && moved) saveProject();
    if (event.type === "pointercancel") { cancelWire(); return; }
    if (kind === "wire") {
      if (!moved) choosePort(node.id, direction);
      else if (wire) {
        const start = wire.start;
        const point = coordinates(event);
        const end = closestInput(point) || closestInput(point, false);
        cancelWire();
        if (end) connectNodes(start, end);
      }
    } else if (!moved && kind === "node") {
      cancelWire();
      openInspector(node.id);
    } else if (!moved && kind === "pan") {
      pickEdge(null);
      cancelWire();
      setDrawer(inspector, false);
    }
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  let wheelTarget = 0;
  let wheelAt = 0;
  canvas.addEventListener("wheel", event => {
    event.preventDefault();
    const now = performance.now();
    const unit = event.deltaMode === 1 ? 15 : event.deltaMode === 2 ? 120 : 1;
    const base = now - wheelAt < 145 ? wheelTarget : camera.scale;
    wheelTarget = clamp(base * Math.exp(-event.deltaY * unit * .00145), .55, 1.6);
    wheelAt = now;
    zoomAt(wheelTarget / camera.scale, coordinates(event), 145);
  }, { passive: false });

  function invalidateRun() {
    feedbackVersion += 1;
    running?.abort();
    running = null;
    evaluation = null;
    lastResult = null;
    if (sandbox) annotator.show(null);
    for (const node of nodes.values()) {
      node.receipt = null;
      node.runStatus = "";
      node.element.classList.remove("is-stop");
    }
    setBusy(false);
  }
  function removeNode(id) {
    const node = nodes.get(id);
    if (!node || !canRemove(id)) return;
    const name = nodeName(id);
    if (wire?.start === id || magnetic === id) cancelWire();
    for (const edge of [...edges.values()]) if (edge.start === id || edge.end === id) removeEdge(edge);
    setDrawer(inspector, false);
    nodes.delete(id);
    node.element.remove();
    commitCanvasEdit();
    afterEdit("已从链路移除 **" + name + "**。");
  }
  function vacantPoint(drop) {
    const center = drop || worldPoint(displayBox(false));
    const fits = (x, y) => [...nodes.values()].every(node => x + NODE_W + 20 < node.x || node.x + NODE_W + 20 < x ||
      y + NODE_H + 25 < node.y || node.y + NODE_H + 25 < y);
    const x = center.x - NODE_W / 2;
    const y = center.y - NODE_H / 2;
    const options = [[0, 0], [-84, -130], [0, 104], [-140, 75], [142, -110], [130, 102], [-220, 75], [230, 25], [0, 220], [-210, -210], [185, 200]];
    for (const [dx, dy] of options) if (fits(x + dx, y + dy)) return { x: x + dx, y: y + dy };
    return { x, y: Math.max(...[...nodes.values()].map(node => node.y + NODE_H)) + 57 };
  }
  function addCanvasNode(kind, drop = null, fields = null) {
    const core = CORE_IDS.includes(kind);
    if (core && nodes.has(kind)) return;
    while (nodes.has("extra-" + nextNodeId)) nextNodeId += 1;
    const id = core ? kind : "extra-" + nextNodeId++;
    const { x, y } = vacantPoint(drop);
    const config = nodeConfig(kind, fields ?? {});
    const node = createNode(id, kind, x, y, config);
    addNodeElement(node, true);
    commitCanvasEdit();
    const cue = { targets: [{ id }], label: "把节点接入运行链路", tone: "blue" };
    const position = screenPoint({ x: x + NODE_W / 2, y: y + NODE_H / 2 });
    const controlsTop = $("#canvas-tools").getBoundingClientRect().top - canvas.getBoundingClientRect().top;
    if (!drop && (smallScreen.matches || position.y > controlsTop - 63 ||
      position.x > canvas.clientWidth - 105 || position.x < 100)) focusCue(cue);
    speak("**" + nodeName(id) + "**已放上画布。将它的输出接向下游，" +
      (kind === "custom" && config.role === "knowledge" ? "相关问题就能引用这条自建规则。" : "再运行测试查看这颗节点的回执。"), cue);
  }
  function setTray(open) {
    $("#shelf-group").dataset.open = String(open);
    $("#tray-toggle").setAttribute("aria-expanded", String(open));
  }
  let trayDrag = null;
  let suppressedTile = null;
  for (const tile of $$("[data-add]")) {
    tile.addEventListener("pointerdown", event => {
      if (event.button !== 0 || trayDrag) return;
      trayDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, tile, ghost: null };
      tile.setPointerCapture(event.pointerId);
    });
    tile.addEventListener("pointermove", event => {
      if (trayDrag?.id !== event.pointerId) return;
      if (!trayDrag.ghost && Math.hypot(event.clientX - trayDrag.x, event.clientY - trayDrag.y) > 8) {
        const ghost = document.createElement("div");
        ghost.className = "tile lab-glass drag-preview";
        ghost.innerHTML = tile.innerHTML;
        ghost.setAttribute("aria-hidden", "true");
        workbench.append(ghost);
        trayDrag.ghost = ghost;
      }
      if (trayDrag.ghost) {
        const { left, top } = workbench.getBoundingClientRect();
        trayDrag.ghost.style.left = (event.clientX - left) + "px";
        trayDrag.ghost.style.top = (event.clientY - top) + "px";
      }
    });
    for (const type of ["pointerup", "pointercancel"]) tile.addEventListener(type, event => {
      if (trayDrag?.id !== event.pointerId) return;
      const ghost = trayDrag.ghost;
      trayDrag = null;
      if (!ghost) return;
      ghost.remove();
      suppressedTile = tile;
      setTimeout(() => { if (suppressedTile === tile) suppressedTile = null; }, 0);
      if (type === "pointerup" && canvas.contains(document.elementFromPoint(event.clientX, event.clientY))) {
        addCanvasNode(tile.dataset.add, worldPoint(coordinates(event)));
        setTray(false);
      }
    });
    tile.addEventListener("click", () => {
      if (suppressedTile === tile) return;
      addCanvasNode(tile.dataset.add);
      setTray(false);
    });
  }

  const workshop = $("#workshop");
  const workshopMask = $("#workshop-mask");
  const workshopTrigger = $("#custom-open");
  const workshopBackground = [];
  function openWorkshop() {
    workshopMask.hidden = false;
    workshop.show();
    for (const element of workbench.children) {
      if (element === workshop || element === workshopMask || element.inert) continue;
      element.inert = true;
      workshopBackground.push(element);
    }
    $("#custom-name").focus({ preventScroll: true });
  }
  function closeWorkshop(restoreFocus = true) {
    workshop.close();
    workshopMask.hidden = true;
    for (const element of workshopBackground.splice(0)) element.inert = false;
    if (restoreFocus) {
      const trigger = workshopTrigger.getClientRects().length ? workshopTrigger : $("#tray-toggle");
      trigger.focus({ preventScroll: true });
    }
  }
  workshopMask.addEventListener("click", () => closeWorkshop());
  workshop.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeWorkshop();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = $$('button:not(:disabled), input:not(:disabled), textarea:not(:disabled)', workshop)
      .filter(element => element.getClientRects().length);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });
  let role = "knowledge";
  let color = "violet";
  let roleDrafts = {};
  function prepareRole(next, saveCurrent = true) {
    const text = $("#custom-text");
    if (saveCurrent) roleDrafts[role] = text.value;
    role = next;
    const setup = CUSTOM_ROLES[role];
    $("#custom-name").placeholder = setup.name;
    $("#custom-field-label").textContent = setup.field;
    $("#custom-help").textContent = setup.help;
    text.value = roleDrafts[role] ?? setup.text;
    text.setCustomValidity("");
  }
  function setColor(tone) {
    color = tone;
    for (const button of $$("#swatches button")) button.setAttribute("aria-pressed", String(button.dataset.tone === tone));
  }
  const roleSlider = new LiquidSlider($("#role-switch"), 0, index => prepareRole(Object.keys(CUSTOM_ROLES)[index]));
  $("#custom-open").addEventListener("click", () => {
    setTray(false);
    roleDrafts = {};
    $("#custom-name").value = "";
    prepareRole("knowledge", false);
    setColor("violet");
    openWorkshop();
    roleSlider.set(0, false, true);
  });
  for (const button of $$("#swatches button")) button.addEventListener("click", () => setColor(button.dataset.tone));
  for (const id of ["#workshop-close", "#workshop-cancel"]) $(id).addEventListener("click", () => closeWorkshop());
  $("#custom-text").addEventListener("input", event => event.target.setCustomValidity(""));
  $("#workshop-form").addEventListener("submit", event => {
    event.preventDefault();
    const input = $("#custom-text");
    const content = input.value.trim();
    if (!content) {
      input.setCustomValidity("请输入节点要处理的内容");
      input.reportValidity();
      return;
    }
    const name = $("#custom-name").value.trim() || CUSTOM_ROLES[role].name;
    closeWorkshop();
    addCanvasNode("custom", null, { role, name, content, tone: color });
  });

  function setBusy(busy) {
    $("#run-test").disabled = busy;
    $("#run-test > span:last-child").textContent = busy ? "运行中…" : "运行测试";
    for (const button of $$("#trial-scenarios button, #trial-form button")) button.disabled = busy;
    for (const button of $$("[data-rag-submit]")) button.disabled = busy || !lastResult;
    if (busy && trial.classList.contains("is-open")) $("#trial-status").textContent = "画布链路运行中";
  }
  const highlightedFacts = /(23:30|24\s*小时通宵开放|22:00\s*前完成线上预约|校园一卡通)/g;
  const markFacts = (value) => escapeHTML(value).replace(highlightedFacts, "<mark>$1</mark>");
  function renderResult(result, graph) {
    $("#trial-status").textContent = result.refused ? "已完成 · 有据拒答" : result.guessed ? "已完成 · 回答待核验" : "已完成 · 可核对运行回执";
    $("#trial-answer").dataset.tone = result.guessed ? "amber" : "blue";
    $("#trial-question").textContent = result.question;
    const selected = SCENARIOS.findIndex(scene => scene.question === result.question);
    for (const button of $$("#trial-scenarios button")) button.setAttribute("aria-pressed", String(Number(button.dataset.scenario) === selected));
    const sources = [...result.references.values()];
    const order = new Map(sources.map((source, index) => [source.id, index + 1]));
    const reference = (fragment) => '<button type="button" class="cite' + (fragment.custom ? " is-custom" : "") + '" data-ref="' +
      escapeHTML(fragment.id) + '" aria-label="查看' + escapeHTML(fragment.title) + '原文">' +
      (fragment.custom ? "[自建知识]" : "[" + order.get(fragment.id) + "]") + '</button>';
    const shownClaims = result.claims.map(claim => {
      const text = markFacts(claim.text);
      if (!(result.cite || claim.custom) || !claim.fragments.length) return text;
      const links = claim.fragments.map(reference).join("");
      const lastMark = text.lastIndexOf("<mark>");
      if (lastMark >= 0 && text.length - lastMark <= 50) {
        return text.slice(0, lastMark) + '<span class="cite-ending">' + text.slice(lastMark) + links + "</span>";
      }
      const chars = Array.from(claim.text);
      return markFacts(chars.slice(0, -6).join("")) + '<span class="cite-ending">' +
        markFacts(chars.slice(-6).join("")) + links + "</span>";
    });
    const { format } = result;
    if (result.refused) $("#answer-copy").innerHTML = "<p>" + escapeHTML(result.refusal) + "</p>";
    else {
      const head = format.leading || (format.warm ? "同学你好，我把适用的校园条款整理给你。" : "");
      const tail = format.ending || (format.warm ? "期末复习加油，记得提前安排入馆时间。" : "");
      const body = format.list && shownClaims.length ? "<ol>" + shownClaims.map(text => "<li>" + text + "</li>").join("") + "</ol>"
        : shownClaims.map(text => "<p>" + text + "</p>").join("");
      $("#answer-copy").innerHTML = (head ? "<p>" + escapeHTML(head) + "</p>" : "") +
        (body || "<p>当前链路没有生成可输出的回答。</p>") + (tail ? "<p>" + escapeHTML(tail) + "</p>" : "");
    }
    $("#trial-sources").hidden = !sources.some(source => result.cite || source.custom);
    $("#trial-sources").open = false;
    $("#source-results").innerHTML = sources.filter(source => result.cite || source.custom).map(source => '<article data-source="' +
      escapeHTML(source.id) + '"><strong>' + (source.custom ? "[自建知识]" : "[" + order.get(source.id) + "]") + " · " +
      escapeHTML(source.title) + (source.custom ? "" : " · #" + escapeHTML(source.id)) + "</strong><p>" + markFacts(source.text) + "</p></article>").join("");
    $("#trial-log").open = false;
    $("#log-results").innerHTML = graph.sorted.filter(id => result.log.has(id)).map(id =>
      "<li><strong>" + escapeHTML(nodeName(id)) + "</strong> · " + escapeHTML(result.log.get(id).detail) + "</li>").join("");
    renderEvaluation();
    for (const button of $$("[data-rag-submit]")) button.disabled = false;
  }
  function renderEvaluation() {
    $("#eval-results").innerHTML = assessmentLabels.map((label, index) => {
      const pass = evaluation[index];
      return '<div class="eval-row" data-pass="' + pass + '">' + icon(pass ? "check" : "alert") +
        "<span>" + label + "</span><strong>" + (pass ? "通过" : "待修复") + "</strong></div>";
    }).join("");
    if (!sandbox) $("#certificate").hidden = !evaluation.every(Boolean);
  }
  async function runTest(question = nodes.get("query").config.question, keepDrawer = false) {
    if (running || !question.trim()) return;
    const controller = new AbortController();
    running = controller;
    feedbackVersion += 1;
    clearTimeout(tutorTimer);
    tutorVersion += 1;
    tutor.dataset.phase = "idle";
    pickEdge(null);
    cancelWire();
    setDrawer(inspector, false);
    if (!keepDrawer) setDrawer(trial, false);
    if (smallScreen.matches && !keepDrawer) focusCue({ targets: [{ id: "query" }] }, 280);
    setBusy(true);
    for (const node of nodes.values()) {
      node.receipt = null;
      node.runStatus = "";
      node.element.classList.remove("is-stop");
      updateNode(node);
    }
    const graph = planGraph();
    const result = executeGraph(graph, question.trim());
    for (const id of graph.sorted) {
      if (controller.signal.aborted) return;
      const node = nodes.get(id);
      const inbound = graph.edges.filter(edge => edge.end === id);
      if (smallScreen.matches && !keepDrawer && inbound.length) {
        const edge = inbound[0];
        focusCue({ targets: [{ id: edge.start, port: "out" }, { id, port: "in" }] }, 290);
      }
      await Promise.all(inbound.map(edge => pulseEdge(edge, controller.signal)));
      if (controller.signal.aborted) return;
      node.runStatus = "running";
      updateNode(node);
      await sleep(inbound.length ? 135 : 195);
      if (controller.signal.aborted) return;
      node.runStatus = "";
      node.receipt = result.log.get(id) || null;
      updateNode(node);
    }
    if (controller.signal.aborted) return;
    running = null;
    setBusy(false);
    if (!graph.complete) {
      if (sandbox) {
        const [copy, cue] = diagnoseCanvas(graph);
        focusCue(cue);
        speak(copy, cue, { force: true });
        return;
      }
      const [a, b] = graph.gap;
      const node = nodes.get(a);
      node.element.classList.add("is-stop");
      node.receipt = { short: "链路停在输出端口", detail: "还需要连至" + nodeName(b) + "。", tone: "amber" };
      updateNode(node);
      const cue = gapCue(graph.gap);
      focusCue(cue);
      speak("光珠停在**" + nodeName(a) + "**。把它的输出端口接到**" + nodeName(b) +
        "**的输入端口，提问才能到达溯源输出。", cue, { force: true });
      return;
    }
    lastResult = result;
    const core = result.question === SCENARIOS[0].question ? result : executeGraph(graph, SCENARIOS[0].question);
    const pressure = result.question === SCENARIOS[1].question ? result : executeGraph(graph, SCENARIOS[1].question);
    evaluation = [graph.complete, core.booking, pressure.refused && !pressure.guessed];
    if (sandbox) {
      const colloquial = result.question === SCENARIOS[2].question ? result : executeGraph(graph, SCENARIOS[2].question);
      const rules = colloquial.claims.map(claim => claim.text).join(" ");
      evaluation = [core.booking && core.cite && core.references.size > 0,
        pressure.refused && !pressure.guessed,
        !colloquial.refused && colloquial.cite && colloquial.references.size > 0 && /24\s*小时通宵/.test(rules) && /22:00\s*前/.test(rules)];
    }
    renderResult(result, graph);
    setDrawer(trial, true);
    $("#trial-scroll").scrollTop = 0;
    $("#trial-input").value = result.question;
    currentStep = 3;
    renderProgress();
    const pass = evaluation.every(Boolean);
    const lessonFeedback = pass ? "**三项核验通过**。Agent 保留了 22:00 前预约，也对游泳馆收费问题明确拒答。可换一道口语题，继续检查召回日志。" :
      "链路已跑通。" + (!evaluation[1] ? "**预约条件还没保留**，核对切片与召回。" : "") +
      (!evaluation[2] ? "**越界题还可改进**，确认无依据拒答或接上拒答守卫。" : "");
    const copy = sandbox
      ? (pass ? "**三题测试通过**。可切换测试场景，逐题核对回答、引用和节点回执。" : "**三题测试已完成**。打开链路核验查看待修复项，再核对各节点回执。")
      : lessonFeedback;
    speak(copy, { targets: [{ id: "output" }], label: "实战回执已生成", tone: "mint" });
  }

  const assessmentLabels = sandbox ? ["核心规则 · 预约与出处", "越界提问 · 明确拒答", "口语问答 · 通宵与预约"]
    : ["链路完整", "预约条件保留", "越界问题防幻觉"];
  function submitRun() {
    if (running || !lastResult || !evaluation) return;
    onSubmit({
      question: lastResult.question,
      rewritten: lastResult.rewritten,
      answer: lastResult.refused ? lastResult.refusal : lastResult.claims.map(claim => claim.text).join("\n"),
      score: Math.round(evaluation.filter(Boolean).length * 100 / assessmentLabels.length),
      assessment: Object.fromEntries(assessmentLabels.map((label, index) => [label, evaluation[index]])),
      trace: Array.from(lastResult.log, ([id, receipt]) => ({ id, node: nodeName(id), ...receipt })),
      sourceNames: Array.from(lastResult.references.values(), source => source.title),
    });
    $("#trial-status").textContent = "实验记录已提交";
  }
  for (const button of $$("[data-rag-submit]")) button.addEventListener("click", submitRun);

  $("#trial-scenarios").innerHTML = SCENARIOS.map((scene, index) => '<button class="btn" type="button" data-scenario="' + index +
    '" aria-pressed="false" title="' + escapeHTML(scene.question) + '">' + escapeHTML(scene.label) + "</button>").join("");
  for (const button of $$("#trial-scenarios button")) {
    button.addEventListener("click", () => runTest(SCENARIOS[Number(button.dataset.scenario)].question, true));
  }
  $("#trial-form").addEventListener("submit", event => {
    event.preventDefault();
    runTest($("#trial-input").value, true);
  });
  $("#answer-copy").addEventListener("click", event => {
    const reference = event.target.closest("[data-ref]");
    if (!reference) return;
    const match = $$("#source-results article").find(article => article.dataset.source === reference.dataset.ref);
    if (!match) return;
    $("#trial-sources").open = true;
    for (const article of $$("#source-results article")) article.classList.toggle("is-cited", article === match);
    match.scrollIntoView({ behavior: motion.matches ? "instant" : "smooth", block: "nearest" });
  });
  $("#concept-toggle")?.addEventListener("click", event =>
    expandTutor(event.currentTarget.getAttribute("aria-expanded") === "true" ? null : "concept"));
  $("#ask-toggle").addEventListener("click", event =>
    expandTutor(event.currentTarget.getAttribute("aria-expanded") === "true" ? null : "ask"));
  $("#ask-suggestions").innerHTML = QUICK_ASKS.map(question => '<button class="btn" type="button">' + escapeHTML(question) + "</button>").join("");
  for (const button of $$("#ask-suggestions button")) button.addEventListener("click", () => askTutor(button.textContent));
  $("#ask-form").addEventListener("submit", event => {
    event.preventDefault();
    const input = $("#ask-input");
    askTutor(input.value);
    input.value = "";
  });
  $("#show-cue")?.addEventListener("click", () => {
    const cue = lastCue?.targets.some(item => nodes.has(item.id)) ? lastCue : stepCue(currentStep);
    setDrawer(inspector, false);
    setDrawer(trial, false);
    expandTutor(null);
    focusCue(cue);
    annotator.show(cue);
  });
  $("#diagnose-canvas")?.addEventListener("click", () => {
    setDrawer(inspector, false);
    setDrawer(trial, false);
    expandTutor(null);
    const [copy, cue] = diagnoseCanvas();
    if (cue) focusCue(cue);
    else annotator.show(null);
    speak(copy, cue, { delay: 120, force: true });
  });
  for (const button of $$("#progress button")) button.addEventListener("click", () => selectStep(Number(button.dataset.step)));
  $("#tray-toggle").addEventListener("click", event => setTray(event.currentTarget.getAttribute("aria-expanded") !== "true"));
  $("#inspector-close").addEventListener("click", () => {
    const node = nodes.get(selectedNode);
    setDrawer(inspector, false);
    node?.element.focus({ preventScroll: true });
  });
  $("#trial-close").addEventListener("click", () => {
    setDrawer(trial, false);
    $("#run-test").focus({ preventScroll: true });
  });
  $("#run-test").addEventListener("click", () => runTest());
  $("#disconnect").addEventListener("click", disconnectSelected);
  $("#fit").addEventListener("click", () => { userMovedCamera = true; fitCamera(); });
  $("#arrange").addEventListener("click", arrangeNodes);
  $("#zoom-out").addEventListener("click", () => zoomAt(1 / 1.18, displayBox()));
  $("#zoom-in").addEventListener("click", () => zoomAt(1.18, displayBox()));
  listen(document, "keydown", event => {
    if (event.defaultPrevented || (!root.contains(event.target) && event.target !== document.body)) return;
    if (event.key === "Escape" && !workshop.open) {
      if (wire) cancelWire();
      else if (selectedEdge) pickEdge(null);
      else if (inspector.classList.contains("is-open")) setDrawer(inspector, false);
      else if (trial.classList.contains("is-open")) setDrawer(trial, false);
      else { expandTutor(null); setTray(false); }
    }
    if (event.code === "Space" && !event.target.closest("input, textarea, select, button, a, summary, .node") && !workshop.open) {
      spaceHeld = true;
      event.preventDefault();
    }
  });
  listen(document, "keyup", event => { if (event.code === "Space") spaceHeld = false; });
  listen(window, "blur", () => { spaceHeld = false; });
  function showProject(id) {
    cancelAnimationFrame(layoutFrame);
    pickEdge(null);
    cancelWire();
    setDrawer(inspector, false);
    setDrawer(trial, false);
    setTray(false);
    expandTutor(null);
    $("#ask-input").value = "";
    $("#tutor-question").hidden = true;
    invalidateRun();
    for (const pulse of activePulses.values()) pulse.finish();
    for (const edge of edges.values()) removeEdge(edge);
    canvasNodes.replaceChildren();
    nodes.clear();
    activeProject = id;
    nextNodeId = 1;

    const saved = loadProject();
    for (const node of nodes.values()) addNodeElement(node);
    for (const edge of edges.values()) makeEdgeElement(edge);
    $("#trial-input").value = nodes.get("query").config.question;
    currentStep = sandbox ? 0 : stepFlags().indexOf(false);
    refreshTopology();
    defaultCamera();
    drawWorld();

    if (sandbox) {
      const copy = id === BLANK_PROJECT_ID
        ? (saved ? "已载入你的创作画布。可以续接节点，或请我诊断当前链路。" : "从托盘加入手册、切片、检索和生成节点，再接通提问与输出。")
        : (saved ? "已同步校园问答 Agent 的画布。可以运行测试，或拖入新积木改造它。" : "校园问答链路已接通。试试运行测试，或拖入积木改造它。");
      speak(copy, null, { instant: true });
    } else {
      speak(lessonCopy(currentStep), stepCue(currentStep), { instant: true });
    }
  }

  if (sandbox) {
    new LiquidSlider($("#project-switch"), 0, index => showProject(index === 0 ? CAMPUS_PROJECT_ID : BLANK_PROJECT_ID));
    $("#course-link").addEventListener("click", onCourse);
  } else {
    let returnAnimation;
    let returnTimer;
    new LiquidSlider($("#study-switch"), 1, index => {
      clearTimeout(returnTimer);
      returnAnimation?.cancel();
      if (index !== 0) return;
      if (!motion.matches) returnAnimation = playAnimation(workbench, [{ opacity: 1 }, { opacity: .53 }], { duration: 105, delay: 95, fill: "forwards", easing: "ease-in" });
      returnTimer = setTimeout(onCourse, motion.matches ? 0 : 200);
    });
    new LiquidSlider($("#mode-switch"), 0, index => {
      guideMode = index === 0;
      if (!guideMode) annotator.show(null);
      speak(guideMode ? lessonCopy(currentStep) : "已切换到**自由搭建**。你可以调参、改线、加入新节点，随时再请我帮你看画布。",
        guideMode ? stepCue(currentStep) : null, { delay: 140 });
    });
  }
  showProject(CAMPUS_PROJECT_ID);
  if (focusTab) $("#study-switch [aria-pressed='true']")?.focus({ preventScroll: true });
  if (handoff && !motion.matches) {
    playAnimation(workbench, [{ opacity: .61 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
  }
  requestAnimationFrame(transportLights);
  new ResizeObserver(() => {
    if (!userMovedCamera) defaultCamera();
    else scheduleWorld();
  }).observe(workbench);

  return () => {
    if (signal.aborted) return;
    feedbackVersion += 1;
    tutorVersion += 1;
    running?.abort();
    for (const pulse of activePulses.values()) pulse.finish();
    activePulses.clear();
    if (workshop.open) closeWorkshop(false);
    dispose();
    root.replaceChildren();
  };
}
