import { useState } from 'react'
import { Award, Download, GraduationCap, Check, X, FlaskConical, TrendingUp } from 'lucide-react'
import { students, experiments } from '../../data'
import { Avatar, Modal } from '../../components/ui'
import { useApp } from '../../context'

const expList = experiments.slice(0, 6)

export default function Gradebook() {
  const { toast } = useApp()
  const [view, setView] = useState('exp')       // exp 按实验 | stu 按学生
  const [expNo, setExpNo] = useState(6)
  const [grading, setGrading] = useState(null)  // { stu, exp, old }
  const [score, setScore] = useState('')

  const avg = f => Math.round(students.reduce((s, x) => s + (x.grades[f] ?? 0), 0) / students.filter(x => x.grades[f]).length)
  const classAvg = Math.round(students.reduce((s, x) => s + Object.values(x.grades).reduce((a, b) => a + b, 0) / Object.keys(x.grades).length, 0) / students.length)

  const scoreOf = (s, no) => no <= 5 ? (s.grades[no] ?? null) : (s.exp6 === 'done' ? 88 : null)

  const scoreCls = v => v == null ? 'text-faint' : v >= 90 ? 'text-emerald-300' : v >= 80 ? 'text-indigo-300' : v >= 70 ? 'text-slate-300' : 'text-amber-300'
  const cellCls = v => v == null ? 'bg-white/[0.015] text-faint' : v >= 90 ? 'bg-emerald-400/[0.06]' : v >= 60 ? 'bg-white/[0.03]' : 'bg-amber-400/[0.07]'

  /* 按实验视图：当前实验的成绩分布与升序列表 */
  const scores = students.map(s => scoreOf(s, expNo)).filter(v => v != null)
  const dist = {
    ex: scores.filter(v => v >= 90).length,
    ok: scores.filter(v => v >= 60 && v < 90).length,
    poor: scores.filter(v => v < 60).length,
    miss: students.length - scores.length,
  }
  const expAvg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
  const byExpList = [...students].sort((a, b) => (scoreOf(a, expNo) ?? 999) - (scoreOf(b, expNo) ?? 999))

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25">
          <Award size={17} className="text-indigo-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">成绩管理</h2>
          <p className="text-[11.5px] text-faint">按实验 · 按学生 —— 点击分数单元格现场批改或调分，实时同步学生端</p>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          <span className="rounded-full border border-line bg-white/[0.03] px-3 py-1 text-[12px] text-mut">班级均分 <b className="num text-white">{classAvg}</b></span>
          <button className="btn-ghost" onClick={() => toast('已导出成绩册 Excel（演示）')}><Download size={13} /> 导出 Excel</button>
        </div>
      </div>

      {/* 视图切换 */}
      <div className="seg mb-4 w-fit">
        <button className={`seg-item ${view === 'exp' ? 'on' : ''}`} onClick={() => setView('exp')}><FlaskConical size={12} className="mr-1 inline" />按实验</button>
        <button className={`seg-item ${view === 'stu' ? 'on' : ''}`} onClick={() => setView('stu')}><TrendingUp size={12} className="mr-1 inline" />按学生</button>
      </div>

      {/* ===== 按实验 ===== */}
      {view === 'exp' && (
        <div className="space-y-4">
          {/* 实验选择 */}
          <div className="glass flex flex-wrap items-center gap-2 p-3.5">
            <span className="text-[12px] text-faint">选择实验</span>
            <div className="seg flex-wrap">
              {expList.map(e => (
                <button key={e.no} className={`seg-item num ${expNo === e.no ? 'on' : ''}`} onClick={() => setExpNo(e.no)}>{e.code}</button>
              ))}
            </div>
            <span className="ml-auto truncate text-[12px] text-mut">{expList.find(e => e.no === expNo).title.split(' · ')[1]}</span>
          </div>

          {/* 概览条 */}
          <div className="glass p-5">
            <div className="mb-4 flex flex-wrap items-center gap-x-7 gap-y-2">
              <div><b className="num text-[22px] font-bold text-white">{expAvg}</b><span className="ml-1 text-[11.5px] text-faint">均分</span></div>
              <div><b className="num text-[22px] font-bold text-emerald-300">{scores.length}</b><span className="ml-1 text-[11.5px] text-faint">已提交 / 20</span></div>
              <div><b className="num text-[22px] font-bold text-indigo-300">{scores.length ? Math.max(...scores) : '—'}</b><span className="ml-1 text-[11.5px] text-faint">最高</span></div>
              <div><b className="num text-[22px] font-bold text-amber-300">{scores.length ? Math.min(...scores) : '—'}</b><span className="ml-1 text-[11.5px] text-faint">最低</span></div>
            </div>
            {/* 分数段分布 */}
            <div className="mb-2 flex h-3 w-full overflow-hidden rounded-full bg-white/[0.04]">
              {[['ex', 'bg-emerald-400'], ['ok', 'bg-indigo-400'], ['poor', 'bg-amber-400'], ['miss', 'bg-white/[0.08]']].map(([k, cls]) => (
                dist[k] > 0 && <div key={k} className={cls} style={{ width: `${dist[k] / students.length * 100}%` }} title={dist[k]} />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-faint">
              <span><b className="num text-emerald-300">{dist.ex}</b> 优秀（≥90）</span>
              <span><b className="num text-indigo-300">{dist.ok}</b> 合格（60-89）</span>
              <span><b className="num text-amber-300">{dist.poor}</b> 需辅导（&lt;60）</span>
              <span><b className="num">{dist.miss}</b> 未提交</span>
            </div>
          </div>

          {/* 学生成绩升序列表 */}
          <div className="glass p-2 pb-0">
            <div className="flex items-center gap-2 px-3 py-2.5">
              <h3 className="text-[13.5px] font-bold text-white">{expList.find(e => e.no === expNo).code} 成绩明细</h3>
              <span className="text-[11.5px] text-faint">低分在前 · 点击分数现场调分</span>
            </div>
            <div className="overflow-x-auto">
              <table className="tbl w-full min-w-[640px]">
                <thead><tr><th>学号</th><th>姓名</th><th>分组</th><th>总进度</th><th>{expList.find(e => e.no === expNo).code} 得分</th><th>判定</th></tr></thead>
                <tbody>
                  {byExpList.map(s => {
                    const v = scoreOf(s, expNo)
                    return (
                      <tr key={s.id} className="cursor-pointer" onClick={() => { setGrading({ stu: s, exp: expNo, old: v }); setScore(v ?? '') }}>
                        <td className="num text-faint">{s.id}</td>
                        <td><div className="flex items-center gap-2"><Avatar name={s.name} size="h-6 w-6" text="text-[10px]" /><b className="text-slate-200">{s.name}</b></div></td>
                        <td className="text-mut">{s.group}</td>
                        <td className="num text-mut">{s.progress}/8</td>
                        <td><span className={`num rounded-lg px-2.5 py-1 text-[13px] font-semibold ${cellCls(v)} ${scoreCls(v)}`}>{v ?? '—'}</span></td>
                        <td>
                          {v == null ? <span className="badge-locked">未提交</span>
                            : v >= 90 ? <span className="badge-ok">优秀</span>
                            : v >= 60 ? <span className="badge-info">合格</span>
                            : <span className="badge-bad">需辅导</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===== 按学生（成绩矩阵） ===== */}
      {view === 'stu' && (
        <div>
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
                  {expList.map(e => <th key={e.no} className="text-center">{e.code}</th>)}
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
                      {expList.map(e => {
                        const v = scoreOf(s, e.no)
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
                  {expList.map(e => <td key={e.no} className="num text-center text-slate-300">{e.no <= 5 ? avg(e.no) : '—'}</td>)}
                  <td className="num text-center text-white">{classAvg}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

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
