import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CoursePackList from './CoursePackList'
import {
  Library, FlaskConical, Clock, Link2, Search, Plus, Eye, Upload,
  BookMarked, Shapes, GraduationCap, Package, PlayCircle, FileText, Database, Send,
} from 'lucide-react'
import { domains, labs, templates, typeMeta, units } from '../../knowledge'
import { myMaterials, resourceTypeMeta } from '../../data'
import { Diff } from '../../components/ui'
import { useApp } from '../../context'

const INNER_TABS = [
  { key: 'units', label: '知识单元库', icon: Library, total: units.length },
  { key: 'labs', label: '实验库', icon: FlaskConical, total: labs.length },
  { key: 'tpl', label: '官方模板', icon: BookMarked, total: templates.length },
]

const matIcon = { video: PlayCircle, doc: FileText, data: Database }

export default function Resources() {
  const { toast, coursePacks } = useApp()
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab')
  const source = ['mine', 'packs'].includes(tabParam) ? tabParam : 'box'
  const setSource = value => setParams(value === 'box' ? {} : { tab: value }, { replace: true })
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
    !q || l.title.includes(q) || l.tags.some(t => t.includes(q))
  ), [q])

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25">
          <Library size={17} className="text-indigo-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">教学资源</h2>
          <p className="text-[11.5px] text-faint">查看教学素材和生成的课程包，选择课程包下发到班级</p>
        </div>
        {source !== 'packs' && <div className="ml-auto flex items-center gap-2">
          <button className="btn-ghost" onClick={() => toast('新建单元向导（演示）')}><Plus size={13} /> 新建单元</button>
          <button className="btn-gradient" onClick={() => toast('上传到盒子本地存储（演示）')}><Upload size={13} /> 上传资源</button>
        </div>}
      </div>

      {/* 来源切换 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-2.5 p-3.5">
        <div className="seg">
          <button className={`seg-item ${source === 'box' ? 'on' : ''}`} onClick={() => setSource('box')}>
            <Package size={12} className="mr-1 inline" />盒子自带
            <b className="num ml-1 opacity-70">{units.length + labs.length + templates.length}</b>
          </button>
          <button className={`seg-item ${source === 'mine' ? 'on' : ''}`} onClick={() => setSource('mine')}>
            <Upload size={12} className="mr-1 inline" />我的
            <b className="num ml-1 opacity-70">{myMaterials.length}</b>
          </button>
          <button className={`seg-item ${source === 'packs' ? 'on' : ''}`} onClick={() => setSource('packs')}>
            <BookMarked size={12} className="mr-1 inline" />课程包
            <b className="num ml-1 opacity-70">{coursePacks.length}</b>
          </button>
        </div>

        <div className="seg flex-wrap" aria-label="盒子自带资源">
          {INNER_TABS.map(t => (
            <button key={t.key} className={`seg-item ${source === 'box' && tab === t.key ? 'on' : ''}`}
              aria-pressed={source === 'box' && tab === t.key}
              onClick={() => { setTab(t.key); setSource('box') }}>
              <t.icon size={12} className="mr-1 inline" />{t.label}
              <b className="num ml-1 opacity-70">{t.total}</b>
            </button>
          ))}
        </div>
        {source === 'box' && tab !== 'tpl' && (
          <div className="relative ml-auto">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input className="input w-44 pl-8" placeholder="搜索标题 / 标签…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        )}
        {source === 'mine' && <span className="ml-auto text-[12px] text-faint">存储于盒子本地 · 学生端仅可见已下发资源</span>}
      </div>
      {source === 'packs' && <CoursePackList />}

      {/* ===== 盒子自带 ===== */}
      {source === 'box' && tab === 'units' && (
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
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.05] pt-3">
                  <span className="flex items-center gap-1 text-[10.5px] text-faint"><Link2 size={10} />前置</span>
                  {u.deps.length === 0
                    ? <span className="text-[10.5px] text-faint">无</span>
                    : u.deps.map(dep => (
                      <span key={dep} className="num rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-mut">{dep.replace('u', 'U')}</span>
                    ))}
                </div>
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

      {source === 'box' && tab === 'labs' && (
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

      {source === 'box' && tab === 'tpl' && (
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
              <button className="btn-ghost mt-4 w-full justify-center" onClick={() => toast('已跳转到课程编排（演示）')}><Package size={13} /> 用此模板建课程包</button>
            </div>
          ))}
        </div>
      )}

      {/* ===== 我的 ===== */}
      {source === 'mine' && (
        <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {myMaterials.map((m, i) => {
            const meta = resourceTypeMeta[m.type]
            const Icon = matIcon[m.type] ?? FileText
            return (
              <div key={m.title} className="glass glass-hover animate-fade-up p-4" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `${meta.color}1a`, color: meta.color, boxShadow: `inset 0 0 0 1px ${meta.color}44` }}>
                    <Icon size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-[13.5px] font-semibold text-white">{m.title}</h4>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-faint">
                      <span className={meta.cls}>{meta.label}</span>
                      <span className="num">{m.size}</span>
                      <span>{m.time}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3">
                  <span className={`rounded px-2 py-0.5 text-[10.5px] ${m.used.includes('已下发') ? 'bg-emerald-400/10 text-emerald-300' : m.used.includes('仅教师') ? 'bg-white/[0.05] text-faint' : 'bg-amber-400/10 text-amber-300'}`}>{m.used}</span>
                  <span className="flex gap-1">
                    <button className="rounded-lg p-1.5 text-faint hover:bg-white/5 hover:text-indigo-300" title="预览" onClick={() => toast(`预览「${m.title}」（演示）`)}><Eye size={13} /></button>
                    <button className="rounded-lg p-1.5 text-faint hover:bg-white/5 hover:text-cyan-300" title="下发到学生端" onClick={() => toast(`「${m.title}」已下发到班级资源页（演示）`)}><Send size={13} /></button>
                  </span>
                </div>
              </div>
            )
          })}
          {/* 上传占位卡 */}
          <button className="glass glass-hover flex min-h-[120px] flex-col items-center justify-center gap-2 border-dashed p-4 text-faint transition-colors hover:border-indigo-400/40 hover:text-indigo-300"
            onClick={() => toast('支持拖拽上传 PDF / XLSX / MP4 / ZIP（演示）')}>
            <Upload size={22} />
            <span className="text-[12.5px]">上传资源（PDF / 表格 / 视频 / 压缩包）</span>
            <span className="text-[10.5px] text-faint">存储在盒子本地 · 选择性下发到学生端</span>
          </button>
        </div>
      )}

      {/* 底部说明 */}
      <div className="glass mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-[12px] text-mut">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> 组合时自动校验依赖：选了实验，先修单元会被提示一并加入</span>
        <span className="text-faint">老师可提交自制单元/实验，审核后进入校本库</span>
      </div>
    </div>
  )
}
