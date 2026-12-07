import { useState } from 'react'
import { Award, Download, GraduationCap, Check, X } from 'lucide-react'
import { students, experiments } from '../../data'
import { Avatar, Modal } from '../../components/ui'
import { useApp } from '../../context'

export default function Gradebook() {
  const { toast } = useApp()
  const [grading, setGrading] = useState(null) // { stu, exp }
  const [score, setScore] = useState('')

  const avg = f => Math.round(students.reduce((s, x) => s + (x.grades[f] ?? 0), 0) / students.filter(x => x.grades[f]).length)
  const classAvg = Math.round(students.reduce((s, x) => s + Object.values(x.grades).reduce((a, b) => a + b, 0) / Object.keys(x.grades).length, 0) / students.length)

  const scoreCls = v => v == null ? 'text-faint' : v >= 90 ? 'text-emerald-300' : v >= 80 ? 'text-indigo-300' : v >= 70 ? 'text-slate-300' : 'text-amber-300'
  const cellCls = v => v == null ? 'bg-white/[0.015] text-faint' : v >= 90 ? 'bg-emerald-400/[0.06]' : v >= 60 ? 'bg-white/[0.03]' : 'bg-amber-400/[0.07]'

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25"><Award size={15} className="text-indigo-300" /></span>
          <div>
            <h2 className="text-[16px] font-bold text-white">成绩册</h2>
            <p className="text-[11.5px] text-faint">L6 进行中 · 点击分数单元格现场批改或调分</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          <span className="rounded-full border border-line bg-white/[0.03] px-3 py-1 text-[12px] text-mut">班级均分 <b className="num text-white">{classAvg}</b></span>
          <button className="btn-ghost" onClick={() => toast('已导出成绩册 Excel（演示）')}><Download size={13} /> 导出 Excel</button>
        </div>
      </div>

      {/* 图例 */}
      <div className="mb-3 flex flex-wrap items-center gap-4 px-1 text-[11px] text-faint">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-emerald-400/[0.35]" /> ≥ 90 优秀</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-white/10" /> 60-89 合格</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-amber-400/[0.35]" /> &lt; 60 需辅导</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-white/[0.04] ring-1 ring-line" /> 未提交</span>
      </div>

      <div className="glass overflow-x-auto p-2">
        <table className="tbl w-full min-w-[860px]">
          <thead>
            <tr>
              <th>学号</th><th>姓名</th>
              {experiments.slice(0, 6).map(e => <th key={e.no} className="text-center">{e.code}</th>)}
              <th className="text-center">均分</th>
            </tr>
          </thead>
          <tbody>
            {students.map(s => {
              const done = Object.keys(s.grades).length
              const mean = done ? Math.round(Object.values(s.grades).reduce((a, b) => a + b, 0) / done) : 0
              return (
                <tr key={s.id}>
                  <td className="num text-faint">{s.id}</td>
                  <td><div className="flex items-center gap-2"><Avatar name={s.name} size="h-6 w-6" text="text-[10px]" /><b className="text-slate-200">{s.name}</b></div></td>
                  {experiments.slice(0, 6).map(e => {
                    const v = e.no <= 5 ? (s.grades[e.no] ?? null) : (s.exp6 === 'done' ? 88 : null)
                    return (
                      <td key={e.no} className="text-center">
                        <button onClick={() => { setGrading({ stu: s, exp: e.no, old: v }); setScore(v ?? '') }}
                          className={`num mx-auto flex h-8 w-9 items-center justify-center rounded-lg text-[13px] font-semibold transition-transform hover:scale-110 ${cellCls(v)} ${scoreCls(v)}`}>
                          {v ?? '—'}
                        </button>
                      </td>
                    )
                  })}
                  <td className="text-center"><b className={`num ${scoreCls(mean)}`}>{mean || '—'}</b></td>
                </tr>
              )
            })}
            <tr className="font-semibold">
              <td className="text-faint">—</td><td className="text-mut">实验均分</td>
              {experiments.slice(0, 6).map(e => <td key={e.no} className="num text-center text-slate-300">{e.no <= 5 ? avg(e.no) : '—'}</td>)}
              <td className="num text-center text-white">{classAvg}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 批改弹窗 */}
      <Modal open={!!grading} onClose={() => setGrading(null)} title={`批改 · ${grading?.stu?.name ?? ''} / L${grading?.exp ?? ''}`} icon={GraduationCap} width="max-w-sm">
        {grading && (
          <div>
            <p className="mb-3 text-[12.5px] text-mut">当前得分：<b className={`num ${scoreCls(grading.old)}`}>{grading.old ?? '未提交'}</b></p>
            <label className="mb-1 block text-[12px] text-mut">新分数（0-100）</label>
            <input className="input num" type="number" min={0} max={100} value={score} onChange={e => setScore(e.target.value)} />
            <div className="mt-4 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setGrading(null)}><X size={13} /> 取消</button>
              <button className="btn-gradient" onClick={() => { toast(`${grading.stu.name} · L${grading.exp} 已记 ${score} 分，学生端实时同步`); setGrading(null) }}><Check size={13} /> 确认批改</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
