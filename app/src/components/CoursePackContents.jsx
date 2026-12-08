import { Link } from 'react-router-dom'
import { labs, unitById } from '../knowledge'

export default function CoursePackContents({ pack, linked = false, preview = false }) {
  const groups = [
    { title: '知识单元', items: pack.units.map(id => ({ id, code: id.toUpperCase(), title: unitById(id).title, duration: `${unitById(id).min} 分钟`, to: `/student/unit/${id}` })) },
    { title: '课程实验', items: pack.labs.map(no => {
      const lab = labs.find(item => item.no === no)
      return { id: no, code: lab.code, title: lab.title, duration: `${lab.hours} 学时`, to: no === 6 ? `/student/exp/${no}` : null }
    }) },
  ]
  if (preview) return (
    <div className="grid items-start gap-3 sm:grid-cols-[1.25fr_1fr]">
      {groups.map(group => (
        <section key={group.title} className="min-w-0 rounded-xl border border-line bg-white/[0.02] p-3">
          <h5 className="flex items-center gap-2 text-[13px] font-bold text-white">
            {group.title}<span className="badge-info">{group.items.length} 项</span>
          </h5>
          {group.items.length ? (
            <ul className="mt-2 divide-y divide-line">
              {group.items.map(item => (
                <li key={item.id} className="flex items-start gap-2 py-2">
                  <span className="num w-8 shrink-0 rounded bg-indigo-400/10 px-1 py-0.5 text-center text-[11px] font-semibold text-indigo-300">{item.code}</span>
                  <div className="min-w-0">
                    <div className="break-words text-[12.5px] font-semibold text-white">{item.title}</div>
                    <div className="text-[11px] text-faint">{item.duration}</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-[11.5px] text-faint">草案中没有{group.title}</p>}
        </section>
      ))}
    </div>
  )

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {groups.map(group => (
        <div key={group.title}>
          <h5 className="mb-1 text-[11.5px] font-semibold text-white">{group.title}</h5>
          {group.items.length ? (
            <ul className="space-y-1 text-[11.5px] text-mut">
              {group.items.map(item => (
                <li key={item.id}>
                  {linked && item.to ? <Link className="text-indigo-300 hover:underline" to={item.to}>{item.code} · {item.title}</Link> : <>{item.code} · {item.title}</>}
                </li>
              ))}
            </ul>
          ) : <p className="text-[11.5px] text-faint">暂无内容</p>}
        </div>
      ))}
    </div>
  )
}
