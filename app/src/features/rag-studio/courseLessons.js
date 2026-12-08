// The handbook, comparison cases, and tutor material shared by the course scenes.
export function mark(target, type, tone, words) {
  return "[[mark:" + target + ":" + type + ":" + tone + "]]**" + words + "**";
}

export function target(id, words) {
  return "[[target:" + id + "]]**" + words + "**";
}

export const question = "期末周图书馆周六几点闭馆？可以通宵自习吗？";
export const documents = [
  { id: "A", title: "日常开放", text: "日常教学周内，主馆周一至周五开放时间为 08:00–22:00；周六及周日开放时间为 08:00–20:00，各阅览室于闭馆前 15 分钟停止入馆。" },
  { id: "B", title: "期末周特例", text: "第 17–18 期末复习周期间，主馆每日延长闭馆至 23:30（含周六、周日）；三楼东区「灯塔自习室」同步开启 24 小时通宵模式，需刷校园一卡通并在 22:00 前完成线上预约。" },
  { id: "C", title: "2024 旧公告", text: "2024 年秋季馆舍修缮通知：因空调系统检修，三楼东区自习室临时关闭，周末主馆统一 18:00 闭馆（已于 2024 年 11 月恢复正常）。", archived: true }
];
export function groundedAnswer(scope) {
  return [
    "周六主馆 " + target(scope + "-closing", "23:30 闭馆") + "。三楼东区「灯塔自习室」**24 小时开放**，须刷校园一卡通并在 " +
    target(scope + "-booking", "22:00 前完成线上预约") + " [1]。"
  ];
}
export const plainAnswer = ["周六通常在 " + target("plain-closing", "21:00–22:00") + " 闭馆。图书馆夜间不开放，因此 " + target("plain-overnight", "不支持通宵自习") + "。"];
export const stages = [
  { name: "启发认知", focus: "对话启发", ratio: .54, asks: ["没有知识库时怎么答？", "挂载知识库有什么变化？"] },
  { name: "透视黑盒", focus: "沙盘精研", ratio: .34 },
  { name: "亲手调参", focus: "沙盘精研", ratio: .32, asks: ["切块越细越好吗？", "旧公告为什么会混进来？"] },
  { name: "蓝图交棒", focus: "蓝图交棒", ratio: .38, asks: ["怎样查到漏掉的预约条件？", "RAG 节点怎样接进编辑器？"] }
];
export const pipelineNames = ["文档切块", "向量嵌入", "语义召回", "注入上下文与生成"];
export const pipelineAsks = [
  ["为什么不整本全塞？", "切得很碎会怎样？"],
  ["嵌入的词向量怎么读？", "句向量什么时候入库？"],
  ["嵌入和召回有什么关系？", "为什么片段 B 排第一？"],
  ["注入上下文是怎么拼的？", "怎样把证据带进实验？"]
];
export const recallNames = { semantic: "语义 Top-2", keyword: "关键词 Top-1", archive: "含旧公告" };
export const sizeNames = { 30: "30 字（过碎）", 120: "120 字（适中）", 300: "300 字（过粗）" };
export const introBrief = {
  tone: "warm", headline: "梳理提问中的条件", steps: ["锁定时间 · 期末周的周六", "区分主馆闭馆与自习室开放", "确认答案能否指回手册"],
  summary: "已梳理 · 3 个判断线索",
  answer: [
    "先想一想：校图书馆今年刚修订的规定，模型从哪里知道？这一轮它" + mark("plain-pretraining", "circle", "cobalt", "仅靠预训练世界知识") + "。即使让它搜索公开网页，本校的私有手册也搜不到。",
    "没读到校规，模型可能说不知道，也可能猜 " + mark("plain-closing", "highlight", "amber", "21:00–22:00") + " 闭馆，甚至断言" + mark("plain-overnight", "highlight", "amber", "不支持通宵自习") + "。这种把常识说成校规的错误，就是私有知识幻觉。",
    "切到「挂载知识库（RAG）」，看看只补进一段原文，答案会变在哪里。"
  ]
};

export const stageBriefs = [
  introBrief,
  {
    steps: ["把手册拆成独立规则", "对齐提问与片段的语义", "跟踪片段怎样进到回答"],
    summary: "流水线就绪 · 4 个步骤",
    answer: ["同样是补资料，为什么不把整本手册直接交给模型？想想" + mark("chunk-whole-risk", "circle", "cobalt", "整本全塞的风险") + "：长度、耗费，以及宿舍和食堂条款带来的干扰。", "那反过来，切得很碎行不行？点下面的第二种做法，找找通宵条件在哪一片。"]
  },
  {
    steps: ["检查片段边界", "比较召回前后顺序", "核对预约条件是否保留"],
    summary: "调参就绪 · 已对齐期末规则",
    answer: ["先猜一个结果：如果只缩短切片，答案会丢哪条条件？看" + mark("cut-heading", "circle", "cobalt", "原文切片刀口") + "，再查预约所在的片段是否进了召回排行。", "原文里有这句话，和模型这一次读到了它，是两件事。"]
  },
  {
    steps: ["定位遗漏的预约条件", "核对检索日志中的断口", "把诊断结果映射成节点参数"],
    summary: "已打开诊断 · 核对检索日志",
    answer: ["小陈已经拿到了闭馆时间和通宵安排。先在日志里圈出 " + mark("trace-booking", "highlight", "amber", "22:00 前完成线上预约") + "，再看这条切片有没有被召回。", "定位断点后，就能把修好的参数带进 Agent。"]
  }
];

export const pipelineBriefs = [
  {
    steps: ["读取手册的规则边界", "区分日常、期末与历史公告", "检查通宵条款的上下文"],
    summary: "切块已解析 · 3 类规则",
    answer: ["既然资料有用，为什么不整本全塞？除了窗口长度和成本，还有" + mark("chunk-whole-risk", "circle", "cobalt", "无关条款抢占注意力") + "的风险。期末周提问不需要宿舍和食堂细则。", "那切得很碎行不行？点第二种做法，看 B3 还带不带预约条件。"]
  },
  {
    steps: ["比较词语的坐标", "读懂一句话的向量", "确认手册嵌入发生在建库时"],
    summary: "已对照 · 词向量与句向量",
    answer: [
      "「闭馆」和「关门」用字不同，你会把它们放近还是放远？看" + mark("embedding-neighbors", "circle", "cobalt", "两词的相似度 0.96") + "。嵌入把意思变成可比较的数字，食堂菜单就离得更远。",
      "一句规则也能变成一串数字。" + mark("embedding-passage", "highlight", "jade", "建库时提前嵌入片段 B") + "，把坐标和原文一起存下。指向透镜中的 B，看它存下的数字。"
    ]
  },
  {
    steps: ["区分离线建库与在线召回", "用同一模型得到提问坐标", "按距离保留前两条片段"],
    summary: "检索完成 · 命中 2 处知识切片",
    answer: [
      "手册已经变成坐标，什么时候才开始找答案？是" + mark("retrieval-trigger", "highlight", "cobalt", "人发出提问之后") + "。系统用同一个嵌入模型算出" + mark("query-vector", "circle", "cobalt", "提问向量") + "，才能把问题和手册放在同一张地图里比较。",
      "最近的是" + mark("retrieval-b", "circle", "jade", "片段 B，0.94") + "，其次是 A。K 指保留的条数，Top-2 只取回这两条原文，所以 C 不会进入本次回答。"
    ]
  },
  {
    steps: ["把提问和召回片段合并", "优先采用期末周特例", "把预约条件连回原文"],
    summary: "证据已注入 · 回答可追溯",
    answer: [
      "检索找到了证据，怎样让模型用上它？把" + mark("prompt-recalled", "circle", "cobalt", "刚召回的两个片段") + "夹在系统约束和原提问之间，这就是注入上下文。",
      "系统要求按日期选规则。片段 B 支持 23:30 和 " + mark("injected-booking", "highlight", "jade", "22:00 前预约") + "。点最终回答的 [1]，可以从结论回到原文，核对整条 RAG 链路。"
    ]
  }
];
export const chunkCaseBriefs = {
  whole: pipelineBriefs[0],
  fine: {
    steps: ["找到通宵资格所在的 B3", "对照预约条件所在的 B4", "核查没取回哪一片"],
    summary: "已对照 · 通宵与预约分属两片",
    answer: ["能找到「24 小时通宵」就够了吗？这个" + mark("chunk-break", "circle", "cobalt", "切碎断口") + "把资格留在 B3，把 22:00 前线上预约放进 B4。", "如果 B4 没被召回，回答就容易漏报门槛。再试「恰到好处的切块」，看怎样把相关意思留在一起。"]
  },
  balanced: {
    steps: ["沿一条规则的语义边界切分", "给相邻片段保留重叠", "核对通宵的适用条件"],
    summary: "已对照 · 规则的边界与承接",
    answer: ["怎么既少带无关条款，又留住规则的条件？试试" + mark("chunk-overlap", "circle", "cobalt", "120 字加 20 字重叠") + "。先让一片尽量容纳完整规则，再用重叠保住很长的句子在边界处的线索。", "切好片段之后，怎么让计算机找出意思相近的那一片？点「向量嵌入」。"]
  }
};

export const wrongChoices = {
  model: {
    label: "模型没有识别自习室",
    inline: "先看 B3。它已经写出了自习室的名称。",
    answer: ["B3 已经写出了「灯塔自习室」，模型也答出了通宵安排。再看写着" + mark("trace-booking", "highlight", "amber", "预约时间") + "的那一行，它有没有进入回答？"]
  },
  archive: {
    label: "检索误用了旧公告",
    inline: "日志只列出期末周手册的片段。试着找找 B4。",
    answer: ["2024 年旧公告会带来 18:00。小陈已经答对 23:30，请回到" + mark("challenge-trace", "circle", "cobalt", "检索日志") + "看看 B4 的状态。", "它属于当前手册，为什么还没有进入回复？"]
  }
};
export const topics = [
  [/(?:嵌入|embedding).*(?:召回|retrieval)|(?:召回|retrieval).*(?:嵌入|embedding|建库)|离线.*(?:在线|提问)|召回.*(?:何时|什么时候|触发)|(?:何时|什么时候|提问之后).*召回/iu, "retrieval"],
  [/整本|整份|整个手册|全塞|全量.*(?:手册|上下文)|上下文(?:长度|窗口)|把.*(?:手册|资料).*全放/u, "whole"],
  [/太碎|很碎|过碎|切碎|切太短|30\s*字|越细|丢.*(?:门槛|条件)|断口/u, "fine"],
  [/切块|切片|chunk|粒度|重叠|120\s*字|语义边界/iu, "balanced"],
  [/旧文档|旧公告|过期|失效|污染|2024/u, "archive"],
  [/(?:无|没有|不挂载|没接)(?:知识)?库|没用知识库|联网|搜索|预训练|幻觉|答错|编造/u, "plain"],
  [/挂载知识库|有知识库|有库|知识库.*重训|知识库.*什么|为什么需要知识库/u, "grounded"],
  [/编辑器|agent|交棒|带进实验|接进实验|端口|蓝图/iu, "editor"],
  [/注入|上下文|提示词|prompt|augmented generation|拼装|拼接/iu, "generation"],
  [/句向量|原文向量|提前嵌入|(?:建库|入库).*向量|向量.*(?:离线|入库)/u, "passage"],
  [/向量|嵌入|embedding|语义距离|余弦|闭馆.*关门|关门.*闭馆/iu, "embedding"],
  [/top[\s\-–]*[k12]|召回|retrieval|检索几条|关键词|排第一|期末.*排在/iu, "retrieval"],
  [/小陈|预约|通宵|刷卡|闭馆/u, "booking"],
  [/证据|引用|出处|溯源|rag|知识库/iu, "grounded"]
];
