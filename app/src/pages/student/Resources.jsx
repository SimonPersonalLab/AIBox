import { useMemo, useState } from 'react'
import {
  FolderOpen, Search, PlayCircle, FileText, Database, Code2,
  Download, Eye, HardDrive, Link2,
} from 'lucide-react'
import { resources, resourceTypeMeta } from '../../data'
import { useApp } from '../../context'

const typeIcon = { video: PlayCircle, doc: FileText, data: Database, code: Code2 }
const SIZES = { video: 'h-11 w-11 rounded-xl', doc: 'h-11 w-11 rounded-xl', data: 'h-11 w-11 rounded-xl', code: 'h-11 w-11 rounded-xl' }

export default function Resources() {
  const { toast } = useApp()
  const [type, setType] = useState('all')
  const [from, setFrom] = useState('all')
  const [q, setQ] = useState('')

  const shown = useMemo(() => resources.filter(r =>
    (type === 'all' || r.type === type) &&
    (from === 'all' || r.from === from) &&
    (!q || r.title.includes(q) || r.rel.includes(q) || r.desc.includes(q))
  ), [type, from, q])

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 ring-1 ring-inset ring-cyan-400/25">
          <FolderOpen size={17} className="text-cyan-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">课程资源</h2>
          <p className="text-[11.5px] text-faint">视频 · 文档 · 数据 · 代码 —— 与知识单元和实验自动关联，盒子本地存储</p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 rounded-full border border-line bg-white/[0.03] px-3 py-1 text-[12px] text-mut">
          <HardDrive size={12} className="text-emerald-300" /> 已同步到本地盒子
        </span>
      </div>

      {/* 筛选栏 */}
      <div className="glass mb-4 flex flex-wrap items-center gap-2.5 p-3.5">
        <div className="seg">
          <button className={`seg-item ${type === 'all' ? 'on' : ''}`} onClick={() => setType('all')}>全部</button>
          {Object.entries(resourceTypeMeta).map(([k, m]) => (
            <button key={k} className={`seg-item ${type === k ? 'on' : ''}`} onClick={() => setType(k)}>
              <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: m.color }} />{m.label}
            </button>
          ))}
        </div>
        <div className="seg">
          {['all', '官方', '陈老师上传'].map(f => (
            <button key={f} className={`seg-item ${from === f ? 'on' : ''}`} onClick={() => setFrom(f)}>{f === 'all' ? '全部来源' : f}</button>
          ))}
        </div>
        <div className="relative ml-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input className="input w-52 pl-8" placeholder="搜索标题 / 关联单元…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <span className="text-[12px] text-faint">{shown.length} 项</span>
      </div>

      {/* 资源网格 */}
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((r, i) => {
          const m = resourceTypeMeta[r.type]
          const Icon = typeIcon[r.type]
          return (
            <div key={r.id} className="glass glass-hover group animate-fade-up p-4" style={{ animationDelay: `${i * 30}ms` }}>
              <div className="flex items-start gap-3">
                <span className={`${SIZES[r.type]} flex shrink-0 items-center justify-center`}
                  style={{ background: `${m.color}1a`, color: m.color, boxShadow: `inset 0 0 0 1px ${m.color}44` }}>
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-white">{r.title}</h4>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-faint">
                    <span className={m.cls}>{m.label}</span>
                    <span className="num">{r.meta}</span>
                    <span className={`rounded px-1.5 py-0.5 ${r.from === '官方' ? 'bg-white/[0.05] text-slate-400' : 'bg-indigo-400/10 text-indigo-300'}`}>{r.from}</span>
                  </div>
                </div>
              </div>
              <p className="mt-2.5 line-clamp-2 text-[12px] leading-relaxed text-mut">{r.desc}</p>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3">
                <span className="flex min-w-0 items-center gap-1 text-[10.5px] text-faint">
                  <Link2 size={10} className="shrink-0" />
                  <span className="truncate">{r.rel}</span>
                </span>
                <span className="flex shrink-0 gap-1">
                  <button className="rounded-lg p-1.5 text-faint transition-colors hover:bg-white/5 hover:text-cyan-300" title="预览"
                    onClick={() => toast(`正在打开「${r.title}」（演示）`)}><Eye size={13} /></button>
                  <button className="rounded-lg p-1.5 text-faint transition-colors hover:bg-white/5 hover:text-indigo-300" title="下载到本地"
                    onClick={() => toast(`「${r.title}」已加入下载队列 · 盒子本地网络秒传`)}><Download size={13} /></button>
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {shown.length === 0 && (
        <div className="glass flex flex-col items-center gap-2 p-12 text-center">
          <FolderOpen size={26} className="text-faint" />
          <p className="text-[13px] text-mut">没有匹配的资源，换个筛选条件试试</p>
        </div>
      )}
    </div>
  )
}
