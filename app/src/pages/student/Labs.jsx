import { useNavigate } from 'react-router-dom'
import { FlaskConical, CheckCircle2, Play, Lock, Clock } from 'lucide-react'
import { experiments } from '../../data'
import { coursePack, labs, unitById } from '../../knowledge'
import { Diff } from '../../components/ui'
import { useApp } from '../../context'
import { DEFAULT_RAG_COURSE } from '../../features/rag-studio/ragStudioState'

const stMeta = {
  done: { badge: 'badge-ok', label: '已完成', icon: CheckCircle2, iconCls: 'text-emerald-300' },
  doing: { badge: 'badge-doing', label: '进行中', icon: Play, iconCls: 'text-amber-300' },
  locked: { badge: 'badge-locked', label: '未解锁', icon: Lock, iconCls: 'text-faint' },
}

export default function Labs() {
  const nav = useNavigate()
  const { toast, coursePacks } = useApp()
  const availableLabs = new Set([...coursePack.labs, ...coursePacks.filter(pack => pack.releasedAt).flatMap(pack => pack.labs)])

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 ring-1 ring-inset ring-cyan-400/25">
          <FlaskConical size={17} className="text-cyan-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">课程实验</h2>
          <p className="text-[11.5px] text-faint">任务 · 工作区 · 提交 —— 点击进入实验详情与 Agent 工作台</p>
        </div>
        <span className="ml-auto text-[12px] text-faint">
          课程包内 <b className="num text-cyan-300">{availableLabs.size}</b> 个 · 全部 <b className="num text-slate-300">{labs.length}</b> 个
        </span>
      </div>

      {/* 实验卡片 */}
      <div className="grid gap-3.5 lg:grid-cols-2">
        {labs.map((l, i) => {
          const e = experiments.find(x => x.no === l.no)
          const st = stMeta[e.st]
          const inPack = availableLabs.has(l.no)
          const ready = l.requires.every(r => unitById(r).status === 'mastered')
          const isRagLab = l.no === 6
          return (
            <div key={l.no}
              role={isRagLab ? 'link' : undefined} tabIndex={isRagLab ? 0 : undefined}
              onKeyDown={isRagLab ? event => {
                if (event.key === 'Enter') nav(DEFAULT_RAG_COURSE)
              } : undefined}
              onClick={() => {
                if (isRagLab) return nav(DEFAULT_RAG_COURSE)
                if (e.st === 'done') return toast('原型演示 L6 完整页面，其余实验页面结构相同')
                nav(`/student/exp/${l.no}`)
              }}
              className={`glass glass-hover group animate-fade-up cursor-pointer p-5 ${!inPack ? 'opacity-80' : ''}`}
              style={{ animationDelay: `${i * 40}ms` }}>
              <div className="flex gap-4">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl num text-[15px] font-bold
                  ${e.st === 'done' ? 'bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/25'
                    : e.st === 'doing' ? 'bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/25'
                      : 'bg-white/[0.04] text-faint ring-1 ring-inset ring-white/[0.08]'}`}>
                  {e.st === 'done' ? <CheckCircle2 size={18} /> : e.st === 'doing' ? <Play size={16} /> : <Lock size={15} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14.5px] font-semibold text-white">{l.title}</h4>
                    <span className={`shrink-0 ${st.badge}`}>
                      <st.icon size={11} className="mr-0.5 inline" />{st.label}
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
                    {!inPack && <span className="ml-1 rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-faint">老师暂缓 · 可申请</span>}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3">
                    <div className="flex items-center gap-3">
                      <Diff n={l.diff} />
                      <span className="flex items-center gap-1 text-[11px] text-faint"><Clock size={11} />{l.hours} 学时 · {e.week}</span>
                    </div>
                    <span className="flex items-center gap-2">
                      {e.st === 'done' && <span className="num text-[12px] text-emerald-300">{e.score} 分</span>}
                      {isRagLab && <span className="badge-pri">进入工作台 →</span>}
                      {!isRagLab && e.st === 'doing' && !ready && <span className="badge-locked"><Lock size={10} />先修中</span>}
                      {!isRagLab && e.st === 'doing' && ready && <span className="badge-pri">继续实验 →</span>}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
