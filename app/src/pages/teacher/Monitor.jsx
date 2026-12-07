import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Radio, Play, MessageCircle, Clock, Zap, UserCheck } from 'lucide-react'
import { students, activityPool } from '../../data'
import { Avatar, Ring } from '../../components/ui'

const tagMeta = {
  run: { cls: 'badge-pri', label: 'AGENT' },
  edit: { cls: 'badge-info', label: '编辑' },
  ask: { cls: 'badge-doing', label: '提问' },
  submit: { cls: 'badge-ok', label: '提交' },
  kb: { cls: 'badge-info', label: '知识库' },
  view: { cls: 'badge-locked', label: '浏览' },
  warn: { cls: 'badge-bad', label: '频控' },
}

export default function Monitor() {
  const nav = useNavigate()
  const [feed, setFeed] = useState(() => {
    const now = Date.now()
    return activityPool.slice(0, 7).map((e, i) => {
      const d = new Date(now - i * 4 * 60000)
      return { ...e, id: i, at: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
    })
  })
  const [tick, setTick] = useState(0)
  const online = students.filter(s => s.online)
  const running = 5

  useEffect(() => {
    const t = setInterval(() => {
      setTick(x => x + 1)
      setFeed(f => {
        const e = activityPool[Math.floor(Math.random() * activityPool.length)]
        const now = new Date()
        const item = { ...e, id: Date.now(), at: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}` }
        return [item, ...f].slice(0, 10)
      })
    }, 4000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/10 ring-1 ring-inset ring-emerald-400/25">
          <Radio size={15} className="text-emerald-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">课堂实时监控</h2>
          <p className="text-[11.5px] text-faint">教室内每台终端的学习状态 · 5 秒轮询刷新 · 支持投屏到大屏</p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-1 text-[11.5px] text-emerald-300">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" /> LIVE · 第 {tick} 次刷新
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="glass flex items-center gap-4 p-4">
          <Ring pct={online.length / 20 * 100} label={`${online.length}`} sub="/ 20 在线" size={76} stroke={7} />
          <div className="text-[12px] leading-relaxed text-mut">出勤率 <b className="num text-white">{Math.round(online.length / 20 * 100)}%</b><br />罗静 / 黄鹏连续未登录</div>
        </div>
        <div className="glass flex items-center gap-4 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25"><Play size={19} className="text-indigo-300" /></span>
          <div><div className="num text-[20px] font-bold text-white">{running} <span className="text-[11px] font-normal text-faint">路</span></div><div className="text-[11.5px] text-mut">Agent 正在运行</div></div>
        </div>
        <div className="glass flex items-center gap-4 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 ring-1 ring-inset ring-amber-400/25"><MessageCircle size={19} className="text-amber-300" /></span>
          <div><div className="num text-[20px] font-bold text-white">4 <span className="text-[11px] font-normal text-faint">人</span></div><div className="text-[11.5px] text-mut">AI 助教对话中 · 累计 38 次</div></div>
        </div>
        <div className="glass flex items-center gap-4 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 ring-1 ring-inset ring-cyan-400/25"><Zap size={19} className="text-cyan-300" /></span>
          <div><div className="num text-[20px] font-bold text-white">5 / 8</div><div className="text-[11.5px] text-mut">云端并发 · 0 人排队 · 健康</div></div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[380px_1fr]">
        {/* 实时活动流 */}
        <div className="glass p-4">
          <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-white"><Clock size={14} className="text-emerald-300" /> 实时活动流</h3>
          <div className="space-y-1">
            {feed.map((e, i) => {
              const m = tagMeta[e.tag]
              return (
                <div key={e.id} className={`flex items-start gap-2.5 rounded-xl p-2.5 transition-opacity ${i === 0 ? 'animate-fade-up bg-white/[0.04]' : ''} ${i > 5 ? 'opacity-50' : ''}`}>
                  <span className="num mt-0.5 shrink-0 text-[10.5px] text-faint">{e.at}</span>
                  <span className={`${m.cls} shrink-0`}>{m.label}</span>
                  <p className="text-[12px] leading-relaxed"><b className="text-slate-200">{e.s}</b> <span className="text-mut">{e.a}</span><br /><span className="text-[11px] text-faint">{e.d}</span></p>
                </div>
              )
            })}
          </div>
        </div>

        {/* 在线学生网格 */}
        <div className="glass p-4">
          <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-white"><UserCheck size={14} className="text-indigo-300" /> 正在学习的学生 <span className="ml-1 font-normal text-faint">点击卡片进入轨迹</span></h3>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {online.slice(0, 12).map(s => (
              <button key={s.id} onClick={() => nav(`/teacher/trajectory/${s.id}`)}
                className="group rounded-xl border border-line bg-white/[0.02] p-3 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-400/40">
                <div className="flex items-center gap-2.5">
                  <Avatar name={s.name} />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-slate-200">{s.name}</div>
                    <div className="num text-[10.5px] text-faint">{s.id}</div>
                  </div>
                  <span className={`ml-auto badge ${s.exp6 === 'doing' ? 'badge-doing' : 'badge-ok'}`}>{s.exp6 === 'doing' ? '进行中' : '已提交'}</span>
                </div>
                <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-mut">
                  <span className="h-1.5 w-1.5 shrink-0 animate-pulse-dot rounded-full bg-indigo-400" />
                  <span className="truncate">{s.activity}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[10.5px] text-faint">
                  <span>已持续 {s.since} 分钟</span>
                  <span className="num">L6 · {s.token}K tok</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
