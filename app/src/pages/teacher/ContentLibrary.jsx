import { useMemo, useState } from 'react'
import {
  Library, FlaskConical, Clock, Link2, Search, Plus, Eye,
  BookMarked, Shapes, GraduationCap, Package,
} from 'lucide-react'
import { domains, labs, templates, typeMeta, units } from '../../knowledge'
import { Diff } from '../../components/ui'

const TABS = [
  { key: 'units', label: '知识单元库', icon: Library, total: units.length },
  { key: 'labs', label: '实验库', icon: FlaskConical, total: labs.length },
  { key: 'tpl', label: '官方模板', icon: BookMarked, total: templates.length },
]

export default function ContentLibrary() {
  const [tab, setTab] = useState('units')
  const [dom, setDom] = useState('all')
  const [type, setType] = useState('all')
  const [q, setQ] = useState('')

  /* 单元被引用情况：被哪些实验依赖 */
  const usedBy = uid => labs.filter(l => l.requires.includes(uid))

  const shownUnits = useMemo(() => units.filter(u =>
    (dom === 'all' || u.dom === dom) &&
    (type === 'all' || u.type === type) &&
    (!q || u.title.includes(q) || u.id.includes(q.toLowerCase()))
  ), [dom, type, q])

  const shownLabs = useMemo(() => labs.filter(l =>
    (dom === 'all' || l.tags.some(() => true)) &&
    (!q || l.title.includes(q) || l.tags.some(t => t.includes(q)))
  ), [dom, q])

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25">
          <Library size={17} className="text-indigo-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">内容库</h2>
          <p className="text-[11.5px] text-faint">最小知识单元 + 项目制实验 · 老师按课堂需要自由组合下发</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn-ghost"><Plus size={13} /> 新建单元</button>
          <button className="btn-gradient"><Plus size={13} /> 上传实验</button>
        </div>
      </div>

      {/* 三Tab + 筛选 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-2.5 p-3.5">
        <div className="seg">
          {TABS.map(t => (
            <button key={t.key} className={`seg-item ${tab === t.key ? 'on' : ''}`} onClick={() => setTab(t.key)}>
              <t.icon size={12} className="mr-1 inline" />{t.label}
              <b className="num ml-1 opacity-70">{t.total}</b>
            </button>
          ))}
        </div>
        {tab !== 'tpl' && (
          <>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input className="input w-44 pl-8" placeholder="搜索标题 / 标签…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
            {tab === 'units' && (
              <div className="seg">
                <button className={`seg-item ${dom === 'all' ? 'on' : ''}`} onClick={() => setDom('all')}>全部领域</button>
                {domains.map(d => (
                  <button key={d.key} className={`seg-item ${dom === d.key ? 'on' : ''}`} onClick={() => setDom(d.key)}>
                    <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: d.color }} />{d.name}
                  </button>
                ))}
              </div>
            )}
            {tab === 'units' && (
              <div className="seg">
                {['all', ...Object.keys(typeMeta)].map(t => (
                  <button key={t} className={`seg-item ${type === t ? 'on' : ''}`} onClick={() => setType(t)}>
                    {t === 'all' ? '全部类型' : typeMeta[t].label}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {tab !== 'tpl' && <span className="text-[12px] text-faint">{tab === 'units' ? shownUnits.length : shownLabs.length} 项</span>}
      </div>

      {/* ===== 知识单元库 ===== */}
      {tab === 'units' && (
        <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {shownUnits.map((u, i) => {
            const d = domains.find(x => x.key === u.dom)
            const refs = usedBy(u.id)
            return (
              <div key={u.id} className="glass glass-hover animate-fade-up p-4" style={{ animationDelay: `${i * 30}ms` }}>
                <div className="flex items-start gap-3">
                  <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[12px] font-bold"
                    style={{ background: `${d.color}1a`, color: d.color, boxShadow: `inset 0 0 0 1px ${d.color}44` }}>
                    {u.id.replace('u', 'U')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-[13.5px] font-semibold text-white">{u.title}</h4>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px] text-faint">
                      <span style={{ color: d.color }}>{d.name}</span>
                      <span className={typeMeta[u.type].cls}>{typeMeta[u.type].label}</span>
                      <span className="flex items-center gap-0.5"><Clock size={10} />{u.min}min</span>
                    </div>
                  </div>
                  <button className="rounded-lg p-1.5 text-faint hover:bg-white/5 hover:text-indigo-300"><Eye size={13} /></button>
                </div>
                {/* 依赖 */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.05] pt-3">
                  <span className="flex items-center gap-1 text-[10.5px] text-faint"><Link2 size={10} />前置</span>
                  {u.deps.length === 0
                    ? <span className="text-[10.5px] text-faint">无</span>
                    : u.deps.map(dep => (
                      <span key={dep} className="num rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-mut">{dep.replace('u', 'U')}</span>
                    ))}
                </div>
                {/* 被实验引用 */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="flex items-center gap-1 text-[10.5px] text-faint"><FlaskConical size={10} />支撑实验</span>
                  {refs.length === 0
                    ? <span className="text-[10.5px] text-faint">—</span>
                    : refs.map(l => <span key={l.no} className="num rounded bg-cyan-400/10 px-1.5 py-0.5 text-[10px] text-cyan-300">{l.code}</span>)}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ===== 实验库 ===== */}
      {tab === 'labs' && (
        <div className="grid gap-3.5 lg:grid-cols-2">
          {shownLabs.map((l, i) => {
            const reqUnits = l.requires.map(r => units.find(u => u.id === r))
            return (
              <div key={l.no} className="glass glass-hover animate-fade-up p-5" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 num text-[15px] font-bold text-cyan-300 ring-1 ring-inset ring-cyan-400/25">
                    {l.code}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-[14px] font-semibold text-white">{l.title}</h4>
                      <Diff n={l.diff} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-mut">{l.desc}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {l.tags.map(t => <span key={t} className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[10.5px] text-slate-400">{t}</span>)}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] pt-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="flex items-center gap-1 text-[10.5px] text-faint"><GraduationCap size={11} />需要先修</span>
                        {reqUnits.map(u => (
                          <span key={u.id} title={u.title} className="num rounded bg-indigo-400/10 px-1.5 py-0.5 text-[10px] text-indigo-300">
                            {u.id.replace('u', 'U')}
                          </span>
                        ))}
                      </div>
                      <span className="flex items-center gap-3 text-[11px] text-faint">{l.hours} 学时</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ===== 官方模板 ===== */}
      {tab === 'tpl' && (
        <div className="grid gap-3.5 lg:grid-cols-3">
          {templates.map((t, i) => (
            <div key={t.name} className="glass glass-hover animate-fade-up p-5" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-400/10 ring-1 ring-inset ring-violet-400/25">
                  <Shapes size={14} className="text-violet-300" />
                </span>
                <h4 className="text-[14px] font-bold text-white">{t.name}</h4>
              </div>
              <p className="mt-2.5 text-[12px] leading-relaxed text-mut">{t.note}</p>
              <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/[0.05] pt-3.5 text-center">
                <div><b className="num text-[17px] text-white">{t.hours}</b><div className="mt-0.5 text-[10.5px] text-faint">总学时</div></div>
                <div><b className="num text-[17px] text-white">{t.units}</b><div className="mt-0.5 text-[10.5px] text-faint">知识单元</div></div>
                <div><b className="num text-[17px] text-white">{t.labs}</b><div className="mt-0.5 text-[10.5px] text-faint">实验</div></div>
              </div>
              <button className="btn-ghost mt-4 w-full justify-center"><Package size={13} /> 用此模板建课程包</button>
            </div>
          ))}
        </div>
      )}

      {/* 底部说明 */}
      <div className="glass mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-[12px] text-mut">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> 组合时自动校验依赖：选了实验，先修单元会被提示一并加入</span>
        <span className="text-faint">内容库持续扩充：老师可提交自制单元/实验，审核后进入校本库</span>
      </div>
    </div>
  )
}
