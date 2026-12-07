import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, UserPlus, Coins, Pencil, PauseCircle, PlayCircle, Mail, Download, Trash2, X, Check } from 'lucide-react'
import { students as seed } from '../../data'
import { Modal, Toggle, Bar as PBar, Avatar } from '../../components/ui'
import { useApp } from '../../context'

let uid = 100
export default function Students() {
  const { toast } = useApp()
  const nav = useNavigate()
  const [list, setList] = useState(seed)
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('全部')
  const [sel, setSel] = useState(new Set())
  const [editing, setEditing] = useState(null)   // {} 新增 | {...} 编辑
  const [quotaFor, setQuotaFor] = useState(null) // 单独调额度

  const groups = ['全部', 'A组', 'B组', 'C组', 'D组', 'E组']
  const shown = list.filter(s => (group === '全部' || s.group === group) && (!q || s.name.includes(q) || s.id.includes(q)))
  const allChecked = shown.length > 0 && shown.every(s => sel.has(s.id))

  const toggleAll = () => setSel(allChecked ? new Set() : new Set(shown.map(s => s.id)))
  const toggleOne = id => setSel(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  const save = () => {
    if (!editing.name || !editing.id) return toast('请填写学号与姓名', 'warn')
    setList(l => l.some(s => s.id === editing.id)
      ? l.map(s => s.id === editing.id ? { ...s, ...editing } : s)
      : [{ ...editing, quota: editing.quota ?? 500, progress: 0, exp6: 'todo', online: false, token: 0, assists: 0, lastActive: '—', activity: '—', since: 0, paused: false }, ...l])
    toast(editing.name + ' 已保存')
    setEditing(null)
  }

  const batch = fn => { fn(); toast(`已对 ${sel.size} 名学生执行操作`); setSel(new Set()) }

  return (
    <div className="animate-fade-up">
      {/* 工具栏 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-2.5 p-3.5">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input className="input w-52 pl-8" placeholder="搜索姓名 / 学号…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="seg">
          {groups.map(g => <button key={g} className={`seg-item ${group === g ? 'on' : ''}`} onClick={() => setGroup(g)}>{g}</button>)}
        </div>
        <span className="text-[12px] text-faint">{shown.length} 人</span>
        <div className="ml-auto flex gap-2">
          <button className="btn-ghost" onClick={() => setEditing({})}><UserPlus size={13} /> 新增学生</button>
          <button className="btn-ghost" onClick={() => toast('已导出班级名册 CSV（演示）')}><Download size={13} /> 导出</button>
        </div>
      </div>

      {/* 批量操作条 */}
      {sel.size > 0 && (
        <div className="mb-4 flex animate-fade-up items-center gap-2.5 rounded-xl border border-indigo-400/30 bg-indigo-500/[0.1] px-4 py-2.5">
          <span className="text-[12.5px] text-indigo-100">已选 <b className="num">{sel.size}</b> 人</span>
          <button className="btn-ghost ml-2 px-3 py-1.5 text-[12px]" onClick={() => batch(() => setList(l => l.map(s => sel.has(s.id) ? { ...s, quota: s.quota + 100 } : s)))}><Coins size={12} /> 额度 +100K</button>
          <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={() => batch(() => toast('课堂提醒已推送到所选学生终端（演示）'))}><Mail size={12} /> 发送提醒</button>
          <button className="btn-ghost px-3 py-1.5 text-[12px] hover:!border-rose-400/40 hover:!text-rose-300" onClick={() => batch(() => setList(l => l.filter(s => !sel.has(s.id))))}><Trash2 size={12} /> 移出班级</button>
          <button className="ml-auto text-[12px] text-faint hover:text-slate-300" onClick={() => setSel(new Set())}>取消选择</button>
        </div>
      )}

      {/* 表格 */}
      <div className="glass overflow-x-auto p-2">
        <table className="tbl w-full">
          <thead><tr>
            <th className="w-8"><input type="checkbox" checked={allChecked} onChange={toggleAll} className="accent-indigo-500" /></th>
            <th>学号</th><th>姓名</th><th>分组</th><th>实验进度</th><th>本周 Token / 额度</th><th>求助</th><th>状态</th><th>操作</th>
          </tr></thead>
          <tbody>
            {shown.map(s => {
              const over = s.token > s.quota * 0.8
              return (
                <tr key={s.id}>
                  <td><input type="checkbox" checked={sel.has(s.id)} onChange={() => toggleOne(s.id)} className="accent-indigo-500" /></td>
                  <td className="num text-faint">{s.id}</td>
                  <td>
                    <button className="flex items-center gap-2" onClick={() => nav(`/teacher/trajectory/${s.id}`)}>
                      <Avatar name={s.name} size="h-6 w-6" text="text-[10px]" />
                      <b className="text-slate-200 hover:text-indigo-300">{s.name}</b>
                    </button>
                  </td>
                  <td><span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11.5px] text-slate-400">{s.group}</span></td>
                  <td><PBar pct={s.progress / 8 * 100} w="w-14" /> <span className="num text-[12px] text-mut">{s.progress}/8</span></td>
                  <td>
                    <span className={`num ${over ? 'font-bold text-rose-300' : 'text-slate-300'}`}>{s.token}K</span>
                    <span className="text-[11px] text-faint"> / {s.quota}K</span>
                    {over && <span className="badge-bad ml-1.5">接近上限</span>}
                  </td>
                  <td className="num">{s.assists} 次</td>
                  <td>{s.paused ? <span className="badge-locked">已停用</span> : s.online ? <span className="badge-ok">正常</span> : <span className="badge-locked">离线</span>}</td>
                  <td>
                    <div className="flex gap-1">
                      <button title="编辑" className="rounded-lg p-1.5 text-faint hover:bg-white/5 hover:text-indigo-300" onClick={() => setEditing(s)}><Pencil size={13} /></button>
                      <button title="调整额度" className="rounded-lg p-1.5 text-faint hover:bg-white/5 hover:text-amber-300" onClick={() => setQuotaFor(s)}><Coins size={13} /></button>
                      <button title={s.paused ? '启用' : '停用'} className="rounded-lg p-1.5 text-faint hover:bg-white/5 hover:text-rose-300"
                        onClick={() => { setList(l => l.map(x => x.id === s.id ? { ...x, paused: !x.paused } : x)); toast(s.paused ? `${s.name} 已启用` : `${s.name} 已停用：登录与 Agent 运行均冻结`) }}>
                        {s.paused ? <PlayCircle size={13} /> : <PauseCircle size={13} />}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* 新增 / 编辑弹窗 */}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.name ? `编辑 · ${editing.name}` : '新增学生'} icon={UserPlus}>
        {editing && (
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block text-[12px] text-mut">学号</label><input className="input" defaultValue={editing.id} onChange={e => setEditing({ ...editing, id: e.target.value })} /></div>
            <div><label className="mb-1 block text-[12px] text-mut">姓名</label><input className="input" defaultValue={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="mb-1 block text-[12px] text-mut">分组</label>
              <select className="input" defaultValue={editing.group ?? 'A组'} onChange={e => setEditing({ ...editing, group: e.target.value })}>
                {['A组', 'B组', 'C组', 'D组', 'E组'].map(g => <option key={g} className="bg-ink-3">{g}</option>)}
              </select>
            </div>
            <div><label className="mb-1 block text-[12px] text-mut">周 Token 额度（K）</label><input className="input num" type="number" step={50} defaultValue={editing.quota ?? 500} onChange={e => setEditing({ ...editing, quota: +e.target.value })} /></div>
            <div className="col-span-2 mt-1 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setEditing(null)}><X size={13} /> 取消</button>
              <button className="btn-gradient" onClick={save}><Check size={13} /> 保存</button>
            </div>
          </div>
        )}
      </Modal>

      {/* 额度弹窗 */}
      <Modal open={!!quotaFor} onClose={() => setQuotaFor(null)} title={`调整额度 · ${quotaFor?.name ?? ''}`} icon={Coins} width="max-w-sm">
        {quotaFor && (
          <div>
            <p className="mb-3 text-[12.5px] text-mut">本周已用 <b className="num text-slate-200">{quotaFor.token}K</b> / {quotaFor.quota}K</p>
            <div className="flex items-center gap-2">
              {[100, 250, 500].map(v => (
                <button key={v} className="btn-ghost flex-1 justify-center" onClick={() => { setList(l => l.map(x => x.id === quotaFor.id ? { ...x, quota: x.quota + v } : x)); toast(`${quotaFor.name} 额度 +${v}K，立即生效`); setQuotaFor(null) }}>+{v}K</button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
