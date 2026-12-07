import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Circle, Clock,
  FlaskConical, GraduationCap, Lightbulb, Link2, Lock, Star, Target,
} from 'lucide-react'
import { domains, labs, unitById, unitContent, typeMeta, statusMeta, units } from '../../knowledge'
import { useApp } from '../../context'
import { Diff } from '../../components/ui'

/* 无详细内容的单元走通用模板 */
const genericContent = u => ({
  intro: `${u.title}：围绕${domains.find(d => d.key === u.dom).name}领域的核心${typeMeta[u.type].label}，结合实验场景完成理解与迁移。`,
  points: [
    { t: '核心概念', d: '理解本单元的关键术语与适用边界，能用自己的话向同学解释清楚。' },
    { t: '方法要点', d: '掌握标准操作流程与常见坑位，遇到问题时先定位到对应环节。' },
    { t: '实验映射', d: '在关联实验中找到该知识的应用点，观察参数/写法变化带来的结果差异。' },
  ],
  practice: `动手：打开「知识地图」找到引用本单元的实验，尝试在实验中复现并记录一次你的观察。`,
  next: units.filter(x => x.deps.includes(u.id)).map(x => x.id),
})

export default function UnitDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { toast } = useApp()

  const u = unitById(id)
  if (!u) return <div className="glass p-8 text-center text-mut">未找到该知识单元</div>

  const dom = domains.find(d => d.key === u.dom)
  const content = unitContent[u.id] ?? genericContent(u)
  const m = statusMeta[u.status]
  const relatedLabs = labs.filter(l => l.requires.includes(u.id))
  const depUnits = u.deps.map(unitById)
  const nextUnits = content.next.map(unitById).filter(Boolean)
  const unlocked = u.status !== 'locked'

  return (
    <div className="animate-fade-up">
      {/* 返回 + 面包屑 */}
      <div className="mb-4 flex items-center gap-2 text-[12px] text-faint">
        <button className="flex items-center gap-1 hover:text-slate-300" onClick={() => nav('/student/map')}>
          <ArrowLeft size={13} /> 知识地图
        </button>
        <span>/</span>
        <span className="text-mut">{dom.name}</span>
        <span>/</span>
        <span className="text-slate-300">{u.title}</span>
      </div>

      {/* 单元头 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-4 p-5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[15px] font-bold"
          style={{ background: `${dom.color}1f`, color: dom.color, boxShadow: `inset 0 0 0 1px ${dom.color}55` }}>
          {u.id.replace('u', 'U')}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] font-bold text-white">{u.title}</h2>
            {u.extra && <span className="badge-doing flex items-center gap-1"><Star size={10} /> 自主探索</span>}
            {!u.inPack && !u.extra && <span className="badge-locked">未安排</span>}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[11.5px] text-faint">
            <span className="flex items-center gap-1" style={{ color: dom.color }}>{dom.name}</span>
            <span className={typeMeta[u.type].cls}>{typeMeta[u.type].label}</span>
            <span className="flex items-center gap-1"><Clock size={11} /> 约 {u.min} 分钟</span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: m.dot }} />{m.label}
              {u.mastery > 0 && u.status !== 'mastered' && ` · 掌握 ${u.mastery}%`}
            </span>
          </div>
        </div>
        <button
          className={unlocked ? 'btn-gradient' : 'btn-ghost cursor-not-allowed opacity-60'}
          onClick={() => (unlocked
            ? toast(u.status === 'mastered' ? `${u.title} · 温习完成，掌握度 +2%` : `${u.title} · 学习进度已记录（演示）`)
            : toast(`先完成前置：${depUnits.map(d => d.title).join('、')}`, 'warn'))}>
          {unlocked
            ? (u.status === 'mastered' ? '再次温习' : u.status === 'learning' ? '继续学习' : '开始学习')
            : <><Lock size={13} className="mr-1 inline" /> 缺前置</>}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* 左：学习内容 */}
        <div className="space-y-4 lg:col-span-2">
          <div className="glass p-5">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen size={15} className="text-indigo-300" />
              <h3 className="text-[14.5px] font-bold text-white">导学</h3>
            </div>
            <p className="rounded-xl border border-line bg-white/[0.02] p-3.5 text-[13px] leading-relaxed text-slate-300">
              {content.intro}
            </p>
          </div>

          <div className="glass p-5">
            <div className="mb-3.5 flex items-center gap-2">
              <Lightbulb size={15} className="text-amber-300" />
              <h3 className="text-[14.5px] font-bold text-white">知识要点</h3>
              <span className="ml-1 text-[11px] text-faint">建议边读边在实验里对照验证</span>
            </div>
            <div className="space-y-2.5">
              {content.points.map((p, i) => (
                <div key={i} className="group flex gap-3 rounded-xl border border-line bg-white/[0.02] p-3.5 transition-colors hover:border-indigo-400/30">
                  <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-400/10 text-[11.5px] font-bold text-indigo-300 ring-1 ring-inset ring-indigo-400/25">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-slate-100">{p.t}</div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-mut">{p.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass p-5">
            <div className="mb-3 flex items-center gap-2">
              <Target size={15} className="text-cyan-300" />
              <h3 className="text-[14.5px] font-bold text-white">练一练</h3>
            </div>
            <p className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-3.5 text-[12.5px] leading-relaxed text-cyan-100/90">
              {content.practice}
            </p>
          </div>
        </div>

        {/* 右：关联信息 */}
        <div className="space-y-4">
          {/* 依赖链 */}
          <div className="glass p-5">
            <div className="mb-3 flex items-center gap-2">
              <Link2 size={14} className="text-indigo-300" />
              <h3 className="text-[13.5px] font-bold text-white">依赖关系</h3>
            </div>
            <div className="space-y-1.5">
              {depUnits.length === 0 && <p className="text-[11.5px] text-faint">无前置，可随时开始</p>}
              {depUnits.map(d => {
                const ok = d.status === 'mastered'
                return (
                  <button key={d.id} onClick={() => nav(`/student/unit/${d.id}`)}
                    className="flex w-full items-center gap-2 rounded-lg border border-line bg-white/[0.02] px-2.5 py-2 text-left transition-colors hover:border-indigo-400/30">
                    {ok ? <CheckCircle2 size={13} className="shrink-0 text-emerald-400" /> : <Circle size={13} className="shrink-0 text-faint" />}
                    <span className="min-w-0 flex-1 truncate text-[12px] text-slate-300">{d.title}</span>
                    <span className="badge-ok shrink-0 px-1.5 py-0 text-[10px]">{d.id.replace('u', 'U')}</span>
                  </button>
                )
              })}
              <div className="flex items-center gap-2 rounded-lg border border-indigo-400/30 bg-indigo-500/[0.08] px-2.5 py-2">
                <GraduationCap size={13} className="shrink-0 text-indigo-300" />
                <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-indigo-100">{u.title}</span>
                <span className="shrink-0 text-[10px] text-faint">当前</span>
              </div>
              {nextUnits.map(n => {
                const ok = n.status !== 'locked'
                return (
                  <button key={n.id} onClick={() => (ok ? nav(`/student/unit/${n.id}`) : toast(`先完成前置：${n.deps.map(unitById).map(d => d.title).join('、')}`, 'warn'))}
                    className="flex w-full items-center gap-2 rounded-lg border border-dashed border-line px-2.5 py-2 text-left transition-colors hover:border-indigo-400/30">
                    {ok ? <ArrowRight size={13} className="shrink-0 text-indigo-300" /> : <Lock size={12} className="shrink-0 text-faint" />}
                    <span className="min-w-0 flex-1 truncate text-[12px] text-mut">{n.title}</span>
                    <span className="shrink-0 text-[10px] text-faint">后续</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 关联实验 */}
          <div className="glass p-5">
            <div className="mb-3 flex items-center gap-2">
              <FlaskConical size={14} className="text-cyan-300" />
              <h3 className="text-[13.5px] font-bold text-white">学完能做什么实验</h3>
            </div>
            {relatedLabs.length === 0
              ? <p className="text-[11.5px] text-faint">本单元为支撑性知识，暂无直接关联实验</p>
              : (
                <div className="space-y-2">
                  {relatedLabs.map(l => {
                    const ready = l.requires.every(r => unitById(r).status === 'mastered')
                    return (
                      <button key={l.no} onClick={() => nav(`/student/exp/${l.no}`)}
                        className="w-full rounded-xl border border-line bg-white/[0.02] p-3 text-left transition-colors hover:border-cyan-400/30">
                        <div className="flex items-center gap-2">
                          <span className="num rounded-md bg-cyan-400/10 px-1.5 py-0.5 text-[10.5px] font-bold text-cyan-300">{l.code}</span>
                          <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-slate-200">{l.title.split(' · ')[1]}</span>
                          <Diff n={l.diff} />
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-faint">{l.desc}</p>
                        <div className="mt-2 flex items-center gap-1.5">
                          <span className="text-[10.5px] text-faint">先修：</span>
                          {l.requires.map(r => (
                            <span key={r} className={`num rounded px-1.5 py-0.5 text-[10px] ${r === u.id ? 'bg-indigo-400/15 text-indigo-300' : unitById(r).status === 'mastered' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-400/10 text-amber-300'}`}>
                              {r.replace('u', 'U')}
                            </span>
                          ))}
                          <span className="ml-auto text-[10px] text-faint">共 {l.requires.length} 项</span>
                        </div>
                        <div className="mt-2">
                          {ready ? <span className="badge-ok">先修达标 · 可开做</span> : <span className="badge-doing">先修进行中</span>}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  )
}
