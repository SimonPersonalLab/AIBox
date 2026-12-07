import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Users, Route, ChevronDown, LogIn, Pencil, Search, MessageCircle, Upload, PlayCircle,
  AlertTriangle, ShieldCheck, FileSearch, List, LayoutGrid, ChevronRight,
} from 'lucide-react'
import { students, runs, behaviorTimeline, chatAudit, riskLevels } from '../../data'
import { Avatar, Bar as PBar } from '../../components/ui'

const typeIcon = { login: LogIn, edit: Pencil, run: PlayCircle, ask: MessageCircle, kb: Upload, view: FileSearch }
const msgTag = {
  u: ['bg-slate-500/15 text-slate-300', '学生提问'],
  r: ['bg-sky-400/10 text-sky-300', '知识库检索'],
  m: ['bg-violet-400/10 text-violet-300', '模型'],
  t: ['bg-amber-400/10 text-amber-300', '输出'],
  e: ['bg-indigo-400/10 text-indigo-300', '参数修改'],
}
const exp6Meta = { done: 'badge-ok', doing: 'badge-doing', todo: 'badge-locked' }
const exp6Text = { done: '已提交', doing: '进行中', todo: '未开始' }
const riskSet = new Set(['吴昊', '朱琳', '冯雪', '蒋鑫', '高翔', '罗静'])
const GROUPS = ['A组', 'B组', 'C组', 'D组', 'E组']

const mean = s => {
  const g = Object.values(s.grades)
  return Math.round(g.reduce((a, b) => a + b, 0) / g.length)
}

/* ================= 详情：轨迹 · 对话 ================= */
function ProfileDetail({ stu }) {
  const nav = useNavigate()
  const [open, setOpen] = useState(runs.map(r => r.open))

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center gap-1.5 text-[12.5px] text-faint">
        <button className="hover:text-indigo-300" onClick={() => nav('/teacher/profile')}>学生画像</button>
        <span>/</span>
        <b className="text-slate-300">{stu.name} · 学习轨迹与对话</b>
      </div>

      {/* 学生信息头 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-4 p-4">
        <Avatar name={stu.name} size="h-11 w-11" text="text-[15px]" gradient="from-pink-400 to-rose-600" />
        <div>
          <div className="flex items-center gap-2">
            <b className="text-[15px] text-white">{stu.name}</b>
            <span className="num text-[11.5px] text-faint">{stu.id} · {stu.group}</span>
            <span className={exp6Meta[stu.exp6]}>L6 {exp6Text[stu.exp6]}</span>
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[12px] text-mut"><PBar pct={stu.progress / 8 * 100} w="w-20" /> {stu.progress}/8 个实验</div>
        </div>
        <div className="ml-auto flex gap-7">
          <div><div className="num text-lg font-bold text-white">{stu.token}K</div><div className="text-[11px] text-faint">本周 Token</div></div>
          <div><div className="num text-lg font-bold text-white">23</div><div className="text-[11px] text-faint">Agent 运行</div></div>
          <div><div className="num text-lg font-bold text-white">{stu.assists}</div><div className="text-[11px] text-faint">助教求助</div></div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div>
          {/* 行为时间线 */}
          <div className="glass p-5">
            <h3 className="mb-4 flex items-center gap-2 text-[14.5px] font-bold text-white"><Route size={15} className="text-indigo-300" /> 今日学习行为时间线</h3>
            <div className="relative space-y-0 pl-1">
              {behaviorTimeline.map((e, i) => {
                const Icon = typeIcon[e.type] ?? FileSearch
                return (
                  <div key={i} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {i < behaviorTimeline.length - 1 && <span className="absolute left-[13px] top-7 h-full w-px bg-gradient-to-b from-white/[0.14] to-transparent" />}
                    <span className="z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-3 ring-1 ring-inset ring-white/[0.12]">
                      <Icon size={12} className="text-indigo-300" />
                    </span>
                    <div className="flex flex-1 items-baseline gap-3">
                      <span className="num w-10 shrink-0 text-[11.5px] text-faint">{e.t}</span>
                      <p className="text-[12.5px] leading-relaxed text-slate-300">{e.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Agent 运行记录 */}
          <div className="glass mt-4 p-5">
            <h3 className="mb-1 text-[14.5px] font-bold text-white">Agent 运行记录</h3>
            <p className="mb-4 text-[11.5px] text-faint">点击展开每次运行的完整过程（含检索内容与工具调用）—— 过程性评价依据</p>
            <div className="space-y-2.5">
              {runs.map((r, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-line">
                  <button onClick={() => setOpen(o => o.map((x, j) => j === i ? !x : x))}
                    className="flex w-full items-center gap-3 bg-white/[0.02] px-4 py-3 text-left transition-colors hover:bg-white/[0.05]">
                    <b className="text-[12.5px] text-slate-200">{r.time}</b>
                    <span className="text-[12px] text-faint">{r.exp}</span>
                    <span className="badge-info num">{r.tok}</span>
                    <ChevronDown size={15} className={`ml-auto text-faint transition-transform ${open[i] ? 'rotate-180' : ''}`} />
                  </button>
                  {open[i] && (
                    <div className="space-y-0 border-t border-line px-4 py-2">
                      {r.msgs.map((m, j) => {
                        const [cls, label] = msgTag[m[0]]
                        return (
                          <div key={j} className="flex gap-3 border-b border-dashed border-white/[0.05] py-2.5 last:border-0">
                            <span className={`w-[76px] shrink-0 self-start rounded-md py-1 text-center text-[10.5px] ${cls}`}>{label}</span>
                            <div className="text-[12.5px] leading-relaxed text-slate-300"><b className="mr-1.5 text-[12px] text-slate-100">{m[1]}</b>{m[2]}</div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧：风险画像 + 对话审计 */}
        <div className="space-y-4">
          <div className="glass p-4">
            <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-white"><ShieldCheck size={14} className="text-emerald-300" /> AI 风险画像</h3>
            <div className="space-y-3">
              {riskLevels.map(r => (
                <div key={r.name}>
                  <div className="mb-1 flex justify-between text-[12px]"><span className="text-mut">{r.name}</span><b className="num text-slate-200">{r.v} / 100</b></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full" style={{ width: `${r.v}%`, background: r.v > 60 ? '#f87171' : r.v > 30 ? '#f59e0b' : '#34d399' }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-lg bg-emerald-400/[0.07] p-2.5 text-[11px] leading-relaxed text-emerald-200/90">
              综合判定：正常。有 2 次索要答案话术，但均发生在助教引导后的追问，未获得完整答案。
            </p>
          </div>

          <div className="glass p-4">
            <h3 className="mb-1 flex items-center gap-2 text-[14px] font-bold text-white"><MessageCircle size={14} className="text-amber-300" /> AI 助教对话审计</h3>
            <p className="mb-3 text-[11px] text-faint">仅展示风险相关片段，完整记录留存在盒子内</p>
            <div className="space-y-2">
              {chatAudit.map((c, i) => (
                <div key={i} className={`rounded-xl border p-2.5 ${c.risk ? 'border-rose-400/25 bg-rose-400/[0.06]' : 'border-line bg-white/[0.02]'}`}>
                  <div className="flex items-start gap-2">
                    {c.risk && <AlertTriangle size={12} className="mt-0.5 shrink-0 text-rose-300" />}
                    <p className={`text-[12px] leading-relaxed ${c.risk ? 'text-rose-100/90' : 'text-mut'}`}>「{c.q}」</p>
                  </div>
                  <p className="mt-1 text-[10.5px] text-faint">{c.risk ? '命中索要答案话术 · 助教已按引导模式拦截' : '正常学习性提问'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ================= 名单 / 分组 ================= */
export default function Profile() {
  const nav = useNavigate()
  const { sid } = useParams()
  const stu = sid ? students.find(s => s.id === sid) : null

  const [view, setView] = useState('list')   // list 名单 | group 分组
  const [group, setGroup] = useState('all')
  const [q, setQ] = useState('')

  if (sid) return stu
    ? <ProfileDetail stu={stu} />
    : (
      <div className="glass flex flex-col items-center gap-2 p-12 text-center">
        <Users size={24} className="text-faint" />
        <p className="text-[13px] text-mut">未找到该学生</p>
      </div>
    )

  const shown = students.filter(s =>
    (group === 'all' || s.group === group) &&
    (!q || s.name.includes(q) || s.id.includes(q))
  )

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25">
          <Users size={17} className="text-indigo-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">学生画像</h2>
          <p className="text-[11.5px] text-faint">名单 / 分组 —— 点击任意学生查看学习轨迹与 AI 助教对话</p>
        </div>
        <span className="ml-auto badge-info">20 人 · 工商2401</span>
      </div>

      {/* 工具条 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-2.5 p-3.5">
        <div className="seg">
          <button className={`seg-item ${view === 'list' ? 'on' : ''}`} onClick={() => setView('list')}><List size={12} className="mr-1 inline" />名单</button>
          <button className={`seg-item ${view === 'group' ? 'on' : ''}`} onClick={() => setView('group')}><LayoutGrid size={12} className="mr-1 inline" />分组</button>
        </div>
        {view === 'list' && (
          <>
            <div className="seg flex-wrap">
              <button className={`seg-item ${group === 'all' ? 'on' : ''}`} onClick={() => setGroup('all')}>全部</button>
              {GROUPS.map(g => (
                <button key={g} className={`seg-item ${group === g ? 'on' : ''}`} onClick={() => setGroup(g)}>{g}</button>
              ))}
            </div>
            <div className="relative ml-auto">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input className="input w-44 pl-8" placeholder="搜索姓名 / 学号…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
          </>
        )}
      </div>

      {/* ===== 名单视图 ===== */}
      {view === 'list' && (
        <div className="glass p-2 pb-0">
          <div className="overflow-x-auto">
            <table className="tbl w-full">
              <thead><tr><th>学号</th><th>姓名</th><th>分组</th><th>实验进度</th><th>已批均分</th><th>L6 状态</th><th>在线</th><th>最近活跃</th><th></th></tr></thead>
              <tbody>
                {shown.map(s => (
                  <tr key={s.id} className="cursor-pointer" onClick={() => nav(`/teacher/profile/${s.id}`)}>
                    <td className="num text-faint">{s.id}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar name={s.name} size="h-6 w-6" text="text-[10px]" />
                        <b className="text-slate-200">{s.name}</b>
                        {riskSet.has(s.name) && <span title="预警名单" className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(244,63,94,0.8)]" />}
                      </div>
                    </td>
                    <td className="text-mut">{s.group}</td>
                    <td><PBar pct={Math.round(s.progress / 8 * 100)} w="w-16" /> <span className="num text-[12px] text-mut">{s.progress}/8</span></td>
                    <td><b className={`num ${mean(s) >= 80 ? 'text-indigo-300' : mean(s) >= 70 ? 'text-slate-300' : 'text-amber-300'}`}>{mean(s)}</b></td>
                    <td><span className={exp6Meta[s.exp6]}>{exp6Text[s.exp6]}</span></td>
                    <td>{s.online
                      ? <span className="flex items-center gap-1.5 text-[12px] text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" />在线</span>
                      : <span className="text-[12px] text-faint">离线</span>}</td>
                    <td className="text-faint">{s.lastActive}</td>
                    <td className="text-indigo-300">轨迹 · 对话 ›</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===== 分组视图 ===== */}
      {view === 'group' && (
        <div className="grid gap-3.5 md:grid-cols-2">
          {GROUPS.map((g, i) => {
            const mem = students.filter(s => s.group === g)
            const gAvg = Math.round(mem.reduce((a, s) => a + mean(s), 0) / mem.length)
            const done6 = mem.filter(s => s.exp6 === 'done').length
            const prog = Math.round(mem.reduce((a, s) => a + s.progress, 0) / mem.length)
            return (
              <div key={g} className="glass animate-fade-up p-5" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 text-[13px] font-bold text-indigo-300 ring-1 ring-inset ring-indigo-400/25">{g[0]}</span>
                  <b className="text-[14.5px] text-white">{g}</b>
                  <span className="text-[11.5px] text-faint">{mem.length} 人</span>
                  <span className="ml-auto text-[12px] text-mut">均分 <b className={`num ${gAvg >= 80 ? 'text-indigo-300' : 'text-amber-300'}`}>{gAvg}</b></span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.05] pt-3 text-center">
                  <div><b className="num text-[16px] text-white">{prog}/8</b><div className="mt-0.5 text-[10.5px] text-faint">平均进度</div></div>
                  <div><b className="num text-[16px] text-white">{done6}/{mem.length}</b><div className="mt-0.5 text-[10.5px] text-faint">L6 已交</div></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {mem.map(s => (
                    <button key={s.id} onClick={() => nav(`/teacher/profile/${s.id}`)}
                      className={`group flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 transition-colors hover:border-indigo-400/40 ${riskSet.has(s.name) ? 'border-rose-400/25 bg-rose-400/[0.05]' : 'border-line bg-white/[0.02]'}`}>
                      <Avatar name={s.name} size="h-5 w-5" text="text-[9px]" />
                      <span className="text-[11.5px] text-slate-300">{s.name}</span>
                      <ChevronRight size={11} className="text-faint transition-transform group-hover:translate-x-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
