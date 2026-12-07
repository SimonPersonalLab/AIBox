import { useNavigate } from 'react-router-dom'
import { Users, CheckCircle2, Coins, Gauge, ChevronRight, ShieldAlert } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts'
import { students, tokenTrend } from '../../data'
import { StatCard, Bar as PBar, chartTip, chartGrid, chartAxis, chartLegend, Avatar } from '../../components/ui'

const exp6Meta = { done: 'badge-ok', doing: 'badge-doing', todo: 'badge-locked' }
const exp6Text = { done: '已提交', doing: '进行中', todo: '未开始' }
/* 出现在预警名单中的学生（演示角标） */
const riskSet = new Set(['吴昊', '朱琳', '冯雪', '蒋鑫', '高翔', '罗静'])

export default function Overview() {
  const nav = useNavigate()
  const online = students.filter(s => s.online).length
  const done6 = students.filter(s => s.exp6 === 'done').length

  /* 提交进度由学生数据派生，保证与 KPI 口径一致 */
  const expSubmit = [
    ...[1, 2, 3, 4, 5].map(e => ({
      exp: `L${e}`, 完成: students.filter(s => s.progress >= e).length,
      未交: 20 - students.filter(s => s.progress >= e).length,
    })),
    {
      exp: 'L6', 完成: done6, 进行中: students.filter(s => s.exp6 === 'doing').length,
      未交: students.filter(s => s.exp6 === 'todo').length,
    },
  ]
  const totalTok = (students.reduce((s, x) => s + x.token, 0) / 1000).toFixed(1)

  return (
    <div className="animate-fade-up">
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard icon={Users} label="班级人数" value={20} unit="人 · 工商2401" foot={`${online} 人在线 · 实时`} accent="text-emerald-300" />
        <StatCard icon={CheckCircle2} label="L6 完成率" value={`${Math.round(done6 / 20 * 100)}%`} foot={`${done6} 已交 / ${students.filter(s => s.exp6 === 'doing').length} 进行中 / ${students.filter(s => s.exp6 === 'todo').length} 未开始`} accent="text-amber-300" delay={60} />
        <StatCard icon={Coins} label="本周 Token 消耗" value={totalTok} unit="M" foot="约 ¥21.4 · 云端 DeepSeek" delay={120} />
        <StatCard icon={Gauge} label="推理并发" value="5 / 8" foot="5 路运行中 · 0 人排队" accent="text-cyan-300" delay={180} />
      </div>

      {/* 预警入口 */}
      <button onClick={() => nav('/teacher/supervision')}
        className="glass glass-hover mt-5 flex w-full items-center gap-3 p-4 text-left">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-400/10 ring-1 ring-inset ring-rose-400/25">
          <ShieldAlert size={17} className="text-rose-300" />
        </span>
        <div className="min-w-0 flex-1">
          <b className="text-[13.5px] text-white">预警中心：5 条待处理</b>
          <p className="truncate text-[12px] text-mut">Token 异常 1 · 疑似代写 2 · 相似度 1 · 卡壳 1 —— 点击进入处理</p>
        </div>
        <ChevronRight size={16} className="text-faint" />
      </button>

      {/* 图表 */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="glass p-5">
          <h3 className="mb-4 text-[14.5px] font-bold text-white">Token 消耗趋势 <span className="ml-1 text-[11.5px] font-normal text-faint">单位：M / 日</span></h3>
          <div className="h-[210px]">
            <ResponsiveContainer>
              <AreaChart data={tokenTrend} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="tokGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...chartGrid} />
                <XAxis dataKey="d" {...chartAxis} />
                <YAxis {...chartAxis} />
                <Tooltip {...chartTip} />
                <Area type="monotone" dataKey="tok" stroke="#818cf8" strokeWidth={2} fill="url(#tokGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass p-5">
          <h3 className="mb-4 text-[14.5px] font-bold text-white">各实验提交进度 <span className="ml-1 text-[11.5px] font-normal text-faint">单位：人</span></h3>
          <div className="h-[210px]">
            <ResponsiveContainer>
              <BarChart data={expSubmit} margin={{ top: 5, right: 5, left: -18, bottom: 0 }} barSize={22}>
                <CartesianGrid {...chartGrid} />
                <XAxis dataKey="exp" {...chartAxis} />
                <YAxis {...chartAxis} />
                <Tooltip {...chartTip} />
                <Legend {...chartLegend} />
                <Bar dataKey="完成" stackId="a" fill="#6366f1" />
                <Bar dataKey="进行中" stackId="a" fill="#f59e0b" />
                <Bar dataKey="未交" stackId="a" fill="#94a3b8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 学生表 */}
      <div className="glass mt-5 p-2 pb-0">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <h3 className="text-[14.5px] font-bold text-white">学生列表</h3>
          <span className="text-[11.5px] text-faint">点击行查看学习轨迹</span>
        </div>
        <div className="overflow-x-auto">
          <table className="tbl w-full">
            <thead><tr><th>学号</th><th>姓名</th><th>分组</th><th>实验进度</th><th>L6 状态</th><th>在线</th><th>本周 Token</th><th>求助</th><th>最近活跃</th><th></th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id} className="cursor-pointer" onClick={() => nav(`/teacher/trajectory/${s.id}`)}>
                  <td className="num text-faint">{s.id}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Avatar name={s.name} size="h-6 w-6" text="text-[10px]" />
                      <b className="text-slate-200">{s.name}</b>
                      {riskSet.has(s.name) && <span title="预警名单" className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(244,63,94,0.8)]" />}
                    </div>
                  </td>
                  <td className="text-mut">{s.group}</td>
                  <td><PBar pct={Math.round(s.progress / 8 * 100)} w="w-16" /> <span className="num text-[12px] text-mut">{s.progress}/8</span></td>
                  <td><span className={exp6Meta[s.exp6]}>{exp6Text[s.exp6]}</span></td>
                  <td>{s.online
                    ? <span className="flex items-center gap-1.5 text-[12px] text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" />在线</span>
                    : <span className="text-[12px] text-faint">离线</span>}</td>
                  <td className="num">{s.token}K</td>
                  <td className="num">{s.assists} 次</td>
                  <td className="text-faint">{s.lastActive}</td>
                  <td className="text-indigo-300">轨迹 ›</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
