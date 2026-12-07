import { useState, useRef, useEffect } from 'react'
import { Play, Search, Brain, UserCheck, Flag, Sparkles, Save, MessageSquareText, ScrollText, Zap } from 'lucide-react'
import { useApp } from '../../context'
import { Avatar } from '../../components/ui'

/* ---------------- 节点定义 ---------------- */
const nodes = [
  { key: 'start', x: 16, y: 186, w: 88, pill: true, icon: Play, title: '开始', sub: '用户提问' },
  { key: 'kb', x: 220, y: 168, w: 136, icon: Search, title: '知识库检索', sub: '员工手册 v3 · TopK 5', tone: 'sky' },
  { key: 'llm', x: 400, y: 168, w: 136, icon: Brain, title: 'LLM 生成', sub: 'DeepSeek-V3 · T 0.3', tone: 'violet' },
  { key: 'human', x: 580, y: 92, w: 136, icon: UserCheck, title: '人工确认', sub: '含薪酬时触发', tone: 'amber' },
  { key: 'end', x: 680, y: 214, w: 96, pill: true, icon: Flag, title: '输出回答', sub: '带引用' },
]

const edges = [
  { x1: 104, y1: 205, x2: 220, y2: 205 },
  { x1: 356, y1: 205, x2: 400, y2: 205 },
  { x1: 536, y1: 196, x2: 580, y2: 122 },
  { x1: 536, y1: 214, x2: 680, y2: 230, dash: true },
  { x1: 648, y1: 122, x2: 728, y2: 214 },
]

const tones = {
  sky: { ring: 'ring-sky-400/40', border: 'border-sky-400/40', text: 'text-sky-300', glow: 'rgba(56,189,248,0.15)' },
  violet: { ring: 'ring-violet-400/40', border: 'border-violet-400/40', text: 'text-violet-300', glow: 'rgba(139,92,246,0.15)' },
  amber: { ring: 'ring-amber-400/40', border: 'border-amber-400/40', text: 'text-amber-300', glow: 'rgba(251,191,36,0.15)' },
  neutral: { ring: 'ring-white/[0.14]', border: 'border-line', text: 'text-slate-300', glow: 'rgba(255,255,255,0.05)' },
}

const nodeCfg = {
  start: { title: '开始 · 用户提问', rows: [['触发方式', 'select', '对话输入/定时任务/ webhook'], ['输入变量', 'input', 'question']] },
  kb: {
    title: '知识库检索', tone: 'sky',
    rows: [
      ['选择知识库', 'select', '员工手册 v3.pdf（26 段）'],
      ['分段大小', 'input', '384 tokens'],
      ['分段重叠', 'input', '50 tokens'],
      ['TopK', 'input', '5'],
      ['检索模式', 'select', '混合（向量+关键词）/纯向量/纯关键词'],
    ],
    hint: 'L6 考点：分段把「假期管理」切完整 + 混合检索提升召回，双条件同时满足才拿高分。',
  },
  llm: {
    title: 'LLM 生成', tone: 'violet',
    rows: [
      ['模型', 'select', 'DeepSeek-V3（云端）/DeepSeek-R1（推理）'],
      ['温度', 'input', '0.3'],
      ['最大 Token', 'input', '2048'],
      ['提示词', 'textarea', '你是腾达科技人事助理。仅根据【检索内容】回答员工制度问题，逐条标注来源章节（如 §4.2）；检索内容中没有的问题，明确回答"手册中未找到该信息"，禁止编造。'],
    ],
    hint: '「仅根据检索内容回答 + 拒答指令」是防幻觉的双保险，缺一个都会漏。',
  },
  human: {
    title: '人工确认', tone: 'amber',
    rows: [
      ['触发条件', 'select', '回答含薪酬/辞退等敏感词'],
      ['确认人', 'select', '提问学生本人/实验教师'],
      ['超时策略', 'select', '120 秒后自动放行/转人工处理'],
    ],
    hint: '对应课程讲的「人工复核节点」：AI 不代替人做敏感决策。',
  },
  end: { title: '输出回答', rows: [['输出格式', 'select', 'Markdown + 引用列表/纯文本/JSON'], ['输出字段', 'input', 'answer, citations']] },
}

/* ---------------- 测试对话回复 ---------------- */
function agentAnswer(q) {
  if (/健身房|食堂班车|股票/.test(q)) {
    return { html: '手册中未找到该信息。<div class="mt-1.5"><span class="badge-bad">拒答正确</span> <span class="text-[11px] text-faint">（检索 Top5 均无相关内容，按提示词拒绝编造）</span></div>', tok: '864 tokens · 2.1s', kind: '拒答' }
  }
  if (/年假|假期/.test(q)) {
    return {
      html: `<div class="ret">检索命中 3 个片段：<br />①《员工手册》§4.2 假期管理（P12）<br />② §4.2.1 年假标准（P13）<br />③ §5.1 考勤管理（P15）</div>
        根据 §4.2.1：入职满 1 年不满 10 年，年假 <b>5 天</b>；满 10 年不满 20 年为 10 天；满 20 年为 15 天<sup>①②</sup>。原则上当年使用，需提前 3 个工作日在 OA 提交<sup>①</sup>。
        <div class="mt-1.5"><span class="badge-info">引用 2 处</span></div>`,
      tok: '1,847 tokens · 6.2s', kind: '引用回答',
    }
  }
  if (/报销|差旅/.test(q)) {
    return {
      html: `<div class="ret">检索命中 3 个片段：<br />① §6.2 差旅费用标准（P18）<br />② §6.3 报销流程（P19）<br />③ §6.4 票据要求（P20）</div>
        差旅报销（§6.3）：行程结束后 <b>5 个工作日内</b>在 OA 提交 → 上传行程单与发票（抬头须为公司全称）→ 部门审批 → 财务复核 → 约 7 个工作日到账<sup>①②③</sup>。
        <div class="mt-1.5"><span class="badge-info">引用 3 处</span></div>`,
      tok: '2,031 tokens · 6.8s', kind: '引用回答',
    }
  }
  if (/加班/.test(q)) {
    return { html: '该回答涉及<b>薪酬</b>敏感词 → 已触发人工确认节点。<div class="mt-1.5"><span class="badge-doing">等待确认</span> <span class="text-[11px] text-faint">你在真实部署中需要在 120s 内确认放行</span></div>', tok: '2,103 tokens · 7.8s', kind: '人工确认' }
  }
  return { html: '我是制度问答助手，可回答假勤、报销、合同等制度问题。试试左侧推荐问题。', tok: '412 tokens · 1.1s', kind: '默认回复' }
}

export default function Editor() {
  const { toast } = useApp()
  const [sel, setSel] = useState('kb')
  const [testMsgs, setTestMsgs] = useState([{ ai: true, html: '我是员工手册问答助手，所有回答附出处。试试下方问题：' }])
  const [trace, setTrace] = useState([
    { t: '14:32', title: '提问「年假有多少天？」', meta: '1,847 tok · 6.2s', d: '① 检索命中 §4.2（Top3）→ ② LLM 生成，附 2 处引用 → ③ 无需人工确认 → 输出' },
    { t: '14:28', title: '提问「试用期多长？」', meta: '1,512 tok · 5.1s', d: '① 检索命中 §2.1 劳动合同 → ② LLM 生成 → 输出' },
    { t: '14:25', title: '修改配置', meta: '—', d: 'TopK 3 → 5，检索模式切为混合；提示词增加「禁止编造」约束' },
    { t: '14:21', title: '提问「加班费怎么算？」', meta: '2,103 tok · 7.8s', d: '① 检索命中 §4.3 → ② 触发薪酬敏感词 → 暂停等待人工确认 → 学生确认后输出' },
  ])
  const testBoxRef = useRef(null)
  useEffect(() => { testBoxRef.current?.scrollTo({ top: 99999, behavior: 'smooth' }) }, [testMsgs])

  const cfg = nodeCfg[sel]

  const ask = q => {
    setTestMsgs(m => [...m, { ai: false, html: q }])
    setTimeout(() => {
      const a = agentAnswer(q)
      setTestMsgs(m => [...m, { ai: true, html: a.html, foot: a.tok }])
      const now = new Date()
      const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      setTrace(t => [{ t: ts, title: `提问「${q}」`, meta: a.tok, d: `① 检索 → ② ${a.kind} → ③ 记录进运行轨迹（教师端可见）` }, ...t])
    }, 750)
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center gap-1.5 text-[12.5px] text-faint">
        <span>Agent 编辑器</span><span>/</span>
        <b className="text-slate-300">员工手册问答助手</b>
        <span className="badge-info ml-2">已发布 · 挂载实验 L6</span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <div>
          {/* 画布 */}
          <div className="glass overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <b className="text-[14px] text-white">员工手册问答助手</b>
              <span className="text-[11.5px] text-faint">顺序工作流 · 5 节点</span>
              <span className="ml-auto text-[11.5px] text-faint">点击节点查看 / 修改配置</span>
              <button onClick={() => { toast('工作流已运行：检索 → 生成 → 确认 → 输出'); ask('年假有多少天？') }}
                className="btn-gradient px-3.5 py-1.5 text-[12px]"><Play size={12} /> 测试运行</button>
            </div>
            <div className="dotgrid relative h-[400px] overflow-auto">
              <div className="relative h-[440px] w-[820px]">
                <svg className="absolute left-0 top-0" width="820" height="440">
                  <defs>
                    <marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                      <path d="M0,0 L7,3 L0,6 Z" fill="rgba(148,163,184,0.6)" />
                    </marker>
                  </defs>
                  {edges.map((e, i) => (
                    <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="rgba(148,163,184,0.45)" strokeWidth="1.5"
                      strokeDasharray={e.dash ? '5 4' : undefined} markerEnd="url(#arr)" className={i === 0 ? 'animate-flow-right' : ''} />
                  ))}
                </svg>
                {nodes.map(n => {
                  const tone = tones[n.tone ?? 'neutral']
                  const active = sel === n.key
                  return (
                    <button key={n.key} onClick={() => setSel(n.key)} style={{ left: n.x, top: n.y, width: n.w }}
                      className={`absolute border bg-ink-3/95 p-2.5 text-left shadow-card transition-all duration-150 hover:-translate-y-0.5
                        ${n.pill ? 'rounded-full py-2' : 'rounded-xl'} ${active ? `ring-2 ${tone.ring} border-transparent` : `${tone.border} border`}`}>
                      <div className={`flex items-center gap-1.5 text-[13px] font-semibold ${tone.text}`}>
                        <n.icon size={13} /> {n.title}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-faint">{n.sub}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* 测试对话 + 轨迹 */}
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="glass p-4">
              <div className="mb-3 flex items-center justify-between">
                <b className="flex items-center gap-2 text-[14px] text-white"><MessageSquareText size={14} className="text-indigo-300" /> 测试对话</b>
                <span className="text-[11px] text-faint">走完整条工作流</span>
              </div>
              <div ref={testBoxRef} className="flex h-[230px] flex-col gap-3 overflow-y-auto rounded-xl border border-line bg-ink/60 p-3">
                {testMsgs.map((m, i) => (
                  <div key={i} className={`flex gap-2.5 ${m.ai ? '' : 'flex-row-reverse'}`}>
                    {m.ai
                      ? <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-400 to-cyan-500"><Sparkles size={11} className="text-white" /></span>
                      : <Avatar name="李" size="h-6 w-6" gradient="from-slate-500 to-slate-700" text="text-[10px]" />}
                    <div className={`agent-msg max-w-[86%] rounded-xl px-3 py-2 ${m.ai ? 'bg-white/[0.04]' : 'bg-indigo-500/[0.15] !text-slate-100'}`}>
                      <div dangerouslySetInnerHTML={{ __html: m.html }} />
                      {m.foot && <div className="mt-1.5 text-right text-[10.5px] text-faint num">{m.foot}</div>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {['年假有多少天？', '差旅报销流程？', '加班费怎么算？', '公司有健身房吗？'].map(q => (
                  <button key={q} onClick={() => ask(q)} className="rounded-full border border-line bg-white/[0.02] px-3 py-1 text-[11.5px] text-mut transition-colors hover:border-indigo-400/40 hover:text-indigo-300">{q}</button>
                ))}
              </div>
            </div>

            <div className="glass p-4">
              <div className="mb-3 flex items-center justify-between">
                <b className="flex items-center gap-2 text-[14px] text-white"><ScrollText size={14} className="text-cyan-300" /> 运行轨迹</b>
                <span className="flex items-center gap-1 text-[11px] text-faint"><Zap size={10} /> 教师端可见同样记录</span>
              </div>
              <div className="max-h-[286px] space-y-0 overflow-y-auto">
                {trace.map((t, i) => (
                  <div key={i} className="border-b border-dashed border-white/[0.06] py-2.5 last:border-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <b className="text-[12.5px] text-slate-200">{t.t} · {t.title}</b>
                      <span className="num shrink-0 text-[10.5px] text-faint">{t.meta}</span>
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-mut">{t.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 配置面板 */}
        <div className="glass sticky top-[70px] h-fit p-4">
          <h4 className="flex items-center gap-2 border-b border-line pb-2.5 text-[14px] font-bold text-white">
            {(() => { const Icon = nodes.find(n => n.key === sel)?.icon ?? Search; return <Icon size={14} className="text-indigo-300" /> })()}
            {cfg.title}
          </h4>
          <div className="mt-3 space-y-3">
            {cfg.rows.map(([label, type, val]) => (
              <div key={label}>
                <label className="mb-1 block text-[11.5px] text-mut">{label}</label>
                {type === 'select' ? (
                  <select className="input">{val.split('/').map(o => <option key={o} className="bg-ink-3">{o.trim()}</option>)}</select>
                ) : type === 'textarea' ? (
                  <textarea className="input resize-none font-mono text-[11.5px] leading-relaxed" rows="7" defaultValue={val} />
                ) : (
                  <input className="input" defaultValue={val} />
                )}
              </div>
            ))}
          </div>
          {cfg.hint && (
            <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-2.5 text-[11.5px] leading-relaxed text-amber-200/90">
              {cfg.hint}
            </div>
          )}
          <button className="btn-gradient mt-4 w-full justify-center" onClick={() => toast('节点配置已保存（演示）')}><Save size={13} /> 保存节点配置</button>
        </div>
      </div>
    </div>
  )
}
