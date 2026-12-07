import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Blocks, Wand2, Plus, X, Clock, AlertTriangle, CheckCircle2,
  FlaskConical, GraduationCap, Send, RotateCcw, Sparkles, Users,
  Bot, Loader2, Target,
} from 'lucide-react'
import { coursePack, domains, labs, templates, typeMeta, unitById, units } from '../../knowledge'
import { Diff } from '../../components/ui'
import { useApp } from '../../context'

/* 模板 → 单元集合映射（演示用） */
const tplSets = [
  { name: templates[0].name, units: units.map(u => u.id), labs: labs.map(l => l.no) },
  { name: templates[1].name, units: ['u1', 'u2', 'u3', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10'], labs: [1, 2, 4] },
  { name: templates[2].name, units: ['u1', 'u2', 'u3', 'u4', 'u8', 'u9', 'u11', 'u12', 'u13', 'u14'], labs: [3, 5] },
]

/* ===== AI 智能推荐：教学目标 → 课程组合（演示用规则引擎，与真实 LLM 对齐的输出结构） ===== */
const goalRules = [
  { key: 'rag', kws: ['知识库', '问答', '检索', 'rag', '幻觉', '制度', '手册', '私域', '客服'], label: 'RAG 知识库', title: '知识库问答 · AI 定制',
    doms: ['rag'], labs: [6], coreLab: 6, focus: '让 AI 掌握企业私域知识：分段调优、引用溯源、敢拒答' },
  { key: 'agent', kws: ['agent', '智能体', '工作流', '自动化', '工具调用', '自主', '查数', '调工具'], label: 'Agent 开发', title: '智能体开发 · AI 定制',
    doms: ['agent'], labs: [7], coreLab: 7, focus: '从工作流编排到 Function Call，做出会自己查数算数的智能体' },
  { key: 'mkt', kws: ['营销', '客群', '分层', '触达', '文案', 'roi', '品牌', '会员'], label: '精准营销', title: '营销智能 · AI 定制',
    doms: ['prompt', 'ml'], labs: [1, 4], coreLab: 4, focus: '提示工程 + 聚类分群：把对的话发给对的人，用 ROI 验证' },
  { key: 'fin', kws: ['金融', '风控', '信贷', '预测', '违约', '库存', '供应链', '时序', '银行'], label: '金融风控', title: '金融风控 · AI 定制',
    doms: ['ml'], labs: [3, 5], coreLab: 5, focus: '预测与分类模型驱动业务决策：阈值权衡 + 公平性审计' },
  { key: 'data', kws: ['数据', '分析', '可视化', '看板', '报表', '清洗', '归因', '洞察'], label: '数据分析', title: '数据分析 · AI 定制',
    doms: ['data'], labs: [2], coreLab: 2, focus: '脏数据到经营洞察：清洗 → 可视化 → 归因' },
  { key: 'prompt', kws: ['提示词', '提示', 'prompt', '写作', '结构化输出'], label: '提示工程', title: '提示工程 · AI 定制',
    doms: ['prompt'], labs: [1], coreLab: 1, focus: '把需求翻译成模型听得懂的语言：结构、Few-shot、思维链' },
  { key: 'ethic', kws: ['伦理', '安全', '合规', '素养'], label: 'AI 素养', title: 'AI 素养 · 通识定制',
    doms: [], labs: [], extra: ['u4', 'u20'], focus: 'AI 伦理与安全护栏：识别风险、合规使用' },
]

const sampleGoals = [
  '搭建企业知识库问答机器人',
  '期末做出经营分析报告，会用数据说话',
  '做一个能自己查数画图的智能体',
  '金融风控短训，快速上手',
]

/* 依赖闭包：给定单元集合，补全全部前置 */
const depClosure = ids => {
  const set = new Set()
  const walk = id => { if (!set.has(id)) { set.add(id); unitById(id).deps.forEach(walk) } }
  ids.forEach(walk)
  return set
}

/* 推荐主逻辑：目标文本 + 学时上限 → 组合方案 */
const recommendPlan = (goal, hourLimit) => {
  const g = goal.toLowerCase()
  const matched = goalRules.map(r => ({ r, hits: r.kws.filter(k => g.includes(k)) }))
    .filter(x => x.hits.length).sort((a, b) => b.hits.length - a.hits.length)
  const prim = matched[0]?.r
  const domAll = !matched.length
  const doms = domAll ? domains.map(d => d.key) : [...new Set(matched.flatMap(x => x.r.doms))]
  let labNos = domAll ? labs.map(l => l.no) : [...new Set(matched.flatMap(x => x.r.labs))]
  const extras = matched.flatMap(x => x.r.extra || [])

  /* 单元：地基 u1/u2 + 命中领域全部单元 + 附加单元 + 实验先修 → 整体依赖闭包（保证校验通过） */
  let ids = [...depClosure([
    ...units.filter(u => ['u1', 'u2'].includes(u.id) || doms.includes(u.dom) || extras.includes(u.id)).map(u => u.id),
    ...labNos.flatMap(no => labs.find(l => l.no === no).requires),
  ])]
  ids.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

  const hoursOf = (us, ls) => Math.round((us.reduce((s, id) => s + unitById(id).min, 0) / 60
    + ls.reduce((s, no) => s + labs.find(l => l.no === no).hours, 0)) * 10) / 10

  /* 学时上限裁剪：先砍与主方向无关的拓展单元，再砍非核心的高难度实验 */
  const dropped = []
  if (hourLimit) {
    const needed = depClosure(labNos.flatMap(no => labs.find(l => l.no === no).requires))
    const domRank = d => (prim?.doms.includes(d) ? 0 : doms.includes(d) ? 1 : 2)
    const opt = ids.filter(id => unitById(id).dom !== 'base' && !needed.has(id))
      .sort((a, b) => domRank(unitById(b).dom) - domRank(unitById(a).dom))
    while (hoursOf(ids, labNos) > hourLimit && opt.length) {
      const d = opt.shift(); ids = ids.filter(x => x !== d); dropped.push(d.replace('u', 'U'))
    }
    while (hoursOf(ids, labNos) > hourLimit && labNos.length > 1) {
      const no = labNos.filter(n => n !== prim.coreLab)
        .sort((a, b) => labs.find(l => l.no === b).diff - labs.find(l => l.no === a).diff)[0]
      labNos = labNos.filter(n => n !== no); dropped.push('L' + no)
    }
  }

  const totalH = hoursOf(ids, labNos)
  const coreLabCode = labs.find(l => l.no === prim?.coreLab)?.code
  const read = domAll
    ? '未识别到明确方向词，已按「经管通识」给出全覆盖方案；可以在目标里补充学科 / 岗位 / 项目关键词（如知识库、营销、风控），获得更精准的组合'
    : `识别到关键词「${matched[0].hits.join(' / ')}」→ 主攻 ${prim.label}方向，以 ${coreLabCode} 作为毕业实验收口${matched.length > 1 ? `；兼顾 ${matched.slice(1).map(x => x.r.label).join('、')}` : ''}`
  const stages = [
    { name: '① 认知筑基', desc: '所有方向的共同地基：能力边界 · 原理 · 成本意识', ids: ids.filter(id => unitById(id).dom === 'base') },
    { name: `② 核心方法${prim ? ' · ' + prim.label : ''}`, desc: prim ? prim.focus : '六大领域方法全覆盖', ids: ids.filter(id => unitById(id).dom !== 'base') },
    { name: '③ 实战检验', desc: '用项目实验串联技能，以产出物验收学习目标', labs: labNos },
  ]
  return { title: prim?.title || '经管通识 · AI 定制', read, stages, units: ids, labs: labNos, totalH, dropped, hourLimit }
}

export default function CourseBuilder() {
  const { toast } = useApp()
  const [selUnits, setSelUnits] = useState(coursePack.units)
  const [selLabs, setSelLabs] = useState(coursePack.labs)
  const [pickTab, setPickTab] = useState('units')
  const [pickDom, setPickDom] = useState('all')
  const [packName, setPackName] = useState('营销智能应用 · 定制版')

  /* ===== AI 智能推荐状态 ===== */
  const [goalText, setGoalText] = useState('')
  const [hourLimit, setHourLimit] = useState(0)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiSteps, setAiSteps] = useState([])
  const [aiPlan, setAiPlan] = useState(null)
  const [appliedPlan, setAppliedPlan] = useState(null)
  const timers = useRef([])
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clearTimers, [])

  const genPlan = () => {
    const goal = goalText.trim()
    if (!goal) { toast('先说说你的教学目标，例如「搭建企业知识库问答机器人」', 'warn'); return }
    clearTimers(); setAiPlan(null); setAiSteps([]); setAiBusy(true); setAppliedPlan(null)
    const stepTexts = [
      '解析教学目标，提取关键意图…',
      '匹配内容库 6 大领域 · 20 个知识单元 · 8 个实验…',
      '计算依赖闭包，校验先修链路…',
      '平衡学时与难度梯度，生成组合方案…',
    ]
    stepTexts.forEach((s, i) => timers.current.push(setTimeout(() => setAiSteps(p => [...p, s]), 420 * (i + 1))))
    timers.current.push(setTimeout(() => { setAiBusy(false); setAiPlan(recommendPlan(goal, hourLimit)) }, 420 * stepTexts.length + 480))
  }

  const applyPlan = p => {
    setSelUnits(p.units); setSelLabs(p.labs); setPackName(p.title); setAppliedPlan(p.title)
    toast(`已应用 AI 方案「${p.title}」：${p.units.length} 单元 + ${p.labs.length} 实验 · ${p.totalH} 学时`, 'ok')
  }

  /* ===== 依赖校验 ===== */
  const issues = useMemo(() => {
    const list = []
    // 单元缺前置：选了 u 但没选 u 的 dep
    selUnits.forEach(id => {
      const miss = unitById(id).deps.filter(d => !selUnits.includes(d))
      if (miss.length) list.push({ kind: 'unit', id, miss, msg: `${id.replace('u', 'U')} 缺前置 ${miss.map(m => m.replace('u', 'U')).join(' / ')}` })
    })
    // 实验缺先修：选了 L 但 requires 未全选（先修单元可以不在包内自学，但会提示）
    selLabs.forEach(no => {
      const l = labs.find(x => x.no === no)
      const miss = l.requires.filter(r => !selUnits.includes(r))
      if (miss.length) list.push({ kind: 'lab', id: no, miss, msg: `${l.code} 缺先修单元 ${miss.map(m => m.replace('u', 'U')).join(' / ')}` })
    })
    return list
  }, [selUnits, selLabs])

  /* ===== 学时统计 ===== */
  const unitMin = selUnits.reduce((s, id) => s + unitById(id).min, 0)
  const labH = selLabs.reduce((s, no) => s + labs.find(l => l.no === no).hours, 0)
  const totalH = Math.round((unitMin / 60 + labH) * 10) / 10

  const toggleUnit = id => setSelUnits(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])
  const toggleLab = no => setSelLabs(p => p.includes(no) ? p.filter(x => x !== no) : [...p, no])
  const addIds = ids => setSelUnits(p => [...new Set([...p, ...ids])])
  const applyTpl = t => { setSelUnits(t.units); setSelLabs(t.labs); toast(`已套用模板「${t.name}」，可继续增删`) }

  const picker = pickTab === 'units'
    ? units.filter(u => pickDom === 'all' || u.dom === pickDom)
    : labs

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25">
          <Blocks size={17} className="text-indigo-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">课程编排器</h2>
          <p className="text-[11.5px] text-faint">说出学习目的由 AI 智能推荐组合，或从内容库自由挑选 → 依赖自动校验 → 一键下发到班级</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn-ghost" onClick={() => { setSelUnits(coursePack.units); setSelLabs(coursePack.labs); toast('已恢复为当前在用课程包') }}>
            <RotateCcw size={13} /> 还原在用
          </button>
          <button className="btn-gradient"
            onClick={() => (issues.length
              ? toast(`还有 ${issues.length} 个依赖问题未处理，请先解决`, 'warn')
              : toast(`「${packName}」已下发到 工商 2401（38 人）· 学生端即时生效`, 'ok'))}>
            <Send size={13} /> 下发到班级
          </button>
        </div>
      </div>

      {/* 模板快选 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-2.5 p-3.5">
        <span className="flex items-center gap-1.5 text-[12px] text-mut"><Wand2 size={13} className="text-violet-300" /> 快速套用模板：</span>
        {tplSets.map(t => (
          <button key={t.name} onClick={() => applyTpl(t)}
            className="rounded-lg border border-line bg-white/[0.02] px-2.5 py-1.5 text-[11.5px] text-slate-300 transition-colors hover:border-violet-400/40 hover:text-violet-200">
            {t.name}<span className="num ml-1.5 text-faint">{t.units.length}U+{t.labs.length}L</span>
          </button>
        ))}
        <span className="ml-auto flex items-center gap-1.5 text-[11px] text-faint"><Users size={11} />目标：工商 2401 · 38 人</span>
      </div>

      {/* ===== AI 智能推荐 ===== */}
      <div className="glass mb-4 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 ring-1 ring-inset ring-violet-400/25">
            <Bot size={16} className="text-violet-300" />
          </span>
          <div className="mr-1 shrink-0">
            <h4 className="flex items-center gap-1.5 text-[13px] font-bold text-white">
              AI 智能推荐
              <span className="badge-pri !px-1.5 !py-0 !text-[9px]">Beta</span>
            </h4>
            <p className="text-[10.5px] text-faint">说出学习目的，AI 基于内容库组合「单元 + 实验」并自动校验依赖</p>
          </div>
          <input
            className="input min-w-[240px] flex-1 !py-1.5 text-[12px]"
            placeholder="例如：我想让学生期末能搭建一个企业知识库问答机器人"
            value={goalText}
            onChange={e => setGoalText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && genPlan()}
          />
          <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-line bg-white/[0.02] p-0.5">
            <span className="px-1.5 text-[10px] text-faint">学时上限</span>
            {[0, 8, 12, 16].map(h => (
              <button key={h} onClick={() => setHourLimit(h)}
                className={`num rounded-md px-1.5 py-0.5 text-[10.5px] transition-colors ${hourLimit === h ? 'bg-violet-400/20 text-violet-200' : 'text-faint hover:text-slate-300'}`}>
                {h === 0 ? '不限' : h}
              </button>
            ))}
          </div>
          <button className={`btn-gradient shrink-0 ${aiBusy ? 'pointer-events-none opacity-60' : ''}`} onClick={genPlan}>
            {aiBusy ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            {aiBusy ? '生成中…' : '生成方案'}
          </button>
        </div>

        {/* 示例目标 */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] text-faint">试试：</span>
          {sampleGoals.map(s => (
            <button key={s} onClick={() => setGoalText(s)}
              className="rounded-lg border border-line bg-white/[0.02] px-2 py-0.5 text-[10.5px] text-mut transition-colors hover:border-violet-400/40 hover:text-violet-200">
              {s}
            </button>
          ))}
        </div>

        {/* 思考过程 */}
        {aiBusy && (
          <div className="mt-3 space-y-1.5 rounded-xl border border-violet-400/20 bg-violet-400/[0.04] p-3">
            {aiSteps.map((s, i) => (
              <div key={i} className="animate-fade-up flex items-center gap-2 text-[11.5px] text-slate-300">
                {i === aiSteps.length - 1
                  ? <Loader2 size={11} className="animate-spin shrink-0 text-violet-300" />
                  : <CheckCircle2 size={11} className="shrink-0 text-emerald-300" />}
                {s}
              </div>
            ))}
          </div>
        )}

        {/* 推荐结果 */}
        {aiPlan && (
          <div className="animate-fade-up mt-3 rounded-xl border border-violet-400/20 bg-violet-400/[0.04] p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-400/15">
                <Bot size={13} className="text-violet-300" />
              </span>
              <p className="min-w-0 flex-1 text-[12px] leading-relaxed text-slate-300">{aiPlan.read}</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <b className="text-[13.5px] font-bold text-white">{aiPlan.title}</b>
              {appliedPlan === aiPlan.title
                ? <span className="badge-ok !py-0.5"><CheckCircle2 size={9} className="mr-0.5 inline" />已应用</span>
                : <span className="badge-doing !py-0.5">未应用</span>}
              <span className="badge-info num !py-0.5">{aiPlan.units.length} 单元</span>
              <span className="badge-pri num !py-0.5">{aiPlan.labs.length} 实验</span>
              <span className="badge-ok num !py-0.5"><Clock size={9} className="mr-0.5 inline" />{aiPlan.totalH} 学时</span>
              <span className="badge-ok !py-0.5"><CheckCircle2 size={9} className="mr-0.5 inline" />依赖校验通过</span>
              <div className="ml-auto flex items-center gap-2">
                <button className="btn-ghost !py-1" onClick={() => setAiPlan(null)}>收起</button>
                <button className="btn-gradient !py-1.5" onClick={() => applyPlan(aiPlan)}>
                  <Sparkles size={12} /> 应用到编排器
                </button>
              </div>
            </div>

            {/* 三阶段学习路径 */}
            <div className="mt-3 grid gap-2 lg:grid-cols-3">
              {aiPlan.stages.map(st => (
                <div key={st.name} className="rounded-xl border border-line bg-white/[0.02] p-2.5">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-white">
                    <Target size={11} className="text-violet-300" />{st.name}
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-faint">{st.desc}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {st.ids?.map(id => {
                      const u = unitById(id)
                      const d = domains.find(x => x.key === u.dom)
                      return (
                        <span key={id} title={u.title}
                          className="num flex items-center gap-1 rounded-lg border border-line bg-white/[0.03] px-1.5 py-0.5 text-[10.5px] text-mut">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: d.color }} />
                          {id.replace('u', 'U')}
                        </span>
                      )
                    })}
                    {st.labs?.map(no => {
                      const l = labs.find(x => x.no === no)
                      return (
                        <span key={no} title={l.title}
                          className="num flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-400/[0.06] px-1.5 py-0.5 text-[10.5px] text-cyan-200">
                          {l.code}
                        </span>
                      )
                    })}
                    {!st.ids?.length && !st.labs?.length && (
                      <span className="text-[10.5px] text-faint">按需从内容库补充</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {aiPlan.dropped.length > 0 && (
              <p className="mt-2 text-[10.5px] text-amber-200/80">
                已按 {aiPlan.hourLimit} 学时上限精简：移除 {aiPlan.dropped.join(' / ')}（可放宽上限后重新生成）
              </p>
            )}
            <p className="mt-2 text-[10.5px] text-faint">方案仅供参考：应用后仍可在下方手动增删，最终以下发结果为准。</p>
          </div>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_400px]">
        {/* ===== 左：内容库挑选 ===== */}
        <div className="glass flex flex-col p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <div className="seg">
              <button className={`seg-item ${pickTab === 'units' ? 'on' : ''}`} onClick={() => setPickTab('units')}>
                <GraduationCap size={12} className="mr-1 inline" />知识单元<b className="num ml-1 opacity-70">{selUnits.length}/{units.length}</b>
              </button>
              <button className={`seg-item ${pickTab === 'labs' ? 'on' : ''}`} onClick={() => setPickTab('labs')}>
                <FlaskConical size={12} className="mr-1 inline" />实验<b className="num ml-1 opacity-70">{selLabs.length}/{labs.length}</b>
              </button>
            </div>
            {pickTab === 'units' && (
              <div className="seg">
                <button className={`seg-item ${pickDom === 'all' ? 'on' : ''}`} onClick={() => setPickDom('all')}>全部</button>
                {domains.map(d => (
                  <button key={d.key} className={`seg-item ${pickDom === d.key ? 'on' : ''}`} onClick={() => setPickDom(d.key)}>
                    <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: d.color }} />{d.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 单元选择列表 */}
          {pickTab === 'units' ? (
            <div className="grid max-h-[520px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {picker.map(u => {
                const d = domains.find(x => x.key === u.dom)
                const on = selUnits.includes(u.id)
                return (
                  <button key={u.id} onClick={() => toggleUnit(u.id)}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${on ? 'border-indigo-400/50 bg-indigo-500/[0.1]' : 'border-line bg-white/[0.02] hover:border-white/20'}`}>
                    <span className={`num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-bold ${on ? 'bg-indigo-400/20 text-indigo-200' : 'bg-white/5 text-faint'}`}>
                      {u.id.replace('u', 'U')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[12.5px] ${on ? 'font-semibold text-indigo-100' : 'text-slate-300'}`}>{u.title}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-faint">
                        <span style={{ color: d.color }}>{d.name.slice(0, 4)}</span>
                        <span>{u.min}min</span>
                        <span className={typeMeta[u.type].cls + ' !px-1 !py-0 !text-[9.5px]'}>{typeMeta[u.type].label}</span>
                      </span>
                    </span>
                    {on ? <CheckCircle2 size={14} className="shrink-0 text-indigo-300" /> : <Plus size={14} className="shrink-0 text-faint" />}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="grid max-h-[520px] gap-2 overflow-y-auto pr-1">
              {picker.map(l => {
                const on = selLabs.includes(l.no)
                return (
                  <button key={l.no} onClick={() => toggleLab(l.no)}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${on ? 'border-cyan-400/50 bg-cyan-500/[0.08]' : 'border-line bg-white/[0.02] hover:border-white/20'}`}>
                    <span className={`num flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${on ? 'bg-cyan-400/20 text-cyan-200' : 'bg-white/5 text-faint'}`}>{l.code}</span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[13px] ${on ? 'font-semibold text-cyan-100' : 'text-slate-300'}`}>{l.title}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-faint">
                        <Diff n={l.diff} /> <span>{l.hours} 学时</span>
                        <span className="num">{l.requires.map(r => r.replace('u', 'U')).join('+')}</span>
                      </span>
                    </span>
                    {on ? <CheckCircle2 size={14} className="shrink-0 text-cyan-300" /> : <Plus size={14} className="shrink-0 text-faint" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* ===== 右：课程包预览 ===== */}
        <div className="space-y-4">
          {/* 校验 + 学时 */}
          <div className="glass p-4">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-300" />
              <input className="input flex-1 !py-1.5 text-[13px] font-semibold" value={packName} onChange={e => setPackName(e.target.value)} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-line bg-white/[0.02] py-2.5">
                <b className="num text-[18px] text-white">{selUnits.length}</b>
                <div className="mt-0.5 text-[10.5px] text-faint">知识单元</div>
              </div>
              <div className="rounded-xl border border-line bg-white/[0.02] py-2.5">
                <b className="num text-[18px] text-white">{selLabs.length}</b>
                <div className="mt-0.5 text-[10.5px] text-faint">实验</div>
              </div>
              <div className="rounded-xl border border-line bg-white/[0.02] py-2.5">
                <b className="num text-[18px] text-white">{totalH}</b>
                <div className="mt-0.5 flex items-center justify-center gap-0.5 text-[10.5px] text-faint"><Clock size={9} />总学时</div>
              </div>
            </div>

            {/* 依赖校验结果 */}
            <div className="mt-3.5">
              {issues.length === 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-2.5 text-[12px] text-emerald-300">
                  <CheckCircle2 size={14} /> 依赖校验通过：所有单元前置与实验先修均已满足
                </div>
              ) : (
                <div className="space-y-1.5">
                  {issues.map((it, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-2 text-[11.5px] text-amber-200">
                      <AlertTriangle size={12} className="shrink-0 text-amber-300" />
                      <span className="min-w-0 flex-1 truncate">{it.msg}</span>
                      <button className="badge-doing shrink-0 hover:border-amber-300"
                        onClick={() => { addIds(it.miss); toast(`已自动补入 ${it.miss.map(m => m.replace('u', 'U')).join(' / ')}`) }}>一键补入</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 已选单元（按领域分组） */}
          <div className="glass p-4">
            <div className="mb-2.5 flex items-center gap-2">
              <GraduationCap size={13} className="text-indigo-300" />
              <h4 className="text-[12.5px] font-bold text-white">已选知识单元</h4>
              <button className="ml-auto text-[10.5px] text-faint hover:text-rose-300" onClick={() => setSelUnits([])}>清空</button>
            </div>
            <div className="max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
              {selUnits.length === 0 && <p className="py-3 text-center text-[11.5px] text-faint">尚未选择任何单元</p>}
              {domains.map(d => {
                const ds = selUnits.map(unitById).filter(u => u.dom === d.key)
                if (!ds.length) return null
                return (
                  <div key={d.key}>
                    <div className="mb-1 flex items-center gap-1.5 text-[10.5px]" style={{ color: d.color }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: d.color }} />{d.name}
                      <span className="num text-faint">{ds.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ds.map(u => (
                        <span key={u.id} className={`group num flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10.5px] ${selLabs.some(no => labs.find(l => l.no === no).requires.includes(u.id)) ? 'border-cyan-400/30 bg-cyan-400/[0.06] text-cyan-200' : 'border-line bg-white/[0.03] text-mut'}`}
                          title={u.title}>
                          {u.id.replace('u', 'U')}
                          <button className="opacity-40 transition-opacity hover:text-rose-300 group-hover:opacity-100" onClick={() => toggleUnit(u.id)}>
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 已选实验 */}
          <div className="glass p-4">
            <div className="mb-2.5 flex items-center gap-2">
              <FlaskConical size={13} className="text-cyan-300" />
              <h4 className="text-[12.5px] font-bold text-white">已选实验链路</h4>
              <button className="ml-auto text-[10.5px] text-faint hover:text-rose-300" onClick={() => setSelLabs([])}>清空</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selLabs.length === 0 && <p className="py-1 text-[11.5px] text-faint">尚未选择实验</p>}
              {selLabs.map(no => {
                const l = labs.find(x => x.no === no)
                return (
                  <span key={no} className="group flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/[0.06] px-2 py-1 text-[11px] text-cyan-200">
                    <b className="num">{l.code}</b><span className="max-w-[120px] truncate">{l.title.split(' · ')[1]}</span>
                    <button className="opacity-40 transition-opacity hover:text-rose-300 group-hover:opacity-100" onClick={() => toggleLab(no)}><X size={10} /></button>
                  </span>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
