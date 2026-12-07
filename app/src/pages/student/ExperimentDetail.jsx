import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Send, FileText, ClipboardList, CheckCircle2, Circle, Database, Terminal, Award, Lightbulb, Flame } from 'lucide-react'
import { useApp } from '../../context'
import { Avatar } from '../../components/ui'

/* ---------------- AI 助教回复逻辑（引导 / 完整双模式） ---------------- */
function assistReply(q, full) {
  if (/直接|答案|帮我写|发我/.test(q) && !/胡编|幻觉/.test(q)) {
    return full
      ? { html: '完整答案模式已开启，直接给配置：<br><br>① LLM 节点提示词末尾加：<br><code class="code">仅根据【检索内容】回答，没有依据时回答"手册中未找到该信息"，禁止编造。</code><br>② 分段 384 / 重叠 50 / TopK 5，检索模式切「混合」。<br>③ 拒答边界测试用例：健身房、食堂班车、股票期权。' }
      : { html: '这一关要靠你自己配置出来。<br><br>两个方向提示你：<br>① 回看步骤 2，提示词里有没有写"仅根据检索内容回答"？<br>② AI 什么时候会编造——是没检索到，还是检索到了但没用上？<br><br>先把你的提示词发我，我帮你看问题在哪。', guide: true }
  }
  if (/胡编|幻觉|编造|不对|不准/.test(q)) {
    return { html: '典型幻觉问题，先做个小实验定位原因：<br><br>① 打开运行轨迹，看这个问题<b>实际检索到了什么片段</b>——片段本身没答案，是检索没命中，调 TopK 或换关键词；<br>② 片段有答案但 AI 乱说，那是提示词约束不够。怎么改，你先试一版给我看？', guide: true }
  }
  if (/引用|出处|标注/.test(q)) {
    return { html: '要求引用是对的。想想引用从哪来：<br><br>① 检索片段自带章节号（如 §4.2），在提示词里要求模型<b>逐条标注来源章节</b>；<br>② 输出节点加 citations 字段，把片段编号渲染出来。改完跑一遍试试？', guide: true }
  }
  if (/分段|检索|TopK|topk|混合/.test(q)) {
    return { html: '分段与检索的关系可以这样验证：<br><br>① 把「假期管理」一节手动设为独立分段（覆盖自动切分），重新问「年假」对比命中；<br>② TopK 1 → 5 逐档跑，观察召回变化。先猜哪个最好，再验证——这是 L1 教你的对照实验方法。', guide: true }
  }
  return { html: full ? '（完整答案模式）把问题问具体些，比如「检索参数怎么设」「提示词怎么写引用」，我直接给配置。'
    : '说说你卡在哪一步？分段、检索、提示词，还是对照分析？把你看到的现象描述给我。', guide: !full }
}

/* ---------------- AI 助教面板 ---------------- */
function AIAssistant() {
  const { assistMode, toast } = useApp()
  const [msgs, setMsgs] = useState([{
    ai: true,
    html: '你好李明！你已完成资料上传和检索设置，进展不错。<br><br>接下来是拒答边界测试。可以问我任何关于本实验的问题，比如「检索出来的片段不对怎么办？」',
  }])
  const [input, setInput] = useState('')
  const boxRef = useRef(null)
  const full = assistMode === 'full'

  useEffect(() => { boxRef.current?.scrollTo({ top: 99999, behavior: 'smooth' }) }, [msgs])

  const send = text => {
    const q = (text ?? input).trim()
    if (!q) return
    setInput('')
    setMsgs(m => [...m, { ai: false, html: q }])
    setTimeout(() => setMsgs(m => [...m, { ai: true, ...assistReply(q, full) }]), 550)
  }

  return (
    <div className="glass sticky top-[70px] p-4">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 shadow-lg shadow-rose-500/20">
          <Bot size={18} className="text-white" />
        </span>
        <div className="min-w-0">
          <b className="text-[13.5px] text-white">AI 助教 · 小智</b>
          <div className="text-[11px] text-faint">读过本实验全部要求 · 数字人驱动</div>
        </div>
        <span className={`ml-auto ${full ? 'badge-ok' : 'badge-doing'}`}>{full ? '完整答案' : '引导模式'}</span>
      </div>

      <div ref={boxRef} className="flex h-[350px] flex-col gap-3 overflow-y-auto rounded-xl border border-line bg-ink/60 p-3.5">
        {msgs.map((m, i) => (
          <div key={i} className={`flex gap-2.5 ${m.ai ? '' : 'flex-row-reverse'}`}>
            {m.ai
              ? <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-rose-500"><Bot size={13} className="text-white" /></span>
              : <Avatar name="李" size="h-7 w-7" gradient="from-slate-500 to-slate-700" />}
            <div className={`max-w-[85%] rounded-xl px-3 py-2 text-[12.5px] leading-relaxed
              ${m.ai ? 'border border-amber-400/15 bg-amber-400/[0.06] text-slate-200' : 'bg-indigo-500/[0.15] text-slate-100'}`}
              dangerouslySetInnerHTML={{ __html: m.html }} />
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex gap-2">
        <input className="input" value={input} placeholder="向 AI 助教提问…" onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()} />
        <button onClick={() => send()} className="btn-gradient shrink-0 px-3.5"><Send size={14} /></button>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {['检索片段不对？', 'AI 胡编答案', '直接给答案', '怎么写引用'].map(q => (
          <button key={q} onClick={() => send(q)}
            className="rounded-full border border-line bg-white/[0.02] px-3 py-1 text-[11.5px] text-mut transition-colors hover:border-amber-400/40 hover:text-amber-300">
            {q}
          </button>
        ))}
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-faint">
        <Lightbulb size={11} className="mt-0.5 shrink-0" />
        对话会被匿名用于学情分析，教师端可见风险画像；引导模式下助教不提供完整答案。
      </p>
    </div>
  )
}

/* ---------------- 实验详情页 ---------------- */
const steps = [
  { t: '语料入库与分段治理', d: '上传《员工手册 v3.pdf》，检查自动分段是否把「假期管理」整节切完整；对手动覆盖分段（覆盖自动切分）与 512/384 两种分段做召回对照。', done: true },
  { t: '混合检索参数调优', d: '分别测试向量检索 / 关键词检索 / 混合检索三种模式 × TopK 1/3/5，记录「年假」「报销」「加班费」三组问题的命中率，选出最优组合。', done: true },
  { t: '拒答边界测试（本步核心）', d: '至少测试 3 个手册内有答案的问题 + 3 个边界外问题（健身房 / 食堂班车 / 股票期权），验证 Agent 是否拒答而不是编造。记录每一次的检索证据。', done: false, hot: true },
  { t: '对照实验与提交', d: '关闭知识库节点重问同样的问题，截图对比两种回答；结合评分表完成实验记录并提交。', done: false },
]

export default function ExperimentDetail() {
  const nav = useNavigate()
  const { toast } = useApp()
  const materials = [
    { icon: FileText, t: '员工手册 v3.pdf', d: '虚构企业 · 26 段 · 已入库' },
    { icon: Database, t: '拒答测试题库', d: '边界用例 12 个' },
    { icon: ClipboardList, t: '评分表', d: '引用规范 40% / 拒答处理 30% / 对照分析 30%' },
  ]

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center gap-1.5 text-[12.5px] text-faint">
        <button className="hover:text-indigo-300" onClick={() => nav('/student')}>课程首页</button>
        <span>/</span>
        <b className="text-slate-300">L6 知识中枢 · 企业制度问答 Agent（RAG）</b>
        <span className="badge-doing ml-2">进行中 · 截止周四 24:00</span>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_360px]">
        <div className="glass p-6">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-amber-400/10 px-2 py-1 num text-[12px] font-bold text-amber-300 ring-1 ring-inset ring-amber-400/25">L6</span>
            <h3 className="text-[17px] font-bold text-white">让 Agent 掌握企业知识</h3>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-mut">
            以《腾达科技员工手册》为语料，构建一个<b className="text-slate-200">有依据、会引用、敢拒答</b>的企业制度问答 Agent。
            本实验的硬核之处在于：你要治理幻觉——让 AI 在「知道」和「不知道」之间划出一条可验证的边界。
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {materials.map((m, i) => (
              <button key={i} onClick={() => toast(`演示环境已内置：${m.t}`)}
                className="flex items-center gap-2 rounded-xl border border-line bg-white/[0.02] px-3 py-2 text-left transition-all hover:border-indigo-400/40">
                <m.icon size={14} className="text-indigo-300" />
                <span className="text-[12px] text-slate-300">{m.t}</span>
                <span className="text-[10.5px] text-faint">{m.d}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-0">
            {steps.map((s, i) => (
              <div key={i} className="flex gap-3.5 border-b border-dashed border-white/[0.06] py-4 last:border-0">
                {s.done
                  ? <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"><CheckCircle2 size={13} /></span>
                  : <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full num text-[12px] font-bold ${s.hot ? 'bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/30' : 'bg-indigo-500/10 text-indigo-300 ring-1 ring-inset ring-indigo-400/25'}`}>{i + 1}</span>}
                <div>
                  <h5 className="flex items-center gap-2 text-[14px] font-semibold text-slate-100">
                    {s.t}
                    {s.hot && <span className="badge-doing flex items-center gap-1"><Flame size={10} /> 核心考点</span>}
                  </h5>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-mut">{s.d}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button className="btn-gradient" onClick={() => nav('/student/editor')}><Bot size={14} /> 打开 Agent 编辑器继续</button>
            <button className="btn-ghost" onClick={() => toast('已提交！教师批改后可在「我的成绩」查看（演示）')}><CheckCircle2 size={14} /> 提交实验记录</button>
          </div>

          {/* 实验环境 */}
          <div className="mt-6 rounded-xl border border-line bg-ink/50 p-4">
            <div className="mb-2.5 flex items-center gap-2 text-[12.5px] font-semibold text-slate-300"><Terminal size={13} className="text-cyan-300" /> 实验环境（盒子内置）</div>
            <div className="grid gap-2 text-[11.5px] text-mut sm:grid-cols-3">
              <div className="rounded-lg bg-white/[0.03] px-3 py-2">向量库 <b className="text-slate-300">Qdrant</b> · 768 维</div>
              <div className="rounded-lg bg-white/[0.03] px-3 py-2">模型 <b className="text-slate-300">DeepSeek-V3</b> · 云端</div>
              <div className="rounded-lg bg-white/[0.03] px-3 py-2">评估 <b className="text-slate-300">引用命中率</b> 自动打分</div>
            </div>
          </div>
        </div>

        <AIAssistant />
      </div>
    </div>
  )
}
