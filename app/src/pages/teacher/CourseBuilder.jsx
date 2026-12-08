import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  Blocks, Wand2, Plus, X, Clock, AlertTriangle, CheckCircle2,
  FlaskConical, GraduationCap, RotateCcw, Sparkles,
} from 'lucide-react'
import { coursePack, domains, labs, templates, typeMeta, unitById, units } from '../../knowledge'
import { Diff } from '../../components/ui'
import CoursePackContents from '../../components/CoursePackContents'
import { coursePackHours } from '../../coursePacks'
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
      const no = labNos.filter(n => n !== prim?.coreLab)
        .sort((a, b) => labs.find(l => l.no === b).diff - labs.find(l => l.no === a).diff)[0]
      labNos = labNos.filter(n => n !== no); dropped.push('L' + no)
    }
  }

  const totalH = hoursOf(ids, labNos)
  return { title: prim?.title || '经管通识 · AI 定制', units: ids, labs: labNos, totalH, hourLimit }
}

export default function CourseBuilder() {
  const { toast, coursePacks, updateCoursePacks } = useApp()
  const generatedPack = coursePacks[0]
  const [selUnits, setSelUnits] = useState(() => generatedPack?.units ?? coursePack.units)
  const [selLabs, setSelLabs] = useState(() => generatedPack?.labs ?? coursePack.labs)
  const [pickTab, setPickTab] = useState('units')
  const [pickDom, setPickDom] = useState('all')
  const [packName, setPackName] = useState(() => generatedPack?.name ?? '营销智能应用 · 定制版')

  const [panel, setPanel] = useState(null)
  const [goalText, setGoalText] = useState('')
  const [hourLimit, setHourLimit] = useState(0)
  const [aiPlan, setAiPlan] = useState(null)
  const draftMenu = useRef(null)
  const panelTrigger = useRef(null)
  const panelDialog = useRef(null)
  const empty = selUnits.length === 0 && selLabs.length === 0
  const normalizedName = packName.trim()
  const isGenerated = coursePacks.some(pack => pack.name === normalizedName
    && pack.units.length === selUnits.length
    && pack.units.every((id, index) => id === selUnits[index])
    && pack.labs.length === selLabs.length
    && pack.labs.every((no, index) => no === selLabs[index]))


  const restorePack = () => {
    const pack = generatedPack ?? coursePack
    setSelUnits(pack.units)
    setSelLabs(pack.labs)
    setPackName(pack.name)
    toast(generatedPack ? '已恢复上次生成的课程包' : '已恢复初始编排')
  }

  useEffect(() => {
    if (!panel) return
    const dialog = panelDialog.current
    dialog.focus()
    const handleKey = event => {
      if (event.key === 'Escape') setPanel(null)
      if (event.key !== 'Tab') return
      const controls = [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled)')]
      const first = controls[0]
      const last = controls.at(-1)
      const edge = event.shiftKey ? first : last
      if (!controls.includes(document.activeElement) || document.activeElement === edge) {
        event.preventDefault()
        const next = event.shiftKey ? last : first
        next?.focus()
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
      if (panelTrigger.current?.isConnected) panelTrigger.current.focus()
      else (draftMenu.current?.querySelector('summary') ?? document.getElementById('course-pack-name'))?.focus()
    }
  }, [panel])

  const openPanel = (mode, event) => {
    panelTrigger.current = draftMenu.current?.open ? draftMenu.current.querySelector('summary') : event.currentTarget
    if (draftMenu.current) draftMenu.current.open = false
    setAiPlan(null)
    setPanel(mode)
  }

  const genPlan = event => {
    event.preventDefault()
    const goal = goalText.trim()
    if (!goal) return
    setAiPlan(recommendPlan(goal, hourLimit))
  }

  const applyDraft = (title, nextUnits, nextLabs) => {
    setSelUnits(nextUnits)
    setSelLabs(nextLabs)
    setPackName(title)
    setPanel(null)
    toast(`已应用草案「${title}」，可继续调整`)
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

  const canGenerate = !empty && normalizedName && issues.length === 0 && !isGenerated

  const generatePack = () => {
    if (!canGenerate) return
    const pack = { id: `pack-${coursePacks.length + 1}`, name: normalizedName, units: selUnits, labs: selLabs }
    setPackName(pack.name)
    const saved = updateCoursePacks([pack, ...coursePacks])
    toast(saved ? `已生成「${pack.name}」，可到教学资源查看` : '课程包已生成，当前浏览器无法在刷新后保留。', saved ? 'ok' : 'warn')
  }

  /* ===== 学时统计 ===== */
  const unitMin = selUnits.reduce((s, id) => s + unitById(id).min, 0)
  const labH = selLabs.reduce((s, no) => s + labs.find(l => l.no === no).hours, 0)
  const totalH = Math.round((unitMin / 60 + labH) * 10) / 10

  const toggleUnit = id => setSelUnits(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])
  const toggleLab = no => setSelLabs(p => p.includes(no) ? p.filter(x => x !== no) : [...p, no])
  const missingFor = issue => [...depClosure(issue.miss)].filter(id => !selUnits.includes(id))
  const describeChanges = (nextUnits, nextLabs) => {
    const diff = [
      ['新增', nextUnits.filter(id => !selUnits.includes(id)), nextLabs.filter(no => !selLabs.includes(no))],
      ['移除', selUnits.filter(id => !nextUnits.includes(id)), selLabs.filter(no => !nextLabs.includes(no))],
    ]
    return diff.filter(([, unitIds, labNos]) => unitIds.length || labNos.length)
      .map(([action, unitIds, labNos]) => `${action} ${[unitIds.length && `${unitIds.length} 个知识单元`, labNos.length && `实验 ${labNos.map(no => 'L' + no).join('、')}`].filter(Boolean).join('、')}`)
  }
  const [templateIndex, setTemplateIndex] = useState(0)
  const template = tplSets[templateIndex]
  const draft = panel === 'template' ? { ...template, title: template.name } : aiPlan
  const changes = draft ? describeChanges(draft.units, draft.labs) : []
  const overLimit = panel === 'goal' && aiPlan && aiPlan.hourLimit > 0 && aiPlan.totalH > aiPlan.hourLimit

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
          <p className="text-[11.5px] text-faint">从内容库挑选单元和实验，完成先修校验后生成课程包。</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Link className="btn-ghost" to="/teacher/resources?tab=packs">查看课程包</Link>
          <button className="btn-ghost" onClick={restorePack}>
            <RotateCcw size={13} /> {generatedPack ? '恢复已生成' : '还原编排'}
          </button>
          <button className="btn-gradient disabled:cursor-not-allowed disabled:opacity-50" disabled={!canGenerate} onClick={generatePack}>
            {isGenerated ? <CheckCircle2 size={13} /> : <Blocks size={13} />}
            {isGenerated ? '课程包已生成' : '生成课程包'}
          </button>
        </div>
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
        <section aria-labelledby="course-pack-preview" className="glass min-w-0 self-start p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 id="course-pack-preview" className="flex items-center gap-1.5 text-[14px] font-bold text-white"><Blocks size={15} className="text-indigo-300" />课程包预览</h3>
              {!empty && (
                <details ref={draftMenu} className="relative">
                  <summary className="btn-ghost !py-1 cursor-pointer">生成草案 ▾</summary>
                  <div className="modal-panel absolute right-0 top-full z-10 mt-1 grid min-w-[155px] gap-1 rounded-xl p-1.5">
                    <button className="btn-ghost !py-1.5 whitespace-nowrap" onClick={event => openPanel('goal', event)}><Sparkles size={13} />按教学目标生成</button>
                    <button className="btn-ghost !py-1.5 whitespace-nowrap" onClick={event => openPanel('template', event)}><Wand2 size={13} />套用模板</button>
                  </div>
                </details>
              )}
            </div>
            {empty ? (
              <div className="px-2 py-9 text-center">
                <span className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300"><Sparkles size={17} /></span>
                <h3 className="text-[16px] font-bold text-white">开始编排课程</h3>
                <p className="mb-4 mt-1 text-[11.5px] text-mut">在内容库添加知识单元或实验，也可以用草案起步。</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button className="btn-gradient" onClick={event => openPanel('goal', event)}>按教学目标生成</button>
                  <button className="btn-ghost" onClick={event => openPanel('template', event)}>套用模板</button>
                </div>
              </div>
            ) : <>
            <label htmlFor="course-pack-name" className="mb-1.5 block text-[11.5px] font-semibold text-mut">课程包名称</label>
            <input id="course-pack-name" placeholder="例如：工商 2401 · 企业知识库问答" className="input mb-2 w-full !py-1.5 text-[13px] font-semibold" value={packName} onChange={e => setPackName(e.target.value)} />
            <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] text-faint" aria-live="polite">
              <span className={isGenerated ? 'badge-ok' : 'badge-info'}>{isGenerated ? '已生成' : '待生成'}</span>
              <span>{!normalizedName ? '请填写课程包名称' : isGenerated ? '所列内容已写入课程包' : generatedPack ? '编排有变更，可重新生成课程包' : '所选内容将纳入课程包'}</span>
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
                  {issues.map(issue => {
                    const missing = missingFor(issue)
                    const minutes = missing.reduce((sum, id) => sum + unitById(id).min, 0)
                    const title = issue.kind === 'lab' ? labs.find(lab => lab.no === issue.id).title : unitById(issue.id).title
                    const label = issue.kind === 'lab' ? `L${issue.id}` : issue.id.toUpperCase()
                    return (
                      <div key={label} className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-2.5 text-[11.5px] text-amber-200">
                        <div className="flex items-start gap-1.5 font-semibold">
                          <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                          <span>{label} {title} 缺少 {missing.length} 个先修单元</span>
                        </div>
                        <p className="mt-1 text-mut">{missing.map(id => `${id.toUpperCase()} ${unitById(id).title}`).join('、')}</p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-faint">补齐后增加 {minutes} 分钟</span>
                          <button className="badge-doing" onClick={() => {
                            setSelUnits(current => [...new Set([...current, ...missing])])
                            toast(`已补齐 ${missing.length} 个先修单元`)
                          }}>补齐 {missing.length} 个先修单元</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <div className="mb-2 flex items-center gap-2">
                <GraduationCap size={13} className="text-indigo-300" />
                <h4 className="text-[12.5px] font-bold text-white">已选知识单元</h4>
                <button className="ml-auto text-[10.5px] text-faint hover:text-rose-300" onClick={() => setSelUnits([])}>清空</button>
              </div>
              <div className="max-h-[210px] space-y-2.5 overflow-y-auto pr-1">
                {selUnits.length === 0 && <p className="py-1 text-[11.5px] text-faint">尚未选择知识单元</p>}
                {domains.map(domain => {
                  const selected = selUnits.map(unitById).filter(unit => unit.dom === domain.key)
                  if (!selected.length) return null
                  return (
                    <div key={domain.key}>
                      <div className="mb-1 flex items-center gap-1.5 text-[10.5px]" style={{ color: domain.color }}>
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: domain.color }} />{domain.name}
                      </div>
                      <ul className="space-y-1">
                        {selected.map(unit => (
                          <li key={unit.id} className="flex items-center gap-2 rounded-lg border border-line bg-white/[0.02] px-2 py-1 text-[11.5px] text-slate-300">
                            <b className="num text-indigo-300">{unit.id.toUpperCase()}</b>
                            <span className="min-w-0 flex-1">{unit.title}</span>
                            <span className="shrink-0 text-[10.5px] text-faint">{unit.min} 分钟</span>
                            <button className="shrink-0 p-1 text-faint hover:text-rose-300" aria-label={`移除 ${unit.title}`} onClick={() => toggleUnit(unit.id)}><X size={11} /></button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <div className="mb-2 flex items-center gap-2">
                <FlaskConical size={13} className="text-cyan-300" />
                <h4 className="text-[12.5px] font-bold text-white">已选实验</h4>
                <button className="ml-auto text-[10.5px] text-faint hover:text-rose-300" onClick={() => setSelLabs([])}>清空</button>
              </div>
              {selLabs.length === 0 && <p className="py-1 text-[11.5px] text-faint">尚未选择实验</p>}
              <ul className="max-h-[160px] space-y-1 overflow-y-auto pr-1">
                {selLabs.map(no => {
                  const lab = labs.find(item => item.no === no)
                  const title = lab.title.split(' · ').at(-1)
                  return (
                    <li key={no} className="flex items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-400/[0.06] px-2 py-1 text-[11.5px] text-cyan-200">
                      <b className="num">{lab.code}</b><span className="min-w-0 flex-1">{title}</span>
                      <span className="shrink-0 text-[10.5px] text-faint">{lab.hours} 学时</span>
                      <button className="shrink-0 p-1 text-faint hover:text-rose-300" aria-label={`移除 ${title}`} onClick={() => toggleLab(no)}><X size={11} /></button>
                    </li>
                  )
                })}
              </ul>
            </div>
            </>}
        </section>
      </div>
      {panel && createPortal(
        <div className="fixed inset-x-0 bottom-0 top-14 z-[80]">
          <div className="course-draft-mask absolute inset-0" onClick={() => setPanel(null)} />
          <section ref={panelDialog} role="dialog" aria-modal="true" aria-labelledby="draft-title" tabIndex={-1}
            className="modal-panel absolute inset-y-0 right-0 flex w-full max-w-[620px] flex-col overflow-y-auto !rounded-none p-4 outline-none">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 id="draft-title" className="text-[16px] font-bold text-white">{panel === 'goal' ? '按教学目标生成' : '套用模板'}</h3>
                <p className="mt-1 text-[11.5px] text-mut">{panel === 'goal' ? '从内容库组合知识单元与实验' : '选择适合班级教学目标的课程包'}</p>
              </div>
              <button className="btn-ghost !py-1" onClick={() => setPanel(null)}>关闭</button>
            </div>
            {panel === 'goal' ? (
              <form className="mt-4 border-t border-line pt-4" onSubmit={genPlan}>
                <label htmlFor="draft-goal" className="text-[12px] font-semibold text-white">学生最终要完成什么？</label>
                <input id="draft-goal" className="input mt-1.5 w-full text-[12.5px]" required value={goalText}
                  placeholder="例如：搭建企业知识库问答助手"
                  onChange={event => { setGoalText(event.target.value); setAiPlan(null) }} />
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {sampleGoals.slice(0, 3).map(goal => (
                    <button key={goal} type="button" className="btn-ghost !px-2 !py-1 !text-[11px]"
                      onClick={() => { setGoalText(goal); setAiPlan(null) }}>{goal}</button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11.5px] text-mut">学时上限</span>
                    <div className="seg" aria-label="学时上限">
                      {[0, 8, 12, 16].map(hours => <button key={hours} type="button" aria-pressed={hourLimit === hours}
                        className={`seg-item ${hourLimit === hours ? 'on' : ''}`}
                        onClick={() => { setHourLimit(hours); setAiPlan(null) }}>{hours || '不限'}</button>)}
                    </div>
                  </div>
                  <button className="btn-ghost !py-1" type="submit">{aiPlan ? '重新生成' : '生成草案'}</button>
                </div>
              </form>
            ) : (
              <div className="mt-4 grid gap-2 border-t border-line pt-4">
                {templates.map((item, index) => (
                  <button key={item.name} className={`btn-ghost flex-col !items-start gap-0.5 ${templateIndex === index ? 'ring-2 ring-inset ring-indigo-400/50' : ''}`}
                    aria-pressed={templateIndex === index} onClick={() => setTemplateIndex(index)}>
                    <b className="text-white">{item.name}</b><span className="text-[11px] text-mut">{item.note}</span>
                  </button>
                ))}
              </div>
            )}
            {draft && (
              <div className="mt-4 border-t border-line pt-4">
                <h4 className="text-[13.5px] font-bold text-white">{draft.title.replace(' · AI 定制', '')} · 草案预览</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="badge-info">{panel === 'goal' ? draft.totalH : coursePackHours(draft)} 学时</span>
                  {panel === 'goal' && <span className="badge-ok">依赖校验通过</span>}
                </div>
                <div className="mt-3"><CoursePackContents pack={draft} preview /></div>
                {overLimit && <p className="mt-2 text-[11.5px] text-amber-200">草案超出所选学时上限，请放宽上限后重新生成。</p>}
                {!empty && <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-2.5">
                  <b className="text-[11.5px] text-amber-200">应用前确认</b>
                  <p className="mt-1 text-[11.5px] text-mut">{changes.length ? changes.join('；') + '。' : '已选知识单元与实验没有变化。'} 课程包名称会更新。</p>
                </div>}
                <div className="mt-4 flex justify-end gap-2">
                  <button className="btn-ghost" onClick={() => setPanel(null)}>取消</button>
                  <button className="btn-gradient disabled:opacity-50" disabled={Boolean(overLimit)}
                    onClick={() => applyDraft(draft.title.replace(' · AI 定制', ''), draft.units, draft.labs)}>应用到当前编排</button>
                </div>
              </div>
            )}
          </section>
        </div>, document.body
      )}
    </div>
  )
}
