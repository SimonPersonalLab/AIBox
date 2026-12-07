import { useNavigate } from 'react-router-dom'
import {
  Flame, Target, Bot, Trophy, Lock, CheckCircle2, Play, Zap, Network,
  ChevronRight, Sparkles, Package, GraduationCap, CalendarDays, Compass, Info,
} from 'lucide-react'
import { experiments, me } from '../../data'
import { coursePack, domains, explore, labs, myWeek, unitById, typeMeta } from '../../knowledge'
import { Ring, StatCard, Diff, Bar } from '../../components/ui'
import { useApp } from '../../context'

const expMeta = no => experiments.find(e => e.no === no)

export default function Home() {
  const nav = useNavigate()
  const { toast } = useApp()

  const packUnits = coursePack.units.map(unitById)
  const mastered = packUnits.filter(u => u.status === 'mastered').length
  const pct = Math.round(mastered / packUnits.length * 100)
  const nextUnit = unitById(myWeek.units.find(x => unitById(x).status === 'learning') ?? myWeek.units[0])

  return (
    <div className="animate-fade-up">
      {/* ===== Hero：课程包视图 ===== */}
      <div className="hero-grad relative overflow-hidden rounded-2xl border border-line p-6 md:p-7">
        <div className="pointer-events-none absolute inset-0 animate-shimmer"
          style={{ background: 'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.05) 50%, transparent 70%)', backgroundSize: '200% 100%' }} />
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-cyan-400/15 blur-[80px]" />
        <div className="relative flex flex-wrap items-center gap-7">
          <Ring pct={pct} label={`${pct}%`} sub="单元掌握" />
          <div className="min-w-[240px] flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-pri flex items-center gap-1"><Package size={11} /> 当前课程包</span>
              <h2 className="text-lg font-bold text-white">{coursePack.name}</h2>
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-slate-300/80">
              <span>{coursePack.teacher} 下发 · {coursePack.className}</span>
              <span className="text-faint">{coursePack.fromTemplate}</span>
            </p>
            {/* 六领域掌握条 */}
            <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2">
              {domains.map(d => {
                const ds = packUnits.filter(u => u.dom === d.key)
                const dm = ds.filter(u => u.status === 'mastered').length
                return (
                  <span key={d.key} className="flex items-center gap-1.5 text-[11px] text-mut">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: d.color }} />
                    {d.name}
                    <b className="num text-slate-200">{dm}/{ds.length}</b>
                  </span>
                )
              })}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2.5">
            <button onClick={() => nav(`/student/unit/${nextUnit.id}`)} className="btn-gradient px-5 py-2.5">
              继续：{nextUnit.title} <ChevronRight size={15} />
            </button>
            <button onClick={() => nav('/student/map')} className="btn-ghost justify-center">
              <Network size={14} /> 知识地图
            </button>
          </div>
        </div>
      </div>

      {/* ===== KPI ===== */}
      <div className="mt-5 grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard icon={GraduationCap} label="已掌握单元" value={`${mastered}/${packUnits.length}`} foot={`课程包共 ${coursePack.labs.length} 个实验 · ${packUnits.reduce((s, u) => s + u.min, 0)} 分钟知识点`} accent="text-emerald-300" delay={0} />
        <StatCard icon={CalendarDays} label="本周任务" value={myWeek.units.length + myWeek.labs.length} unit="项" foot={myWeek.units.map(u => u.replace('u', 'U')).join(' / ') + ' · L' + myWeek.labs.join('/L')} accent="text-amber-300" delay={60} />
        <StatCard icon={Zap} label="Token 余额" value={me.tokenLeft.toLocaleString()} unit="K" foot="周额度 2,000K · 助教提问 7 次" delay={120} />
        <StatCard icon={Trophy} label="最近成绩" value={me.lastScore} unit="分" foot="L5 风控卫士 · 公平性审计" accent="text-emerald-300" delay={180} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {/* ===== 本周任务 ===== */}
        <div className="glass p-5 lg:col-span-2">
          <div className="mb-3.5 flex items-center gap-2">
            <Target size={15} className="text-amber-300" />
            <h3 className="text-[14.5px] font-bold text-white">本周安排（{coursePack.teacher}下发）</h3>
            <span className="ml-auto text-[11px] text-faint">{myWeek.tip}</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {myWeek.units.map(uid => {
              const u = unitById(uid)
              return (
                <button key={uid} onClick={() => nav(`/student/unit/${uid}`)}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-white/[0.02] p-3.5 text-left transition-all hover:border-amber-400/40">
                  <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-[12px] font-bold text-amber-300 ring-1 ring-inset ring-amber-400/25">
                    {uid.replace('u', 'U')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-slate-200">{u.title}</div>
                    <div className="mt-1 flex items-center gap-2">
                      <Bar pct={u.mastery} w="w-20" />
                      <span className="num text-[11px] text-faint">{u.mastery}%</span>
                    </div>
                  </div>
                  {u.status === 'learning'
                    ? <span className="badge-doing shrink-0">继续</span>
                    : <span className="badge-pri shrink-0">开始</span>}
                </button>
              )
            })}
            {myWeek.labs.map(no => {
              const l = labs.find(x => x.no === no), e = expMeta(no)
              return (
                <button key={no} onClick={() => nav(`/student/exp/${no}`)}
                  className="group flex items-center gap-3 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.04] p-3.5 text-left transition-all hover:border-cyan-400/50 sm:col-span-2">
                  <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-[12px] font-bold text-cyan-300 ring-1 ring-inset ring-cyan-400/25">
                    {l.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-slate-200">{l.title}</div>
                    <div className="mt-0.5 text-[11px] text-faint">本周实验 · 先修 {l.requires.map(r => r.replace('u', 'U')).join(' / ')}</div>
                  </div>
                  <Diff n={l.diff} />
                  {e.st === 'done'
                    ? <span className="badge-ok shrink-0">已完成 · {e.score} 分</span>
                    : <span className="badge-doing shrink-0"><Play size={10} /> 进行中</span>}
                </button>
              )
            })}
          </div>
        </div>

        {/* ===== 自主探索 ===== */}
        <div className="glass p-5">
          <div className="mb-1 flex items-center gap-2">
            <Compass size={15} className="text-amber-300" />
            <h3 className="text-[14.5px] font-bold text-white">自主探索</h3>
            <span className="badge-doing ml-auto">自由度 +</span>
          </div>
          <p className="mb-3 text-[11.5px] text-faint">课程包之外，你可以按兴趣解锁任何满足前置的单元</p>
          <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-3.5">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-amber-300" />
              <span className="text-[12.5px] font-bold text-amber-100">为你推荐</span>
              <span className="ml-auto num text-[11px] text-amber-300/80">{explore.recommend[0].replace('u', 'U')}</span>
            </div>
            <button onClick={() => nav(`/student/unit/${explore.recommend[0]}`)}
              className="mt-2.5 flex w-full items-center gap-2.5 rounded-lg border border-line bg-ink-2 p-2.5 text-left transition-colors hover:border-amber-400/40">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-semibold text-slate-200">{unitById(explore.recommend[0]).title}</span>
                <span className="mt-0.5 block text-[10.5px] text-faint">{typeMeta[unitById(explore.recommend[0]).type].label} · {unitById(explore.recommend[0]).min} 分钟</span>
              </span>
              <ChevronRight size={14} className="shrink-0 text-amber-300" />
            </button>
            <p className="mt-2 text-[11px] leading-relaxed text-amber-200/70">{explore.reason}</p>
          </div>
          {/* 未安排的实验 */}
          <p className="mb-2 mt-4 flex items-center gap-1.5 text-[11.5px] text-faint"><Info size={11} /> 老师本学期暂缓的实验（可申请开通）</p>
          <div className="space-y-2">
            {labs.filter(l => !coursePack.labs.includes(l.no)).map(l => (
              <div key={l.no} className="flex items-center gap-2.5 rounded-xl border border-dashed border-line p-2.5 opacity-75">
                <span className="num w-8 shrink-0 rounded-lg bg-white/5 py-0.5 text-center text-[11px] font-bold text-faint">{l.code}</span>
                <span className="min-w-0 flex-1 truncate text-[12px] text-mut">{l.title.split(' · ')[1]}</span>
                <button className="badge-locked shrink-0 hover:text-indigo-300"
                  onClick={() => toast(`已向${coursePack.teacher}提交「${l.code}」自主开通申请（演示）`, 'warn')}>申请开通</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== 课程包实验链路 ===== */}
      <div className="mb-3.5 mt-6 flex items-center gap-2">
        <Bot size={16} className="text-indigo-300" />
        <h3 className="text-[15px] font-bold text-white">课程包内实验</h3>
        <span className="text-[12px] text-faint">由 {coursePack.teacher} 从实验库挑选组合 · 与知识单元先修关系自动校验</span>
      </div>
      <div className="grid gap-3.5 lg:grid-cols-2">
        {coursePack.labs.map(no => labs.find(l => l.no === no)).map((l, i) => {
          const e = expMeta(l.no)
          const ready = l.requires.every(r => unitById(r).status === 'mastered')
          return (
            <div key={l.no} onClick={() => {
              if (e.st === 'done' && l.no !== 6) return toast('原型演示 L6 完整页面，其余实验页面结构相同')
              nav(`/student/exp/${l.no}`)
            }}
              className="glass glass-hover group cursor-pointer p-5 animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex gap-4">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl num text-[15px] font-bold ${e.st === 'done' ? 'bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/25' : 'bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25'}`}>
                  {e.st === 'done' ? <CheckCircle2 size={18} /> : l.no}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14.5px] font-semibold text-white">{l.title}</h4>
                    <span className={`shrink-0 ${e.st === 'done' ? 'badge-ok' : 'badge-doing'}`}>
                      {e.st === 'done' ? <><CheckCircle2 size={11} />已完成</> : <><Play size={11} />进行中</>}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-mut">{l.desc}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10.5px] text-faint">先修</span>
                    {l.requires.map(r => (
                      <span key={r} className={`num rounded px-1.5 py-0.5 text-[10px] ${unitById(r).status === 'mastered' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-400/10 text-amber-300'}`}>
                        {r.replace('u', 'U')}
                      </span>
                    ))}
                    {!ready && <span className="text-[10px] text-amber-300/80">（完成中）</span>}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3">
                    <div className="flex items-center gap-3">
                      <Diff n={l.diff} />
                      <span className="text-[11px] text-faint">{l.hours} 学时</span>
                    </div>
                    <span className="flex items-center gap-2">
                      {e.st === 'done' && <span className="num text-[12px] text-emerald-300">{e.score} 分</span>}
                      {e.st !== 'done' && !ready && <span className="badge-locked"><Lock size={10} />先修中</span>}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 底部提示 */}
      <div className="glass mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-[12px] text-mut">
        <span className="flex items-center gap-1.5 text-slate-300"><Flame size={13} className="text-orange-400" /> 连续学习 {me.streak} 周</span>
        <span>课程包剩余 <b className="text-indigo-300">{packUnits.length - mastered} 个单元</b> + <b className="text-indigo-300">{coursePack.labs.length - me.doneCount} 个实验</b></span>
        <span className="text-faint">完成全部课程包内容后可解锁全部 8 个实验与 20 个知识单元</span>
      </div>
    </div>
  )
}
