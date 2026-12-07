import { useNavigate } from 'react-router-dom'
import { TrendingDown, Lightbulb, AlertTriangle, Eye, ListOrdered } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { commonErrors, stepErrors, students } from '../../data'
import { Avatar, chartTip, chartGrid, chartAxis } from '../../components/ui'

const rankCls = [
  'bg-rose-400/15 text-rose-300 ring-1 ring-inset ring-rose-400/30',
  'bg-amber-400/15 text-amber-300 ring-1 ring-inset ring-amber-400/30',
  'bg-amber-400/10 text-amber-200/90 ring-1 ring-inset ring-amber-400/20',
]

/* 弱势学生：按已批实验均分升序取前 6，弱项 = 最低分实验 */
const weakStudents = students.map(s => {
  const scores = Object.entries(s.grades)
  const avg = Math.round(scores.reduce((a, [, v]) => a + v, 0) / scores.length)
  const weak = scores.reduce((a, b) => (b[1] < a[1] ? b : a))
  const rel = commonErrors.find(c => c.exp === `L${weak[0]}`)
  return { ...s, avg, weakNo: Number(weak[0]), weakScore: weak[1], rel }
}).sort((a, b) => a.avg - b.avg).slice(0, 6)

export default function Mistakes() {
  const nav = useNavigate()
  const maxStep = Math.max(...stepErrors.map(s => s.错误人次))

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-400/10 ring-1 ring-inset ring-rose-400/25">
          <TrendingDown size={17} className="text-rose-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">常错分析</h2>
          <p className="text-[11.5px] text-faint">排行 · 步骤 · 学生 —— 自动聚合全班实验过程数据，定位共性问题与个体薄弱点</p>
        </div>
        <span className="badge-bad ml-auto">L6 知识中枢 · 本周实验</span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        {/* ===== 左：常错排行 ===== */}
        <div className="glass p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <ListOrdered size={15} className="text-rose-300" />
            <h3 className="text-[14.5px] font-bold text-white">常错类型排行</h3>
            <span className="ml-auto text-[11px] text-faint">按出错人次降序 · 全部实验</span>
          </div>
          <div className="space-y-2.5">
            {commonErrors.map((c, i) => (
              <div key={i} className="flex items-start gap-3.5 rounded-xl border border-line bg-white/[0.02] p-3.5 transition-colors hover:border-rose-400/25">
                <span className={`num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold ${rankCls[i] ?? 'bg-white/[0.05] text-faint'}`}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="num rounded bg-white/[0.06] px-1.5 py-0.5 text-[11px] text-slate-300">{c.exp}</b>
                    <span className="text-[12px] text-faint">{c.step}</span>
                    <span className="num ml-auto text-[11px] text-rose-300">{c.rate}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-slate-300">{c.err}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1 max-w-[220px] flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-amber-400" style={{ width: c.rate }} />
                    </div>
                    <span className="num shrink-0 text-[11px] text-faint">{c.count} 人次</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===== 右：L6 步骤分布 ===== */}
        <div className="glass h-fit p-5">
          <h3 className="text-[14.5px] font-bold text-white">L6 各步骤错误人次</h3>
          <p className="mb-3 mt-0.5 text-[11.5px] text-faint">「检索调优」是全班卡点，建议课堂集中讲评</p>
          <div className="h-[190px]">
            <ResponsiveContainer>
              <BarChart data={stepErrors} margin={{ top: 5, right: 5, left: -22, bottom: 0 }} barSize={30}>
                <CartesianGrid {...chartGrid} />
                <XAxis dataKey="step" {...chartAxis} />
                <YAxis {...chartAxis} />
                <Tooltip {...chartTip} />
                <Bar dataKey="错误人次" radius={[6, 6, 0, 0]}>
                  {stepErrors.map((s, i) => (
                    <Cell key={s.step} fill={s.错误人次 === maxStep ? '#fb7185' : '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* 讲评建议 */}
          <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3.5">
            <div className="flex items-center gap-2">
              <Lightbulb size={13} className="text-amber-300" />
              <b className="text-[12.5px] text-amber-100">本周讲评建议（AI 生成）</b>
            </div>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-amber-100/85">
              <li>· 课前 10 分钟集中讲「混合检索的适用题型」，用条款编号类问题做正反例对比</li>
              <li>· 拒答边界：强调「约束 + 兜底」缺一不可，展示无兜底时的编造案例</li>
              <li>· 4 名「语料入库」出错学生多为分段粒度问题，可推送 U14 重学</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ===== 错误集中的学生 ===== */}
      <div className="glass mt-4 p-2 pb-0">
        <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
          <AlertTriangle size={15} className="text-amber-300" />
          <h3 className="text-[14.5px] font-bold text-white">错误集中的学生</h3>
          <span className="text-[11.5px] text-faint">按已批实验均分升序 · 弱项关联常错类型 · 点击进入画像</span>
        </div>
        <div className="overflow-x-auto">
          <table className="tbl w-full min-w-[760px]">
            <thead><tr><th>#</th><th>姓名</th><th>分组</th><th>已批均分</th><th>弱项实验</th><th>对应常错</th><th>建议干预</th><th></th></tr></thead>
            <tbody>
              {weakStudents.map((s, i) => (
                <tr key={s.id} className="cursor-pointer" onClick={() => nav(`/teacher/profile/${s.id}`)}>
                  <td className="num text-faint">{i + 1}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Avatar name={s.name} size="h-6 w-6" text="text-[10px]" />
                      <b className="text-slate-200">{s.name}</b>
                      <span className="num text-[11px] text-faint">{s.id}</span>
                    </div>
                  </td>
                  <td className="text-mut">{s.group}</td>
                  <td><b className={`num ${s.avg >= 80 ? 'text-indigo-300' : s.avg >= 70 ? 'text-slate-300' : 'text-amber-300'}`}>{s.avg}</b></td>
                  <td>
                    <span className="num rounded bg-white/[0.06] px-1.5 py-0.5 text-[11.5px] text-slate-300">L{s.weakNo}</span>
                    <span className="num ml-1.5 text-[11px] text-faint">{s.weakScore} 分</span>
                  </td>
                  <td className="max-w-[240px]"><span className="block truncate text-[11.5px] text-mut">{s.rel ? s.rel.err : '步骤规范与提交完整度待加强'}</span></td>
                  <td><span className="text-[11.5px] text-cyan-300">{s.rel ? s.rel.tip : '推送对应单元重学'}</span></td>
                  <td className="text-indigo-300">画像 ›</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
