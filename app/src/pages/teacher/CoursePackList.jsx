import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Send } from 'lucide-react'
import { Modal } from '../../components/ui'
import CoursePackContents from '../../components/CoursePackContents'
import { useApp } from '../../context'
import { coursePackHours } from '../../coursePacks'
import { coursePack } from '../../knowledge'

export default function CoursePackList() {
  const { coursePacks, updateCoursePacks, toast } = useApp()
  const [selectedIds, setSelectedIds] = useState([])
  const [confirm, setConfirm] = useState(false)
  const selected = coursePacks.filter(pack => !pack.releasedAt && selectedIds.includes(pack.id))

  const release = () => {
    if (!selected.length) return
    const releasedAt = Date.now()
    const saved = updateCoursePacks(coursePacks.map(pack => selected.includes(pack) ? { ...pack, releasedAt } : pack))
    setSelectedIds([])
    setConfirm(false)
    toast(saved ? `已下发 ${selected.length} 个课程包到${coursePack.className}` : '已在本次演示中下发。刷新后将丢失下发记录。', saved ? 'ok' : 'warn')
  }

  if (!coursePacks.length) return (
    <div className="glass p-8 text-center">
      <Package className="mx-auto mb-2 text-indigo-300" size={24} />
      <h3 className="text-[15px] font-bold text-white">还没有生成的课程包</h3>
      <Link className="btn-ghost mt-4" to="/teacher/builder">前往课程编排</Link>
    </div>
  )

  return (
    <section aria-label="课程包列表" className="glass p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h3 className="text-[14px] font-bold text-white">课程包列表</h3>
        <span className="text-[11.5px] text-faint">共 {coursePacks.length} 个 · 已选 {selected.length} 个</span>
        <button className="btn-gradient ml-auto disabled:opacity-50" disabled={!selected.length} onClick={() => setConfirm(true)}><Send size={13} /> 下发所选</button>
      </div>
      <div className="space-y-2">
        {coursePacks.map(pack => (
          <article key={pack.id} className="rounded-xl border border-line bg-white/[0.02] p-3">
            <div className="flex items-start gap-3">
              <input className="mt-1 accent-indigo-500" type="checkbox" aria-label={`选择 ${pack.name}`}
                disabled={Boolean(pack.releasedAt)} checked={selectedIds.includes(pack.id) && !pack.releasedAt}
                onChange={event => setSelectedIds(current => event.target.checked ? [...current, pack.id] : current.filter(id => id !== pack.id))} />
              <div className="min-w-0 flex-1">
                <h4 className="break-words text-[13.5px] font-semibold text-white">{pack.name}</h4>
                <p className="mt-0.5 text-[11.5px] text-mut">{pack.units.length} 个知识单元 · {pack.labs.length} 个实验 · {coursePackHours(pack)} 学时</p>
              </div>
              <span className={pack.releasedAt ? 'badge-ok shrink-0' : 'badge-info shrink-0'}>{pack.releasedAt ? `已下发 · ${coursePack.className}` : '待下发'}</span>
            </div>
            <details className="ml-6 mt-2 text-[11.5px] text-mut">
              <summary className="mb-2 cursor-pointer text-indigo-300">查看内容</summary>
              <CoursePackContents pack={pack} />
            </details>
          </article>
        ))}
      </div>
      {confirm && <Modal open onClose={() => setConfirm(false)} title="确认下发课程包" icon={Send}>
        <p className="mt-3 text-[13px] text-mut">目标班级：{coursePack.className}</p>
        <ul className="mt-2 list-inside list-disc space-y-1 break-words text-[13px] text-white">
          {selected.map(pack => <li key={pack.id}>{pack.name}</li>)}
        </ul>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setConfirm(false)}>取消</button>
          <button className="btn-gradient" onClick={release}>确认下发 {selected.length} 个课程包</button>
        </div>
      </Modal>}
    </section>
  )
}
