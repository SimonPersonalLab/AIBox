export const DEFAULT_CORPUS = [
  { id: "A", title: "日常开放规则", text: "日常教学周内，主馆周一至周五开放时间为 08:00–22:00；周六及周日开放时间为 08:00–20:00，各阅览室于闭馆前 15 分钟停止入馆。" },
  { id: "B", title: "期末周特例与通宵区", text: "第 17–18 期末复习周期间，主馆每日延长闭馆至 23:30（含周六、周日）；三楼东区「灯塔自习室」同步开启 24 小时通宵模式，需刷校园一卡通并在 22:00 前完成线上预约。" },
  { id: "C", title: "2024 秋季修缮旧公告", text: "2024 年秋季馆舍修缮通知：因空调系统检修，三楼东区自习室临时关闭，周末主馆统一 18:00 闭馆（已于 2024 年 11 月恢复正常）。", archived: true }
];

export const SCENARIOS = [
  { label: "核心规则", question: "期末周图书馆周六几点闭馆？可以通宵自习吗？" },
  { label: "越界提问", question: "学校游泳馆学生次卡多少钱？需要带泳帽吗？" },
  { label: "口语问答", question: "期末周三楼通宵自习咋进？有什么福利吗？" }
];
export const RETRIEVAL = { semantic: "语义 Top-2", keyword: "关键词 Top-1", archive: "含旧公告" };

export const CORE_PAIRS = [["query", "chunk"], ["chunk", "retrieve"], ["retrieve", "generate"], ["generate", "output"]];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createLabEngine(nodes, edges, corpus) {
  function reachable(id, backwards = false) {
    const found = new Set([id]);
    const queue = [id];
    for (let index = 0; index < queue.length; index++) {
      for (const edge of edges.values()) {
        const next = backwards ? edge.start : edge.end;
        if ((backwards ? edge.end : edge.start) !== queue[index] || found.has(next)) continue;
        found.add(next);
        queue.push(next);
      }
    }
    return found;
  }
  function sortGraph(scope) {
    const selectedEdges = [...edges.values()].filter(edge => scope.has(edge.start) && scope.has(edge.end));
    const indegree = new Map([...scope].map(id => [id, 0]));
    for (const edge of selectedEdges) indegree.set(edge.end, indegree.get(edge.end) + 1);
    const sorted = [...scope].filter(id => !indegree.get(id));
    for (let index = 0; index < sorted.length; index++) {
      for (const edge of selectedEdges) {
        if (edge.start !== sorted[index]) continue;
        indegree.set(edge.end, indegree.get(edge.end) - 1);
        if (indegree.get(edge.end) === 0) sorted.push(edge.end);
      }
    }
    return { sorted, edges: selectedEdges };
  }
  function planGraph() {
    const downstream = reachable("query");
    const complete = downstream.has("output");
    const inputs = [...nodes.values()].filter(node => node.kind === "knowledge" || (node.kind === "custom" && node.config.role === "knowledge"));
    const used = new Set(complete ? [...reachable("output", true)].filter(id => downstream.has(id)) : downstream);
    for (const source of inputs) {
      for (const id of [...used]) {
        const before = reachable(id, true);
        if (!before.has(source.id)) continue;
        for (const candidate of reachable(source.id)) if (before.has(candidate)) used.add(candidate);
      }
    }
    const graph = sortGraph(used);
    const gap = complete ? null
      : CORE_PAIRS.find(([a, b]) => nodes.has(a) && nodes.has(b) && downstream.has(a) && !downstream.has(b))
        || [graph.sorted.findLast(id => downstream.has(id)), "output"];
    return { ...graph, complete, gap };
  }

  const CONCEPTS = [
    ["finals", 2.5, /期末|考试周|复习周/], ["library", 1, /图书馆|主馆|馆舍|阅览室/],
    ["weekend", 1.35, /周末|周六|周日|星期六|礼拜六/], ["close", 1.5, /闭馆|关门|打烊/],
    ["overnight", 2.15, /通宵|过夜|24\s*小时|整晚/], ["study", 1.2, /自习|温习|灯塔/],
    ["admission", 1.15, /咋进|入场|入馆|怎么进|刷卡|如何进|一卡通|进门/],
    ["floor", 1.1, /三楼|3\s*楼|第三层|东区|灯塔/], ["booking", 1.6, /预约|订位|预订|占座/],
    ["perk", 1.15, /福利|免费|赠送|热饮|领取|供应/], ["coffee", 1.6, /咖啡|热饮/],
    ["swim", 3, /泳池|游泳|泳馆|泳帽|下水/], ["price", 1.4, /多少[钱元]|收费|价格|次卡|票价|付费/],
    ["cap", 1.2, /泳帽/], ["repair", 1.25, /修缮|维修|检修|改造|装修/],
    ["weekday", 1.2, /周一|周五|工作日|平日|日常/], ["open", 1, /开放|开门|营业/]
  ];
  const norm = (value) => value.normalize("NFKC").toLowerCase();
  const getConcepts = (value) => new Map(CONCEPTS.filter(([, , pattern]) => pattern.test(value)).map(([key, weight]) => [key, weight]));
  function lexicalTerms(value) {
    const words = norm(value).match(/[a-z0-9]+|[\p{Script=Han}]+/gu) || [];
    const terms = new Set();
    for (const word of words) {
      if (!/[\p{Script=Han}]/u.test(word)) terms.add(word);
      else for (let index = 0; index < word.length - 1; index++) terms.add(word.slice(index, index + 2));
    }
    return terms;
  }
  function textFeatures(text) {
    const normalized = norm(text);
    return { concepts: getConcepts(normalized), lexical: lexicalTerms(normalized) };
  }
  function splitCorpus(documents, size, overlap) {
    return documents.flatMap(doc => {
      const chars = Array.from(doc.text);
      const slices = [];
      for (let start = 0; start < chars.length; start += size - overlap) {
        const end = Math.min(start + size, chars.length);
        const id = chars.length <= size ? doc.id : doc.id + "." + (slices.length + 1);
        slices.push({ ...doc, source: doc.id, id, text: chars.slice(start, end).join("") });
        if (end === chars.length) break;
      }
      return slices;
    });
  }
  function matchScore(query, fragment, method) {
    const content = textFeatures(fragment.text);
    const title = textFeatures(fragment.title);
    const total = [...query.concepts.values()].reduce((sum, weight) => sum + weight, 0);
    const matched = [...query.concepts].reduce((sum, [key, weight]) => sum + weight * (content.concepts.has(key) ? 1 : title.concepts.has(key) ? .29 : 0), 0);
    const common = [...query.lexical].filter(term => content.lexical.has(term)).length;
    const titleMatches = [...query.lexical].filter(term => title.lexical.has(term) && !content.lexical.has(term)).length;
    const terms = common + titleMatches * .23;
    const lexical = terms ? .79 * (1 - Math.exp(-terms / 4.8)) + .19 * terms / Math.max(query.lexical.size, 1) : 0;
    let score = method === "keyword" || !total ? lexical : .89 * matched / total + .11 * lexical;
    if (query.concepts.has("finals") && content.concepts.has("finals") && method !== "keyword") score += .018;
    if (fragment.archived && score > .19 && method === "archive") score += .35;
    if (fragment.archived && method === "semantic") score *= .83;
    return clamp(score, 0, .99);
  }

  function applyRewrite(value, node) {
    if (node.kind === "rewrite") {
      if (!/期末|自习|通宵|闭馆|图书馆|灯塔/.test(value)) return value;
      let query = value.replace(/咋进|咋进去|怎么进/g, "如何入馆").replace(/有啥福利/g, "免费福利");
      if (!/图书馆|主馆/.test(query)) query += " 图书馆";
      if (/通宵|入馆|自习/.test(query) && !/预约/.test(query)) query += " 线上预约与入馆条件";
      return query;
    }
    const rule = node.config.content.trim();
    const replacement = rule.match(/把[「『“"](.+?)[」』”"]\s*(改为|换成|替换为)[「『“"](.+?)[」』”"]/);
    if (replacement) return value.replaceAll(replacement[1], replacement[3]);
    const terms = rule.match(/[「『“"]([^」』”"]+)[」』”"]/g)?.map(part => part.slice(1, -1)).join(" ")
      || rule.replace(/^(自动)?(补全|补充|追加|加入)(关键词)?[：:\s]*/, "").replace(/[。；]+$/, "");
    return !terms || value.includes(terms) ? value : value + " " + terms;
  }
  const BOOKING = /22:00\s*前(?:完成)?线上预约/;
  const OVERNIGHT = /24\s*小时通宵/;
  const CLOSING = /延长闭馆至\s*23:30/;

  function makeClaims(question, evidence) {
    const claims = [];
    const add = (text, fragments = [], custom = false) => claims.push({ text, fragments, custom });
    const libraryQuestion = /图书馆|闭馆|三楼|灯塔|通宵|自习|预约|福利|主馆|修缮/.test(question) && !/游泳馆|泳帽|泳池/.test(question);
    const passage = evidence.filter(source => !source.custom);
    const top = passage[0];
    const find = pattern => passage.find(fragment => pattern.test(fragment.text));
    const quote = fragment => fragment.text.match(/[^。！？；]+[。！？；]?/g)?.filter(line => line.trim()) || [fragment.text];
    if (libraryQuestion && top?.archived && /18:00/.test(top.text)) {
      add("修缮公告写明，周末主馆 18:00 闭馆，三楼东区自习室临时关闭。", [top]);
    } else if (libraryQuestion) {
      const special = /期末|通宵|灯塔/.test(question);
      const close = special && find(CLOSING);
      const overnight = special && find(OVERNIGHT);
      const booking = special && find(BOOKING);
      const card = special && find(/校园一卡通/);
      const floor = special && find(/三楼东区「灯塔自习室」/);
      if (close && /闭馆|周六|几点|周末|开放/.test(question)) add("期末周周六，图书馆主馆延长至 23:30 闭馆。", [close]);
      if (overnight && /通宵|自习|三楼|灯塔/.test(question)) {
        add((floor ? "三楼东区「灯塔自习室」" : "通宵自习区") + "24 小时通宵开放。", [...new Set([overnight, ...(floor ? [floor] : [])])]);
      }
      if (booking || card) {
        const rule = [(card && "刷校园一卡通"), (booking && "22:00 前完成线上预约")].filter(Boolean).join("，并在 ");
        add("请" + rule + "。", [...new Set([booking, card].filter(Boolean))]);
      }
      if (!claims.length && top) {
        const day = /周六|周日|周末|星期六/.test(question) ? /周六及周日开放时间为\s*([\d:]+[–—-][\d:]+)/ : /周一至周五开放时间为\s*([\d:]+[–—-][\d:]+)/;
        const available = passage.find(fragment => day.test(fragment.text));
        if (available) add("日常教学周的" + (/周六|周日|周末|星期六/.test(question) ? "周末" : "工作日") + "开放时段为 " + available.text.match(day)[1] + "。", [available]);
      }
    }
    if (!claims.length && top) {
      const query = textFeatures(question);
      const lines = quote(top).filter(line => matchScore(query, { ...top, title: "", text: line }, "semantic") >= .23);
      for (const line of (lines.length ? lines : [top.text]).slice(0, 2)) add(line.trim(), [top]);
    }
    for (const snippet of evidence.filter(source => source.custom)) add(snippet.text, [snippet], true);
    return claims;
  }

  function executeGraph(graph, question) {
    const active = graph.sorted.map(id => nodes.get(id));
    const byKind = kind => active.filter(node => node.kind === kind);
    const byRole = role => byKind("custom").filter(node => node.config.role === role);
    const log = new Map();
    const put = (node, short, detail = short, tone = "mint") => log.set(node.id, { short, detail, tone });
    for (const node of byKind("query")) put(node, "已接收提问", question);
    for (const node of byKind("knowledge")) put(node, "已读取 " + corpus.length + " 份条款", corpus.map(doc => doc.title).join(" · "));
    let rewritten = question;
    for (const node of active.filter(node => node.kind === "rewrite" || (node.kind === "custom" && node.config.role === "rewrite"))) {
      const before = rewritten;
      rewritten = applyRewrite(rewritten, node);
      put(node, before === rewritten ? "保留原提问" : "已补全查询条件", before === rewritten ? before : "改写前 " + before + " → 改写后 " + rewritten);
    }
    let documents = byKind("knowledge").length ? [...corpus] : [];
    for (const node of byKind("filter")) {
      const removed = documents.filter(doc => doc.archived);
      documents = documents.filter(doc => !doc.archived);
      put(node, removed.length ? "已拦截过期公告" : "未发现失效条款", removed.length ? "排除了 " + removed.map(doc => doc.title).join("、") : "当前知识源没有失效条款。");
    }
    const chunkNode = byKind("chunk")[0];
    const chunks = chunkNode ? splitCorpus(documents, chunkNode.config.size, chunkNode.config.overlap) : documents.map(doc => ({ ...doc, source: doc.id }));
    if (chunkNode) {
      const reserved = chunks.some(fragment => fragment.source === "B" && BOOKING.test(fragment.text) && OVERNIGHT.test(fragment.text));
      put(chunkNode, "切出 " + chunks.length + " 块 · " + (reserved ? "保留预约条件" : "核对语义边界"),
        "切出 " + chunks.length + " 块。 " + (reserved ? "通宵规则与 22:00 前预约在同一片段。" : "通宵规则与预约条件没有留在同一片段。"), reserved ? "mint" : "amber");
    }
    const retrieval = byKind("retrieve")[0];
    const method = retrieval?.config.method || "semantic";
    const queryFeatures = textFeatures(rewritten);
    const rank = fragments => fragments.map(fragment => ({ ...fragment, score: matchScore(queryFeatures, fragment, method) }))
      .sort((a, b) => b.score - a.score);
    const ranked = retrieval ? rank(chunks) : [];
    const libraryConflict = queryFeatures.concepts.has("swim");
    const hits = ranked.filter(fragment => fragment.score >= .32 && !libraryConflict).slice(0, method === "keyword" ? 1 : 2);
    if (retrieval) {
      const hit = hits[0];
      const summary = hit ? "命中 #" + hit.id + "（" + hit.score.toFixed(2) + "）" : "暂无匹配条款";
      put(retrieval, summary, RETRIEVAL[method] + " · " + (ranked.slice(0, 4).map(item => "#" + item.id + " " + item.score.toFixed(2)).join(" · ") || "没有进入索引的条款"), hit ? "mint" : "amber");
    }
    const customHits = [];
    for (const node of byRole("knowledge")) {
      const custom = { id: node.id, source: node.id, title: node.config.name, text: node.config.content, custom: true };
      const [match] = rank([custom]);
      const topical = [...textFeatures(custom.text).concepts.keys()];
      const shared = topical.filter(key => queryFeatures.concepts.has(key));
      const relevant = libraryConflict ? shared.includes("swim") : shared.length >= 2 || match.score >= .37;
      if (retrieval && relevant) customHits.push(match);
      put(node, retrieval && relevant ? "已召回 · 自建知识" : "已写入 · 等待相关提问",
        retrieval && relevant ? "自建规则相关度 " + match.score.toFixed(2) + "。 " + custom.text : "当前提问未召回这条自建规则。");
    }
    const evidence = [...hits, ...customHits];
    const bestScore = Math.max(0, ...evidence.map(fragment => fragment.score));
    let gate = false;
    for (const node of byKind("guard")) {
      const blocked = bestScore < node.config.threshold;
      gate ||= blocked;
      put(node, blocked ? "已拦截越界提问" : "匹配度通过阈值", "最高匹配度 " + bestScore.toFixed(2) + " · 阈值 " + node.config.threshold.toFixed(2), blocked ? "amber" : "mint");
    }
    const generator = byKind("generate")[0];
    const config = generator?.config || {};
    const verification = byKind("verify").length > 0;
    const treatments = byRole("output");
    const rules = treatments.map(node => node.config.content);
    const guardedOutput = rules.some(rule => /保留证据|只用依据|无依据|拒答|事实核验/.test(rule));
    const supportedClaims = makeClaims(question, evidence);
    let refused = gate || (!supportedClaims.length && (config.grounded || config.refuse || verification || guardedOutput));
    let claims = refused ? [] : supportedClaims;
    let guessed = false;
    if (!refused && !claims.length && generator) {
      const suggestion = libraryConflict ? "学生次卡一般约 15 元，入场通常要求佩戴泳帽。" :
        /闭馆|通宵|自习/.test(question) ? "图书馆周末通常在 21:00 左右闭馆，通宵自习可询问值班老师。" : "这类校园事务通常可通过校园服务平台办理。";
      claims = [{ text: suggestion, fragments: [] }];
      guessed = true;
    }
    if (generator) put(generator, refused ? "无匹配依据 · 已拒答" : guessed ? "通用回答 · 待核验" : "已组织 " + claims.length + " 条答复",
      refused ? "检索依据不足，已按约束拒答。" : guessed ? "生成约束未拦截无引文的内容。" : "用召回的依据组织答复。", guessed ? "amber" : "mint");
    for (const node of byKind("verify")) {
      const before = claims.length;
      claims = claims.filter(claim => claim.fragments.length);
      if (before && !claims.length) refused = true;
      put(node, "已核验 " + claims.length + " 条引用", before === claims.length ? "保留逐句可核对的原文。" : "已移除无出处的事实句。");
    }
    const format = {
      list: rules.some(rule => /分点|要点|条列|清单|列表|逐项|编号/.test(rule)),
      warm: rules.some(rule => /学姐|温暖|亲切|鼓励|加油/.test(rule)),
      leading: rules.map(rule => rule.match(/开头[：:]\s*([^；。\n]+)/)?.[1]).filter(Boolean).join(" "),
      ending: rules.map(rule => rule.match(/结尾[：:]\s*([^；。\n]+)/)?.[1]).filter(Boolean).join(" ")
    };
    for (const node of treatments) {
      const effects = [
        /分点|要点|条列|清单|列表|逐项|编号/.test(node.config.content) && "要点清单",
        /学姐|温暖|亲切|鼓励|加油/.test(node.config.content) && "学姐口吻",
        /开头|结尾/.test(node.config.content) && "开头与结尾",
        /保留证据|只用依据|无依据|拒答|事实核验/.test(node.config.content) && "证据守卫"
      ].filter(Boolean);
      put(node, effects.length ? "已应用 " + effects.join(" · ") : "保留当前答复格式");
    }
    const cite = config.cite || verification || !generator;
    const references = new Map();
    for (const claim of claims) for (const fragment of claim.fragments) references.set(fragment.id, fragment);
    for (const node of byKind("output")) put(node,
      refused ? "已输出有依据的拒答" : cite ? "已输出 · " + references.size + " 处溯源" : "已输出答复",
      refused ? "明确说明知识范围与证据缺口。" : "确认答复正文及 " + references.size + " 处可核对条款。", guessed ? "amber" : "mint");
    const joined = claims.map(claim => claim.text).join(" ");
    const refusal = libraryConflict ? "《校园服务手册》中未查到游泳馆收费标准与泳帽要求，为避免误导，暂不作猜测。"
      : "这次检索没有找到能支持答案的校园条款，暂不作猜测。可以补充地点、时间或适用场景后再查。";
    return { question, rewritten, log, claims, references, cite, guessed, refused, refusal, format,
      booking: !refused && BOOKING.test(joined) && /23:30/.test(joined) && OVERNIGHT.test(joined) };
  }

  return { reachable, sortGraph, planGraph, executeGraph };
}
