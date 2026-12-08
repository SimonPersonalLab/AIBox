import { createCourseMotion } from "./courseMotion";
import { createCourseTutor } from "./courseTutor";
import { createCourseDialogs } from "./courseDialogs";
import {
  mark, target, question, documents, groundedAnswer, plainAnswer,
  stages, pipelineNames, pipelineAsks, recallNames, sizeNames, introBrief,
  stageBriefs, pipelineBriefs, chunkCaseBriefs, wrongChoices, topics,
} from "./courseLessons";

const completedTraceTargets = { "trace-booking": "lab-booking", "challenge-trace": "booking-cut-mark" };

export function mountRagCourse(root, lifecycle, { initialStage, restored, onExperiment }) {
  const motion = createCourseMotion(root, lifecycle);
  const { $, $$, make, icon, reducedMotion, compactLayout, clamp, pause, painted, LiquidSlider, FluidStreamer } = motion;
  const { requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, ResizeObserver, listen, animate } = lifecycle;
  const state = {
    stage: 0,
    mode: restored?.course?.mode === "grounded" ? "grounded" : "plain",
    node: [0, 1, 2, 3].includes(restored?.course?.node) ? restored.course.node : 0,
    pin: ["A", "B", "C", "Q"].includes(restored?.course?.pin) ? restored.course.pin : "B",
    size: [30, 120, 300].includes(restored?.chunkSize) ? restored.chunkSize : 120,
    recall: Object.hasOwn(recallNames, restored?.retrieval) ? restored.retrieval : "semantic",
    solved: restored?.course?.solved === true,
    evidence: null,
  };
  let chunkCase = Object.hasOwn(chunkCaseBriefs, restored?.course?.chunkCase) ? restored.course.chunkCase : "whole";

  function sandboxTrace(headline, steps, summary, tone = "cool") {
    return { headline, steps, summary, tone };
  }

  const app = $("#rag-course-studio");
  const workspace = $("#workspace");
  const splitter = $("#splitter");
  const sandboxScroll = $("#sandbox-scroll");
  const stageViews = $$(".stage-view", sandboxScroll);
  const { annotator, theater, sequence } = createCourseTutor({
    root, workspace, lifecycle, motion, jumpTo, scrollToEvidence, lessonContext, contextMatches, restoreMarkContext,
    resolveReplayTarget: (id, found) => state.solved && !found ? completedTraceTargets[id] || id : id,
  });
  const compareStreamer = new FluidStreamer($("#compare-answer"));
  const labStreamer = new FluidStreamer($("#lab-answer"));
  const compareSwitch = new LiquidSlider($("#compare-switch"), changeMode);
  const chunkCaseSwitch = new LiquidSlider($("#chunk-choices"), changeChunkCase);
  const sizeSwitch = new LiquidSlider($("#size-switch"), value => changeLab("size", Number(value)));
  const recallSwitch = new LiquidSlider($("#recall-switch"), value => changeLab("recall", value));
  const stageDock = new LiquidSlider($("#stage-dock"), value => selectStage(Number(value)));
  const modeSwitch = new LiquidSlider($("#mode-switch"), surface => {
    if (surface === "experiment") openSharedLab();
    else if (handoffTimer) {
      clearTimeout(handoffTimer);
      handoffTimer = null;
      handoffTransition?.cancel();
    }
  });

  let liveRatio = stages[0].ratio;
  let drag = null;

  function applyRatio(ratio) {
    liveRatio = ratio;
    workspace.style.setProperty("--left-ratio", ratio.toFixed(4));
    const left = Math.round(ratio * 100);
    $("#split-value").textContent = left + " : " + (100 - left);
    splitter.setAttribute("aria-valuenow", String(left));
    splitter.setAttribute("aria-valuetext", "AI 导师占 " + left + "%，认知沙盘占 " + (100 - left) + "%");
  }

  function splitGeometry() {
    const gap = parseFloat(getComputedStyle(workspace).columnGap);
    const rect = workspace.getBoundingClientRect();
    const usable = rect.width - gap;
    const min = Math.max(.25, Math.min(.32, 248 / usable));
    const max = Math.min(.72, Math.max(.54, (usable - 315) / usable));
    splitter.setAttribute("aria-valuemin", String(Math.ceil(min * 100)));
    splitter.setAttribute("aria-valuemax", String(Math.floor(max * 100)));
    return { usable, min, max };
  }

  splitter.addEventListener("pointerdown", event => {
    if (event.button !== 0 || drag) return;
    const { usable, min, max } = splitGeometry();
    const visibleRatio = $("#tutor-panel").getBoundingClientRect().width / usable;
    drag = { id: event.pointerId, startX: event.clientX, ratio: visibleRatio, min, max, usable };
    workspace.classList.add("dragging");
    applyRatio(visibleRatio);
    splitter.focus({ preventScroll: true });
    splitter.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  splitter.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    applyRatio(clamp(drag.ratio + (event.clientX - drag.startX) / drag.usable, drag.min, drag.max));
  });

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { min, max } = drag;
    drag = null;
    workspace.classList.remove("dragging");
    const dragStage = state.stage;
    const original = stages[dragStage].ratio;
    const snapPoint = Math.abs(liveRatio - original) < .045 ? original : Math.round(liveRatio / .025) * .025;
    requestAnimationFrame(() => {
      if (!drag && state.stage === dragStage) applyRatio(clamp(snapPoint, min, max));
    });
  }

  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) splitter.addEventListener(event, endDrag);
  splitter.addEventListener("dblclick", () => applyRatio(stages[state.stage].ratio));
  splitter.addEventListener("keydown", event => {
    const { min, max } = splitGeometry();
    let destination;
    if (event.key === "ArrowLeft") destination = liveRatio - .025;
    else if (event.key === "ArrowRight") destination = liveRatio + .025;
    else if (event.key === "Home") destination = min;
    else if (event.key === "End") destination = max;
    else if (event.key === "Enter") destination = stages[state.stage].ratio;
    else return;
    event.preventDefault();
    applyRatio(clamp(destination, min, max));
  });
  const workspaceResize = new ResizeObserver(() => {
    if (!compactLayout.matches) splitGeometry();
  });
  workspaceResize.observe(workspace);

  function setTag(target, kind, text) {
    target.replaceChildren(icon(kind), make("span", "", text));
  }

  function setEvidence(id) {
    $$("[data-evidence]", sandboxScroll).forEach(element => {
      element.classList.toggle("evidence-hit", element.dataset.evidence === id && !element.closest("[hidden]"));
    });
  }

  function clearEvidence() {
    state.evidence = null;
    setEvidence(null);
    $$(".citation[aria-pressed='true']").forEach(button => button.setAttribute("aria-pressed", "false"));
  }

  async function renderCompare(options) {
    const grounded = state.mode === "grounded";
    const source = $("#compare-source");
    $("#compare-result").dataset.tone = grounded ? "jade" : "warm";
    setTag($("#compare-tag"), grounded ? "check" : "alert", grounded ? "有据可查" : "私有知识幻觉");
    source.classList.toggle("mounted", grounded);
    $("#source-state").textContent = grounded ? "已命中片段 B" : "当前未查手册";
    $("#decision-plain").hidden = grounded;
    $("#decision-grounded").hidden = !grounded;
    const completed = await compareStreamer.start(grounded ? groundedAnswer("grounded") : plainAnswer, options);
    if (completed && grounded) $("#compare-answer .citation").id = "grounded-citation";
    return completed;
  }

  function comparisonTrace() {
    return state.mode === "grounded"
      ? sandboxTrace("查找期末周规则", ["读取校园手册", "定位期末周特例", "核对闭馆与预约时间"], "已定位手册片段 B")
      : sandboxTrace("组织模型回答", ["识别开放时段问题", "归纳常见开放安排", "生成回答"], "回答已生成", "warm");
  }

  function comparisonReview() {
    return state.mode === "grounded" ? {
      steps: ["识别期末周适用范围", "召回日常规则和期末特例", "用片段 B 核对地点与预约"],
      summary: "检索完成 · 命中 2 处知识切片",
      answer: [
        "看到变化了吗？模型没重训。检索把手册 B 片段补进这一轮，它读到了 " + mark("grounded-closing", "highlight", "jade", "23:30 闭馆") + "，也读到了通宵前要 " + mark("source-booking", "highlight", "jade", "22:00 前完成线上预约") + "并刷卡。",
        "点右侧答复的 " + mark("grounded-citation", "circle", "jade", "[1] 出处") + "，看看这两个时间是不是来自同一条期末周规则。"
      ]
    } : introBrief;
  }

  function changeMode(mode) {
    state.mode = mode;
    clearEvidence();
    sequence.run({
      visual: comparisonTrace(),
      present: signal => renderCompare({ signal }),
      receipt: "你切换至：" + (mode === "grounded" ? "挂载知识库（RAG）" : "纯模型（无知识库）"),
      brief: comparisonReview()
    });
  }
  function splitText(text, limit) {
    const sentences = text.match(/[^，；。]+[，；。]?/gu) || [text];
    const pieces = [];
    let buffer = "";
    for (const sentence of sentences) {
      const parts = Array.from(sentence);
      for (let start = 0; start < parts.length; start += limit) {
        const part = parts.slice(start, start + limit).join("");
        if (buffer && Array.from(buffer + part).length > limit) {
          pieces.push(buffer);
          buffer = "";
        }
        buffer += part;
      }
    }
    if (buffer) pieces.push(buffer);
    return pieces;
  }

  function chunkTitle(document, text) {
    if (document.id === "B" && text.includes("23:30")) return "闭馆时段";
    if (document.id === "B" && text.includes("通宵模式")) return "通宵安排";
    if (document.id === "B" && text.includes("线上预约")) return "预约条件";
    if (document.id === "A" && text.includes("20:00")) return "日常周末";
    return document.title;
  }

  function libraryChunks(size) {
    if (size === 300) {
      const [daily, finals, archive] = documents;
      return [
        { key: "A+B", title: "日常与期末合并", sources: ["A", "B"], text: daily.text + finals.text },
        { key: "C", title: archive.title, sources: ["C"], text: archive.text, archived: true }
      ];
    }
    return documents.flatMap(document => splitText(document.text, size).map((text, index) => ({
      key: document.id + (size === 30 ? String(index + 1) : ""),
      title: size === 30 ? chunkTitle(document, text) : document.title,
      sources: [document.id],
      text,
      archived: Boolean(document.archived)
    })));
  }

  function matchScore(chunk, method) {
    const { text, key, archived } = chunk;
    if (archived) return text.includes("18:00") ? .91 : .41;
    if (method === "keyword") {
      if (key === "A+B") return .81;
      if (text.includes("周六及周日")) return .87;
      if (text.includes("23:30")) return .78;
      if (text.includes("通宵模式")) return .69;
      return .43;
    }
    if (key === "B") return .94;
    if (key === "A") return .79;
    if (key === "A+B") return .83;
    if (text.includes("23:30")) return .89;
    if (text.includes("通宵模式")) return .86;
    if (text.includes("20:00")) return .74;
    if (text.includes("线上预约")) return .61;
    return .46;
  }

  function inspectLab() {
    const chunks = libraryChunks(state.size);
    const limit = state.recall === "keyword" ? 1 : 2;
    const ranked = chunks
      .filter(chunk => state.recall === "archive" || !chunk.archived)
      .map(chunk => ({ ...chunk, score: matchScore(chunk, state.recall) }))
      .sort((first, second) => second.score - first.score);
    const hits = ranked.slice(0, limit);
    const has = phrase => hits.some(hit => hit.text.includes(phrase));
    return { chunks, ranked, hits, finals: has("23:30"), overnight: has("24 小时通宵"), booking: has("22:00 前"), daily: has("20:00"), archived: hits.some(chunk => chunk.archived) };
  }

  function labReply(report) {
    if (report.archived) {
      const answer = report.finals
        ? ["召回文档给出了两个时间。期末周手册写 **23:30** [1]，2024 年修缮公告写 **18:00** [3]，后者已经失效。"]
        : ["**18:00** 来自 2024 年修缮公告 [3]，当时的临时安排已经失效。当前期末周的开放规则仍需核对。"];
      if (report.overnight && report.booking) answer.push("按期末周手册，灯塔自习室 **24 小时开放**，须刷卡并在 **22:00 前线上预约** [1]。");
      else if (report.finals) answer.push("通宵安排与入场条件未被完整召回。");
      return { tone: "warm", mark: "版本冲突", answer };
    }
    if (report.finals && report.overnight && report.booking) return { tone: "jade", mark: "证据完整", answer: groundedAnswer("lab-result") };
    if (report.finals && report.overnight) {
      return { tone: "warm", mark: "预约证据缺失", answer: ["期末周周六主馆 **23:30 闭馆**。三楼东区「灯塔自习室」**24 小时开放** [1]。", "已召回的片段缺少预约时限和入场条件。"] };
    }
    if (report.daily) {
      return { tone: "warm", mark: "命中日常规则", answer: ["日常教学周周六主馆 **20:00 闭馆** [2]。当前召回的是日常条款，期末周闭馆时间与通宵安排仍需查找。"] };
    }
    return { tone: "warm", mark: "适用条件待补齐", answer: ["当前片段只支持部分开放信息。请补充期末周条款，再核对闭馆时间和预约条件。"] };
  }

  function emphasizeText(target, text) {
    for (const part of text.split(/(23:30|24 小时通宵|22:00 前完成线上预约)/gu)) {
      if (!/^(?:23:30|24 小时通宵|22:00 前完成线上预约)$/u.test(part)) {
        target.append(document.createTextNode(part));
        continue;
      }
      const emphasis = make("strong", "", part);
      if (part.startsWith("22:00")) emphasis.id = "lab-booking";
      target.append(emphasis);
    }
  }

  function renderCuts(report) {
    const fragments = report.chunks.filter(chunk => chunk.sources.includes("B"));
    const target = $("#chunks");
    target.replaceChildren();
    for (const chunk of fragments) {
      const brokenBooking = state.size === 30 && chunk.text.includes("线上预约");
      if (brokenBooking) {
        const cut = make("div", "cut-caption");
        cut.id = "booking-cut-mark";
        cut.append(icon("cut"), make("span", "", "刀口 · 预约条件另起一片"));
        target.append(cut);
      }
      const piece = make("p", "chunk-piece");
      piece.dataset.evidence = "B";
      piece.classList.toggle("is-cut", state.size === 30);
      piece.classList.toggle("booking-cut", brokenBooking);
      if (state.size === 30) piece.append(make("strong", "", chunk.key + "　"));
      emphasizeText(piece, chunk.text);
      target.append(piece);
    }
    $("#chunk-count").textContent = state.size === 300 ? "A 与 B 合并" : "片段 B · " + fragments.length + " 片";
    $("#chunk-note").textContent = state.size === 30
      ? "开馆时段、通宵安排与预约条件各自参与排序。"
      : state.size === 300
        ? "日常条款和期末特例共用一个相似度分值。"
        : "同一片保留期末时段、通宵安排和预约门槛。";
  }

  function renderRanks(report) {
    const target = $("#rank-list");
    target.replaceChildren();
    const firstArchive = report.ranked.findIndex(chunk => chunk.archived);
    for (const [index, chunk] of report.ranked.slice(0, 3).entries()) {
      const row = make("li", "rank-row");
      const name = make("div", "rank-name");
      row.classList.toggle("is-hit", index < report.hits.length);
      row.classList.toggle("is-archive", chunk.archived);
      row.setAttribute("aria-label", chunk.key + "，" + chunk.title + "，" + chunk.score.toFixed(2) + (index < report.hits.length ? "，已召回" : "，未召回"));
      const label = make("b", "", chunk.key + " · " + chunk.title);
      if (index === firstArchive) label.id = "lab-archive";
      else if (index === 0) label.id = "lab-first-hit";
      name.append(label, make("span", "", chunk.score.toFixed(2)));
      const bar = make("div", "energy");
      bar.style.setProperty("--score", (chunk.score * 100).toFixed(1) + "%");
      bar.setAttribute("aria-hidden", "true");
      row.append(name, bar);
      target.append(row);
    }
    $("#rank-count").textContent = report.hits.length + " 条入选";
    $("#rank-note").textContent = state.recall === "archive"
      ? "相似度会把旧公告带进来，有效期要单独筛选。"
      : state.recall === "keyword"
        ? "按字词重合取第一条，期末周和日常可能混在一起。"
        : "按语义取前两条，已失效公告被过滤。";
  }

  function renderLab(report, options) {
    renderCuts(report);
    renderRanks(report);
    const reply = labReply(report);
    $("#lab-result").dataset.tone = reply.tone;
    setTag($("#lab-tag"), reply.tone === "jade" ? "check" : "alert", reply.mark);
    return labStreamer.start(reply.answer, options);
  }

  function changeLab(field, value) {
    state[field] = value;
    clearEvidence();
    const report = inspectLab();
    const onSize = field === "size";
    let closeReading;
    if (onSize) {
      closeReading = {
        30: "记得切得过碎会怎样吗？这道" + mark("booking-cut-mark", "circle", "cobalt", "切片断口") + "让召回能拿到「可通宵」，却可能漏掉 B4 的 " + mark("lab-booking", "highlight", "amber", "22:00 前完成线上预约") + "。",
        120: "120 字沿期末周特例的边界保住了 " + mark("lab-booking", "highlight", "jade", "22:00 前完成线上预约") + "。找回一条规则，才有机会把资格和条件一起带回来。",
        300: "日常和期末两套规则合到一片，模型会先看到哪条？看看" + mark("chunk-count", "circle", "cobalt", "合并后的切片") + "。块越大，无关时段就越容易一起挤进上下文，像把整本手册塞入时一样。"
      }[value];
    } else {
      closeReading = {
        semantic: "用嵌入比较意思，才能把「期末周」和「通宵」一起算进去。看" + mark("lab-first-hit", "circle", "cobalt", "排在首位的片段") + "，它同时带回了哪些条件？",
        keyword: "只按字面重合，比起「期末周」可能更容易认出「周六」。看看" + mark("lab-first-hit", "circle", "cobalt", "关键词首位") + "。如果它适用日常教学周，就不能把 20:00 当作期末规则。",
        archive: "相似度能发现「周末」「闭馆」，能发现条款已经失效吗？这条" + mark("lab-archive", "circle", "amber", "2024 旧公告") + "也参与了排序。要让生成端拿到有效证据，得再查公告生效日期。"
      }[value];
    }
    const observation = report.archived
      ? "这次召回含 2024 年公告。读答案前先核对公告的恢复日期。"
      : report.finals && report.booking
        ? "这次保留了 **23:30** 和 **22:00 前预约**。是哪一片把两条时间连起来的？ [1]"
        : report.finals
          ? "这次找到了 **23:30**，预约门槛还在原文，但没有被接进回答。"
          : "当前命中日常条款。试试保留「期末周」的语义线索，再找特例。";
    const hitNames = report.hits.map(hit => hit.key).join("、");
    sequence.run({
      visual: labTrace(report),
      present: signal => renderLab(report, { signal }),
      receipt: "你切换至：" + (onSize ? "切片粒度 " + sizeNames[value] : "召回方式 " + recallNames[value]),
      brief: {
        tone: report.archived || !report.booking ? "warm" : "cool",
        steps: ["重排当前切片", "检查已召回 " + hitNames, "核对 22:00 前预约是否入选"],
        summary: "已核对 · 召回 " + hitNames,
        answer: [closeReading, observation]
      }
    });
  }

  function labTrace(report) {
    return sandboxTrace("重算切片与召回", ["按当前粒度重新切片", "按选择的方式重排片段", "核对入选证据与预约条件"], "已重排 · " + report.hits.length + " 条入选", report.archived || !report.booking ? "warm" : "cool");
  }

  const flowNodes = $$(".pipeline-node");
  let flowSignal = null;

  function stopFlow() {
    flowSignal = null;
    flowNodes.forEach(node => node.classList.remove("flow-active", "flow-passed"));
  }

  function selectPipeline(index, review = true) {
    state.node = index;
    flowNodes.forEach((node, position) => node.setAttribute("aria-pressed", String(position === index)));
    $$("[data-inspect]").forEach((pane, position) => { pane.hidden = position !== index; });
    if (index === 0) chunkCaseSwitch.snap();
    if (state.stage === 1) updateQuickAsks();
    if (!review) return;
    stopFlow();
    clearEvidence();
    sequence.run({
      visual: pipelineTrace(index),
      receipt: "你查看了：" + pipelineNames[index],
      brief: pipelineReview(index)
    });
  }

  function pipelineTrace(index) {
    return sandboxTrace("展开" + pipelineNames[index], pipelineReview(index).steps, pipelineNames[index] + " · 已就绪");
  }

  function pipelineReview(index) {
    return index === 0 ? chunkCaseBriefs[chunkCase] : pipelineBriefs[index];
  }

  function showChunkCase(value) {
    chunkCase = value;
    chunkCaseSwitch.select(value);
    $$("[data-chunk-case]").forEach(pane => { pane.hidden = pane.dataset.chunkCase !== value; });
  }

  function changeChunkCase(value) {
    showChunkCase(value);
    clearEvidence();
    const labels = { whole: "为什么不整本全塞", fine: "切得很碎行不行", balanced: "恰到好处的切块" };
    const brief = chunkCaseBriefs[value];
    sequence.run({
      visual: sandboxTrace("对照切块方式", brief.steps, "切块示意已展开"),
      receipt: "你查看了：" + labels[value],
      brief
    });
  }

  async function lightFlow(signal) {
    flowSignal = signal;
    try {
      for (const node of flowNodes) {
        if (signal.aborted) return false;
        node.classList.add("flow-active");
        if (!await pause(reducedMotion.matches ? 85 : 260, signal)) return false;
        node.classList.replace("flow-active", "flow-passed");
      }
      return await pause(200, signal);
    } finally {
      if (flowSignal === signal) stopFlow();
    }
  }

  function replayFlow() {
    sequence.run({
      visual: sandboxTrace("重放检索光流", ["排列四个检索节点", "沿光纤追踪片段", "检查证据是否传到生成"], "四步光流已播放"),
      present: lightFlow,
      receipt: "你重放了：检索光流",
      brief: {
        steps: ["从手册中提取可检索片段", "把语义命中的证据排序", "观察证据进入生成上下文"],
        summary: "已追踪 · 4 个检索步骤",
        answer: ["从" + mark("pipeline", "circle", "cobalt", "四个发光节点") + "可以看出，模型先准备文档，再比较语义、选证据，最后组织回答。", "当答案漏掉一个条件，就沿这条链往回找它在哪一步丢失。"]
      }
    });
  }

  const pinDetails = {
    Q: { target: "semantic-query", label: "提问", coordinates: "[0.89, 0.86, 0.21, …]", line: "提问后，用同一模型算出这串数字。" },
    A: { target: "semantic-a", label: "片段 A · 0.79", coordinates: "[0.77, 0.65, 0.28, …]", line: "片段 A 涉及周六、周日，但适用日常教学周。" },
    B: { target: "semantic-b", label: "片段 B · 0.94", coordinates: "[0.91, 0.84, 0.19, …]", line: "片段 B 同时覆盖期末周、周末和通宵安排。" },
    C: { target: "semantic-c", label: "片段 C · 0.41", coordinates: "[0.33, 0.42, 0.81, …]", line: "片段 C 属于 2024 年已失效的修缮规则。" }
  };

  function previewPin(pin) {
    const detail = pinDetails[pin];
    $("#plot-readout").replaceChildren(make("p", "", detail.line), make("code", "vector-coordinates", detail.coordinates));
  }

  function selectPin(pin, review = true) {
    state.pin = pin;
    const detail = pinDetails[pin];
    $$(".plot-pin").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.pin === pin)));
    previewPin(pin);
    if (!review) return;
    clearEvidence();
    sequence.run({
      visual: sandboxTrace("比对语义线索", ["读取选中坐标", "核对提问中的限定词", "解释语义距离"], "坐标已定位 · " + detail.label),
      receipt: "你检视了：" + detail.label,
      brief: {
        steps: ["比对提问与片段", "检查时段是否适用", "对照场景内的相似度"],
        summary: "语义线索已整理",
        answer: ["看透镜上的" + mark(detail.target, "circle", "cobalt", detail.label) + "。" + detail.line, "怎样改写提问，会让这条规则离它更近？"]
      }
    });
  }

  flowNodes.forEach((node, index) => node.addEventListener("click", () => selectPipeline(index)));
  $("#replay-flow").addEventListener("click", replayFlow);
  $$(".plot-pin").forEach(pin => {
    const value = pin.dataset.pin;
    pin.setAttribute("aria-describedby", "plot-readout");
    pin.addEventListener("pointerenter", () => previewPin(value));
    pin.addEventListener("pointerleave", () => previewPin(pin === document.activeElement ? value : state.pin));
    pin.addEventListener("focus", () => previewPin(value));
    pin.addEventListener("blur", () => previewPin(pin.matches(":hover") ? value : state.pin));
    pin.addEventListener("click", () => selectPin(value));
  });

  const bookDialog = $("#book-dialog");
  const dialogs = createCourseDialogs(root, app, lifecycle);
  for (const { id, title, text } of documents) {
    const section = make("section", "book-doc");
    section.dataset.book = id;
    section.append(make("h3", "", "片段 " + id + " · " + title), make("p", "", text));
    $("#book-fragments").append(section);
  }

  function openBook(fragment) {
    const parts = $$(".book-doc", bookDialog);
    parts.forEach(part => part.classList.toggle("evidence-hit", part.dataset.book === fragment));
    if (!bookDialog.open) dialogs.open(bookDialog);
    bookDialog.scrollTop = 0;
    const match = parts.find(part => part.dataset.book === fragment);
    if (match && match.getBoundingClientRect().bottom > bookDialog.getBoundingClientRect().bottom - 8) {
      bookDialog.scrollTop = match.offsetTop - 8;
    }
  }

  let handoffTimer = null;
  let handoffTransition;
  function openSharedLab() {
    if (handoffTimer) return;
    modeSwitch.select("experiment");
    if (!reducedMotion.matches) {
      handoffTransition = animate(app, [{ opacity: 1 }, { opacity: .55 }], { delay: 92, duration: 108, fill: "forwards" });
    }
    handoffTimer = setTimeout(() => {
      handoffTimer = null;
      onExperiment({
        chunkSize: state.size,
        overlap: state.size === 120 ? 20 : 0,
        retrieval: state.recall,
        stage: state.stage,
        question,
        documents,
        course: { mode: state.mode, node: state.node, pin: state.pin, solved: state.solved, chunkCase },
      });
    }, reducedMotion.matches ? 0 : 200);
  }
  $("#open-book").addEventListener("click", () => openBook());
  $("#enter-lab").addEventListener("click", openSharedLab);

  function scrollWithinApp(target) {
    const rect = target.getBoundingClientRect();
    const bounds = app.getBoundingClientRect();
    if (rect.top >= bounds.top + 7 && rect.bottom <= bounds.bottom - 7) return;
    app.scrollTo({ top: app.scrollTop + rect.top - bounds.top - 10, behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  function jumpTo(target) {
    scrollWithinApp(target);
    target.focus({ preventScroll: true });
  }

  function scrollToEvidence(target, allowPageScroll = true) {
    const rect = target.getBoundingClientRect();
    if (compactLayout.matches) {
      const bounds = root.getBoundingClientRect();
      if (allowPageScroll && (rect.top < bounds.top || rect.bottom > bounds.bottom)) scrollWithinApp(target);
      return;
    }
    const bounds = sandboxScroll.getBoundingClientRect();
    if (rect.top < bounds.top + 7 || rect.bottom > bounds.bottom - 7) {
      sandboxScroll.scrollTo({ top: sandboxScroll.scrollTop + rect.top - bounds.top - 11, behavior: reducedMotion.matches ? "auto" : "smooth" });
    }
  }

  function eventCite(event) {
    return event.target instanceof Element ? event.target.closest(".citation") : null;
  }

  listen(root, "pointerover", event => {
    const button = eventCite(event);
    if (button) setEvidence(button.dataset.citation);
  });
  listen(root, "focusin", event => {
    const button = eventCite(event);
    if (button) setEvidence(button.dataset.citation);
  });
  listen(root, "pointerout", event => {
    if (eventCite(event)) setEvidence(state.evidence);
  });
  listen(root, "focusout", event => {
    if (eventCite(event)) setEvidence(state.evidence);
  });
  listen(root, "click", event => {
    const button = eventCite(event);
    if (!button) return;
    const id = button.dataset.citation;
    state.evidence = state.evidence === id ? null : id;
    setEvidence(state.evidence);
    $$(".citation").forEach(cite => cite.setAttribute("aria-pressed", String(cite.dataset.citation === state.evidence)));
    if (!state.evidence) return;
    const target = $(".evidence-hit", sandboxScroll);
    if (target) scrollToEvidence(target.closest(".source-quote") || target);
    else openBook(id);
  });
  class ChallengeClock {
    constructor(duration) {
      this.duration = duration;
      this.remaining = duration;
      this.started = null;
      this.frame = 0;
      this.timer = $("#timer");
      this.display = $("#timer-text");
      this.expired = $("#timer-expired");
      this.render(duration);
    }

    render(remaining) {
      const seconds = Math.ceil(remaining / 1000);
      if (this.display.textContent !== String(seconds)) {
        this.display.textContent = String(seconds);
        this.timer.setAttribute("aria-label", "还剩 " + seconds + " 秒");
      }
      const progress = 1 - (reducedMotion.matches ? seconds * 1000 : remaining) / this.duration;
      this.timer.style.setProperty("--elapsed", (progress * 100).toFixed(2));
      this.timer.classList.toggle("near-end", seconds <= 5);
    }

    start() {
      if (this.started !== null || !this.remaining) return;
      this.started = performance.now();
      this.frame = requestAnimationFrame(time => this.tick(time));
    }

    tick(time) {
      const remaining = clamp(this.remaining - (time - this.started), 0, this.duration);
      this.render(remaining);
      if (remaining > 0) {
        this.frame = requestAnimationFrame(next => this.tick(next));
        return;
      }
      this.remaining = 0;
      this.started = null;
      this.frame = 0;
      this.expired.hidden = false;
    }

    pause() {
      if (this.started === null) return;
      this.remaining = clamp(this.remaining - (performance.now() - this.started), 0, this.duration);
      this.started = null;
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.render(this.remaining);
      if (!this.remaining) this.expired.hidden = false;
    }

    reset() {
      this.pause();
      this.remaining = this.duration;
      this.expired.hidden = true;
      this.render(this.remaining);
    }
  }

  const challengeClock = new ChallengeClock(15000);
  const challengeTop = $(".challenge-top");

  function syncClock() {
    const rect = challengeTop.getBoundingClientRect();
    const viewport = root.getBoundingClientRect();
    const sandbox = sandboxScroll.getBoundingClientRect();
    if (state.stage === 3 && !state.solved && !document.hidden && rect.height &&
      rect.bottom > Math.max(viewport.top, sandbox.top) + 4 && rect.top < Math.min(viewport.bottom, sandbox.bottom) - 4) {
      challengeClock.start();
    } else {
      challengeClock.pause();
    }
  }

  listen(document, "visibilitychange", syncClock);
  listen(root, "scroll", syncClock, { passive: true, capture: true });
  new ResizeObserver(syncClock).observe(root);
  new ResizeObserver(syncClock).observe(sandboxScroll);

  const diagnosisButtons = $$("#diagnosis button");

  function chooseDiagnosis(value) {
    if (state.solved) return;
    if (value !== "chunk") {
      const choice = wrongChoices[value];
      diagnosisButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.choice === value)));
      $("#challenge-feedback").hidden = false;
      $("#challenge-feedback").textContent = choice.inline;
      sequence.run({
        visual: sandboxTrace("对照检索日志", ["读取已召回的 B2", "查到已召回的 B3", "核对 B4 的召回状态"], "日志已核对", "warm"),
        receipt: "你选择了：" + choice.label,
        brief: {
          tone: "warm", steps: ["对照小陈回答中已有的线索", "检查 B2 与 B3 的命中状态", "追查预约条件所在的 B4"],
          summary: "已标出 · B4 未进入回答",
          answer: choice.answer
        }
      });
      return;
    }

    sequence.run({
      visual: sandboxTrace("打包知识库节点", ["定位遗落的 B4", "恢复 120 字切片与语义 Top-2", "接通 Query 与 Grounded"], "蓝图配置已核对"),
      present: async signal => {
        state.solved = true;
        challengeClock.pause();
        $("#challenge").hidden = true;
        const blueprint = $("#blueprint");
        blueprint.hidden = false;
        blueprint.classList.add("revealed");
        $("#blueprint-title").focus({ preventScroll: true });
        if (compactLayout.matches) scrollWithinApp(blueprint);
        return pause(reducedMotion.matches ? 0 : 760, signal);
      },
      receipt: "你定位了断点：B4 的预约条件未召回",
      brief: {
        steps: ["核对断口 B3 与 B4", "将期末规则合成完整切片", "打包知识库、参数与端口"],
        summary: "排错完成 · 节点蓝图已生成",
        answer: ["你找对了。30 字把预约条件切进了 B4，Top-2 只取回 B2 和 B3。", "把切片调到 120 字，再用语义 Top-2 找到完整规则。这组配置已经放进" + mark("blueprint-core", "circle", "cobalt", "知识库节点") + "，可以接到 Agent 的提问与回答端口。"]
      }
    });
  }

  diagnosisButtons.forEach(button => button.addEventListener("click", () => chooseDiagnosis(button.dataset.choice)));
  $("#reset-timer").addEventListener("click", () => {
    challengeClock.reset();
    $("#challenge-feedback").hidden = true;
    diagnosisButtons.forEach(button => button.setAttribute("aria-pressed", "false"));
    syncClock();
    diagnosisButtons[0].focus({ preventScroll: true });
    sequence.run({
      visual: sandboxTrace("重看日志断口", ["重新开始计时", "显示 B2 与 B3", "保留 B4 的状态"], "计时已重启"),
      receipt: "你重新开始了：15 秒诊断",
      brief: {
        steps: ["读取已命中的两条片段", "检查预约条件所在的行", "比较三种故障原因"],
        summary: "诊断已重启 · 观察召回状态",
        answer: ["先圈出小陈答对的两件事，再把缺失的" + mark("trace-booking", "highlight", "amber", "预约条件") + "和日志逐行对照。哪一行的内容正确，却没有进入回答？"]
      }
    });
  });

  function updateQuickAsks() {
    const target = $("#quick-asks");
    const key = state.stage === 1 ? "pipeline-" + state.node : String(state.stage);
    if (target.dataset.topic === key) return;
    target.dataset.topic = key;
    target.replaceChildren();
    const questions = state.stage === 1 ? pipelineAsks[state.node] : stages[state.stage].asks;
    for (const question of questions) {
      const button = make("button", "quick-ask");
      button.type = "button";
      button.append(icon("ask"), make("span", "", question));
      button.addEventListener("click", () => sendQuestion(question));
      target.append(button);
    }
  }

  function showStage(index) {
    if (state.stage === index) return false;
    if (drag) {
      const pointer = drag.id;
      drag = null;
      workspace.classList.remove("dragging");
      if (splitter.hasPointerCapture(pointer)) splitter.releasePointerCapture(pointer);
    }
    state.stage = index;
    const stage = stages[index];
    app.dataset.stage = String(index);
    stageDock.select(String(index));
    applyRatio(stage.ratio);
    $("#focus-value").textContent = stage.focus;
    clearEvidence();
    compareStreamer.cancel();
    labStreamer.cancel();
    stopFlow();
    stageViews.forEach((view, position) => { view.hidden = position !== index; });
    sandboxScroll.scrollTop = 0;
    updateQuickAsks();
    syncClock();
    if (index === 0) {
      compareSwitch.snap();
    } else if (index === 1 && state.node === 0) {
      chunkCaseSwitch.snap();
    } else if (index === 2) {
      sizeSwitch.snap();
      recallSwitch.snap();
    }
    return true;
  }

  function stagePresentation() {
    if (state.stage === 0) return {
      visual: comparisonTrace(), present: renderCompare, brief: comparisonReview()
    };
    if (state.stage === 1) return {
      visual: pipelineTrace(state.node), brief: state.node === 0 && chunkCase === "whole" ? stageBriefs[1] : pipelineReview(state.node)
    };
    if (state.stage === 2) {
      const report = inspectLab();
      return { visual: labTrace(report), present: options => renderLab(report, options), brief: stageBriefs[2] };
    }
    if (state.solved) return {
      visual: sandboxTrace("核对蓝图端口", ["读取已修复的节点参数", "接入校园提问", "核对带出处的输出"], "蓝图端口已就绪"),
      brief: {
        steps: ["确认诊断结果", "重读蓝图参数", "检查输入输出端口"],
        summary: "已核对 · 蓝图可载入",
        answer: ["沿连线看：" + mark("blueprint-core", "circle", "cobalt", "知识库节点") + "从 Query 收到提问，检索校园手册，再通过 Grounded 输出带出处的回答。"]
      }
    };
    return {
      visual: sandboxTrace("读取检索日志", ["显示 30 字切片", "标出已召回片段", "定位预约条件所在的行"], "诊断日志已展开"),
      brief: stageBriefs[3]
    };
  }

  function selectStage(index) {
    if (!showStage(index)) return;
    const scene = stagePresentation();
    sequence.run({ visual: scene.visual, present: signal => scene.present?.({ signal }), brief: scene.brief, receipt: "你进入了：" + stages[index].name });
  }

  function refreshStage() {
    const scene = stagePresentation();
    sequence.settled(scene.visual);
    scene.present?.({ instant: true });
  }

  function lessonContext() {
    const { stage, mode, node, pin, size, recall, solved } = state;
    return { stage, mode, node, pin, size, recall, solved, chunkCase };
  }

  function contextMatches(context) {
    if (state.stage !== context.stage) return false;
    if (state.stage === 0) return state.mode === context.mode;
    if (state.stage === 1) return state.node === context.node &&
      (state.node !== 0 || chunkCase === context.chunkCase) && (state.node !== 1 || state.pin === context.pin);
    if (state.stage === 2) return state.size === context.size && state.recall === context.recall;
    return state.solved === context.solved;
  }

  async function restoreMarkContext(context, signal) {
    if (signal.aborted) return;
    sequence.cancel(false);
    const completedTrace = context.stage === 3 && state.solved && !context.solved;
    const stage = completedTrace ? 2 : context.stage;
    const changed = showStage(stage);
    if (stage === 0) {
      state.mode = context.mode;
      compareSwitch.select(state.mode);
    } else if (stage === 1) {
      selectPipeline(context.node, false);
      selectPin(context.pin, false);
      showChunkCase(context.chunkCase);
    } else if (stage === 2) {
      state.size = completedTrace ? 30 : context.size;
      state.recall = completedTrace ? "semantic" : context.recall;
      sizeSwitch.select(String(state.size));
      recallSwitch.select(state.recall);
    }
    refreshStage();
    if (changed && !compactLayout.matches && !reducedMotion.matches) await pause(520, signal);
    if (!signal.aborted) await painted(signal);
  }

  function showComparison(mode) {
    showStage(0);
    state.mode = mode;
    compareSwitch.select(mode);
  }

  function examinePipeline(index) {
    showStage(1);
    selectPipeline(index, false);
  }

  function reviewTopic(topic) {
    switch (topic) {
      case "plain":
      case "grounded":
        showComparison(topic);
        return comparisonReview();
      case "whole":
      case "fine":
      case "balanced":
        examinePipeline(0);
        showChunkCase(topic);
        return chunkCaseBriefs[topic];
      case "embedding":
      case "passage": {
        examinePipeline(1);
        selectPin("B", false);
        if (topic === "embedding") return pipelineBriefs[1];
        return {
          steps: ["读一整条期末规则", "区分词向量和句向量", "记录建库时的坐标"],
          summary: "已定位 · 建库阶段的句向量",
          answer: [
            "变成数字的可以是一个词，也可以是一整条规则。" + mark("embedding-passage", "circle", "cobalt", "片段 B 的句向量") + "同时带着「期末周」「23:30」「通宵预约」的意思。",
            "手册发布或更新时就能把这些片段转成坐标，并保存原文。学生发出问题，才临时算它的坐标去找近邻。"
          ]
        };
      }
      case "retrieval":
        examinePipeline(2);
        return pipelineBriefs[2];
      case "generation":
        examinePipeline(3);
        return pipelineBriefs[3];
      case "archive": {
        const inLab = state.stage === 2 && state.recall === "archive";
        if (!inLab) examinePipeline(0);
        return {
          steps: ["识别公告年份", "核对原文的恢复日期", "区分相似度和有效期"],
          summary: "版本已核对 · 识别旧公告干扰",
          answer: [
            "能搜到的内容就一定还有效吗？" + mark(inLab ? "lab-archive" : "pipeline-chunk-c", "circle", "amber", "片段 C 的旧修缮公告") + "也写着周末闭馆，却在 2024 年 11 月就恢复正常了 [3]。",
            "语义相似度只告诉我们内容像不像。先按有效期筛去旧文档，再去比距离。可以到「亲手调参」对照语义 Top-2 和含旧公告。"
          ]
        };
      }
      case "editor": {
        showStage(3);
        return {
          steps: ["定位知识库节点", "核对切块与检索参数", "检查两个端口"],
          summary: "已定位 · 从课程到编辑器",
          answer: [
            state.solved
              ? "这张" + mark("blueprint-core", "circle", "cobalt", "知识库节点蓝图") + "带着手册和检索设置。Query 接收提问，Grounded 把回答和出处一起交出去。"
              : "先看" + mark("challenge-trace", "circle", "cobalt", "召回日志") + "里 B4 的状态。排错把切块与找证据的结果串起来，蓝图会把这些设置带进编辑器。",
            "点顶部「实验」也能直接进入，比较知识库和生成节点之间传递的是哪些片段。"
          ]
        };
      }
      case "booking":
        if (state.stage !== 3 || state.solved) {
          showComparison("grounded");
          return comparisonReview();
        }
        return {
          steps: ["定位预约条件", "对照日志中的 B4", "核对这条规则是否进入上下文"],
          summary: "已找到 · 通宵的入场条件",
          answer: [
            "先找到" + mark("trace-booking", "highlight", "amber", "22:00 前完成线上预约") + "在哪一行。光知道 24 小时开放，够不够回答怎么进自习室？",
            "再看 B4 的召回状态。原文里有条件，回答漏掉它，问题可能出在哪一步？"
          ]
        };
    }
  }

  function sendQuestion(text) {
    const clean = text.trim();
    if (!clean) return;
    theater.question(clean);
    const previous = lessonContext();
    const match = topics.find(([test]) => test.test(clean));
    let brief;
    if (match) {
      brief = reviewTopic(match[1]);
    } else {
      const [which, wording, next] = [
        ["source-booking", "预约条件", "先找到闭馆时间、通宵地点和入场条件。这三个判断有没有落在同一条规则里？"],
        [
          [({ whole: "chunk-whole-risk", fine: "chunk-break", balanced: "chunk-overlap" })[chunkCase], "切块的边界", "把通宵资格和预约时间看成一条完整规则，再试着改变切法。"],
          ["embedding-neighbors", "相似的词向量", "看看两个词用字不同，为什么嵌入后仍然靠得很近。"],
          ["query-vector", "提问向量", "核对手册是什么时候存入的，提问又是什么时候才换成坐标的。"],
          ["prompt-recalled", "刚召回的原文", "在最终回答点 [1]，核对证据是不是支持了所有关键条件。"]
        ][state.node],
        ["cut-heading", "原文切片", "固定一个参数，只改另一个。比较入选片段，观察哪个变化影响了答案。"],
        state.solved
          ? ["blueprint-core", "节点蓝图", "先检查带入的知识库和参数，再沿连线核对两端端口。"]
          : ["challenge-trace", "检索日志", "核查预约条件在第几片，以及那一片有没有进入回答。"]
      ][state.stage];
      brief = {
        steps: ["提取一个可以验证的判断", "定位当前阶段的关键证据", "核对期末周规则"],
        summary: "已整理 · 从一条判断出发",
        answer: ["我们从" + mark(which, state.stage === 0 ? "highlight" : "circle", "cobalt", wording) + "找一个能验证的判断：通宵前需要在 22:00 前完成线上预约 [1]。", next]
      };
    }
    const scene = stagePresentation();
    const refresh = !contextMatches(previous) || workspace.dataset.sequence === "sandbox";
    sequence.run({
      visual: sandboxTrace("定位提问相关线索", brief.steps, "相关线索已定位", brief.tone),
      present: signal => refresh ? scene.present?.({ signal }) : true,
      brief
    });
  }

  const askText = $("#ask-text");
  const askForm = $("#ask-form");
  let composing = false;

  function resizeInput() {
    askText.style.height = "";
    if (!askText.value) return;
    askText.style.height = Math.min(112, askText.scrollHeight + 1) + "px";
  }

  askText.addEventListener("compositionstart", () => { composing = true; });
  askText.addEventListener("compositionend", () => { composing = false; });
  askText.addEventListener("input", resizeInput);
  askText.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing && !composing && event.keyCode !== 229) {
      event.preventDefault();
      askForm.requestSubmit();
    }
  });
  askForm.addEventListener("submit", event => {
    event.preventDefault();
    if (composing) return;
    const text = askText.value.trim();
    askText.focus({ preventScroll: true });
    if (!text) return;
    askText.value = "";
    resizeInput();
    sendQuestion(text);
  });
  new ResizeObserver(resizeInput).observe($("#ask-form"));

  $("#mentor-jump").addEventListener("click", () => jumpTo($("#tutor-panel")));
  if (state.solved) {
    $("#challenge").hidden = true;
    $("#blueprint").hidden = false;
  }
  if (initialStage !== 0) showStage(initialStage);
  else {
    updateQuickAsks();
    applyRatio(stages[0].ratio);
  }
  compareSwitch.select(state.mode);
  sizeSwitch.select(String(state.size));
  recallSwitch.select(state.recall);
  showChunkCase(chunkCase);
  selectPipeline(state.node, false);
  selectPin(state.pin, false);
  if (!compactLayout.matches) splitGeometry();
  theater.question(question);
  const scene = stagePresentation();
  sequence.run({ visual: scene.visual, present: signal => scene.present?.({ signal }), brief: scene.brief });

  return () => {
    sequence.cancel();
    compareStreamer.cancel();
    labStreamer.cancel();
    challengeClock.pause();
    if (drag && splitter.hasPointerCapture(drag.id)) splitter.releasePointerCapture(drag.id);
  };
}
