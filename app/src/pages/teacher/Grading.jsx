import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  PenLine, Check, X, Sparkles, Clock, FileSearch, Eye, CheckCircle2, ChevronRight,
} from 'lucide-react'
import { students } from '../../data'
import { Avatar, Modal } from '../../components/ui'
import { useApp } from '../../context'

/* L6 提交派生：exp6 === done 的学生即待批队列 */
const pendingList = students.filter(s => s.exp6 === 'done').map((s, i) => ({
  stu: s,
  time: ['2 分钟前', '25 分钟前', '1 小时前', '2 小时前', '3 小时前', '5 小时前', '昨天 20:11', '昨天 18:47',
    '昨天 16:02', '昨天 15:31', '昨天 14:12', '昨天 11:26', '昨天 10:05', '昨天 09:44', '前天 21:33', '前天 19:20'][i] ?? '前天',
  ai: Math.min(98, (s.grades[5] ?? 80) + 3),
  pass: ['5/5', '4/5', '5/5', '5/5', '4/5', '3/5', '5/5', '4/5', '5/5', '4/5', '5/5', '5/5', '4/5', '3/5', '5/5', '4/5'][i] ?? '4/5',
  cite: ['8/8', '7/8', '8/8', '6/8', '8/8', '7/8', '5/8', '8/8', '8/8', '6/8', '7/8', '8/8', '8/8', '5/8', '7/8', '8/8'][i] ?? '7/8',
}))

/* 已批：L5 批改记录 */
const doneList = students.slice(0, 8).map(s => ({
  stu: s, exp: 'L5', score: s.grades[5],
  time: '上周五',
  comment: '阈值权衡分析有业务视角，混淆矩阵成本计算正确。建议补一节特征公平性讨论。',
}))

const RUBRIC = [
  { k: 'seg', name: '分段与入库治理', full: 25 },
  { k: 'retr', name: '混合检索调优', full: 25 },
  { k: 'rej', name: '拒答边界测试', full: 30 },
  { k: 'rep', name: '对照实验与报告', full: 20 },
]

export default function Grading() {
  const { toast } = useApp()
  const nav = useNavigate()
  const [tab, setTab] = useState('pending')
  const [review, setReview] = useState(null)   // 待批中的某条
  const [comment, setComment] = useState('')
  const [graded, setGraded] = useState(new Set())

  const shownPending = pendingList.filter(p => !graded.has(p.stu.id))

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 ring-1 ring-inset ring-amber-400/25">
          <PenLine size={17} className="text-amber-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">实验批改</h2>
          <p className="text-[11.5px] text-faint">待批 · 已批 —— AI 预批 + 评分细则，教师确认后成绩与评语实时同步学生端</p>
        </div>
        <span className="ml-auto badge-doing px-3 py-1">L6 知识中枢 · 本周实验</span>
      </div>

      {/* 状态切换 */}
      <div className="seg mb-4 w-fit">
        <button className={`seg-item ${tab === 'pending' ? 'on' : ''}`} onClick={() => setTab('pending')}>待批 ({shownPending.length})</button>
        <button className={`seg-item ${tab === 'done' ? 'on' : ''}`} onClick={() => setTab('done')}>已批 ({doneList.length + (pendingList.length - shownPending.length)})</button>
      </div>

      {/* ===== 待批列表 ===== */}
      {tab === 'pending' && (
        <div className="space-y-2.5">
          {shownPending.length === 0 && (
            <div className="glass flex flex-col items-center gap-2 p-12 text-center">
              <CheckCircle2 size={24} className="text-emerald-300" />
              <p className="text-[13px] text-mut">待批队列为空，全部处理完毕</p>
            </div>
          )}
          {shownPending.map(p => (
            <div key={p.stu.id} className="glass p-4 transition-colors hover:border-amber-400/30">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar name={p.stu.name} size="h-9 w-9" text="text-[12px]" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <b className="text-[13.5px] text-white">{p.stu.name}</b>
                    <span className="num text-[11px] text-faint">{p.stu.id} · {p.stu.group}</span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-faint">
                    <span className="flex items-center gap-1"><Clock size={10} />{p.time} 提交</span>
                    <span className="flex items-center gap-1"><FileSearch size={10} />拒答边界 {p.pass}</span>
                    <span>引用标注 {p.cite}</span>
                  </div>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-2.5">
                  <span className="flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/[0.08] px-3 py-1 text-[11.5px] text-indigo-200">
                    <Sparkles size={11} className="text-indigo-300" /> AI 预批 <b className="num">{p.ai}</b> 分
                  </span>
                  <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={() => nav(`/teacher/profile/${p.stu.id}`)}><Eye size={12} /> 看轨迹</button>
                  <button className="btn-gradient px-3.5 py-1.5 text-[12px]" onClick={() => { setReview(p); setComment('分段策略合理，混合检索调优有对比数据支撑。拒答边界测试建议再补一类跨章节组合用例。') }}>
                    批改 <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===== 已批列表 ===== */}
      {tab === 'done' && (
        <div className="space-y-2.5">
          {pendingList.filter(p => graded.has(p.stu.id)).map(p => (
            <div key={p.stu.id} className="glass flex flex-wrap items-center gap-3 p-4 opacity-90">
              <Avatar name={p.stu.name} size="h-9 w-9" text="text-[12px]" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <b className="text-[13.5px] text-white">{p.stu.name}</b>
                  <span className="num text-[11px] text-faint">{p.stu.id}</span>
                  <span className="badge-ok">L6 · 刚刚批完</span>
                </div>
              </div>
              <span className="num ml-auto text-[18px] font-bold text-emerald-300">{p.ai} 分</span>
            </div>
          ))}
          {doneList.map(d => (
            <div key={d.stu.id + d.exp} className="glass p-4">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar name={d.stu.name} size="h-9 w-9" text="text-[12px]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <b className="text-[13.5px] text-white">{d.stu.name}</b>
                    <span className="badge-ok">{d.exp} · 已批</span>
                    <span className="ml-auto text-[11px] text-faint">{d.time}</span>
                  </div>
                  <p className="mt-1 truncate text-[11.5px] text-faint">评语：{d.comment}</p>
                </div>
                <span className={`num text-[18px] font-bold ${d.score >= 90 ? 'text-emerald-300' : d.score >= 80 ? 'text-indigo-300' : 'text-amber-300'}`}>{d.score} 分</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===== 批改弹窗 ===== */}
      <Modal open={!!review} onClose={() => setReview(null)} title={`批改 · ${review?.stu?.name ?? ''} / L6 知识中枢`} icon={PenLine} width="max-w-xl">
        {review && (
          <div>
            {/* AI 预批 */}
            <div className="mb-4 rounded-xl border border-indigo-400/25 bg-indigo-500/[0.08] p-3.5">
              <div className="flex items-center gap-2">
                <Sparkles size={13} className="text-indigo-300" />
                <b className="text-[12.5px] text-indigo-100">AI 过程性预批</b>
                <span className="num ml-auto text-[18px] font-bold text-white">{review.ai}<span className="ml-0.5 text-[11px] font-normal text-mut">/ 100</span></span>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-indigo-50/90">
                检索命中与引用标注自动核对 {review.cite}；拒答边界 {review.pass} 通过；运行轨迹无异常 Token 消耗。
              </p>
            </div>

            {/* 评分细则 */}
            <div className="mb-4 space-y-2">
              <p className="text-[12px] text-mut">评分细则（AI 建议 · 可点击调整）</p>
              {RUBRIC.map(r => {
                const suggest = Math.round(review.ai * r.full / 100)
                return (
                  <div key={r.k} className="flex items-center gap-3 rounded-xl border border-line bg-white/[0.02] px-3.5 py-2.5">
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-slate-300">{r.name}</span>
                    <span className="num text-[12px] text-mut">/{r.full}</span>
                    <span className="num rounded-lg bg-indigo-400/10 px-2.5 py-1 text-[13px] font-bold text-indigo-300">{suggest}</span>
                  </div>
                )
              })}
            </div>

            {/* 评语 */}
            <label className="mb-1 block text-[12px] text-mut">评语（学生端「成绩与评语」实时可见）</label>
            <textarea className="input min-h-[72px] w-full resize-none" value={comment} onChange={e => setComment(e.target.value)} />

            <div className="mt-4 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => { toast(`已驳回 ${review.stu.name} 的提交：请补充跨章节组合用例`); setGraded(g => new Set(g)); setReview(null) }}>
                <X size={13} /> 驳回重做
              </button>
              <button className="btn-gradient" onClick={() => { graded.add(review.stu.id); setGraded(new Set(graded)); toast(`${review.stu.name} · L6 已记 ${review.ai} 分，评语已同步学生端`); setReview(null) }}>
                <Check size={13} /> 确认批改
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
