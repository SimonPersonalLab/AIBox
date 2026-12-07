import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Route, ChevronDown, LogIn, Pencil, Search, MessageCircle, Upload, PlayCircle, AlertTriangle, ShieldCheck, FileSearch } from 'lucide-react'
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

export default function Trajectory() {
  const nav = useNavigate()
  const { sid } = useParams()
  const stu = students.find(s => s.id === sid) ?? students[2]
  const [open, setOpen] = useState(runs.map(r => r.open))

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center gap-1.5 text-[12.5px] text-faint">
        <button className="hover:text-indigo-300" onClick={() => nav('/teacher')}>班级总览</button>
        <span>/</span>
        <b className="text-slate-300">{stu.name} · 学习轨迹</b>
      </div>

      {/* 学生信息头 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-4 p-4">
        <Avatar name={stu.name} size="h-11 w-11" text="text-[15px]" gradient="from-pink-400 to-rose-600" />
        <div>
          <div className="flex items-center gap-2">
            <b className="text-[15px] text-white">{stu.name}</b>
            <span className="num text-[11.5px] text-faint">{stu.id} · {stu.group}</span>
            <span className={stu.exp6 === 'doing' ? 'badge-doing' : 'badge-ok'}>L6 {stu.exp6 === 'doing' ? '进行中' : '已提交'}</span>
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
