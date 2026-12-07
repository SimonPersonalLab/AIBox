import { Award, TrendingUp, Medal, Target, MessageSquareQuote } from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'
import { myComments, myGrades, radarData } from '../../data'
import { StatCard, chartAxis } from '../../components/ui'

export default function Grades() {
  const avg = Math.round(myGrades.reduce((s, g) => s + g.score, 0) / myGrades.length)
  return (
    <div className="animate-fade-up">
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard icon={Award} label="平均分" value={avg} unit="分" foot="班级均值 78 · 高于 92% 的同学" accent="text-emerald-300" />
        <StatCard icon={TrendingUp} label="成绩趋势" value="+4.2" unit="分/实验" foot="连续 3 个实验提分" delay={60} />
        <StatCard icon={Medal} label="班级排名" value="2" unit="/ 20" foot="距第 1 名张伟差 3 分" accent="text-amber-300" delay={120} />
        <StatCard icon={Target} label="已获徽章" value="4" unit="枚" foot="提示工程大师 / 数据清洗师 …" delay={180} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_360px]">
        <div>
        <div className="glass p-5">
          <h3 className="mb-4 text-[15px] font-bold text-white">实验成绩单</h3>
          <div className="space-y-2.5">
            {myGrades.map(g => (
              <div key={g.code} className="flex items-center gap-4 rounded-xl border border-line bg-white/[0.02] p-3.5 transition-colors hover:border-white/[0.15]">
                <span className="num w-9 shrink-0 rounded-lg bg-indigo-500/10 py-1 text-center text-[12px] font-bold text-indigo-300 ring-1 ring-inset ring-indigo-400/25">{g.code}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-slate-200">{g.title}</div>
                  <div className="text-[11px] text-faint">{g.week} · 已批改</div>
                </div>
                <div className="w-40 hidden sm:block">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full" style={{ width: `${g.score}%`, background: g.score >= 90 ? 'linear-gradient(90deg,#34d399,#22d3ee)' : g.score >= 80 ? 'linear-gradient(90deg,#6366f1,#22d3ee)' : 'linear-gradient(90deg,#f59e0b,#fbbf24)' }} />
                  </div>
                </div>
                <span className={`num w-12 text-right text-[16px] font-bold ${g.score >= 90 ? 'text-emerald-300' : g.score >= 80 ? 'text-indigo-300' : 'text-amber-300'}`}>{g.score}</span>
              </div>
            ))}
            <div className="flex items-center gap-4 rounded-xl border border-dashed border-amber-400/30 bg-amber-400/[0.04] p-3.5">
              <span className="num w-9 shrink-0 rounded-lg bg-amber-400/10 py-1 text-center text-[12px] font-bold text-amber-300 ring-1 ring-inset ring-amber-400/25">L6</span>
              <div className="flex-1 text-[13px] text-mut">知识中枢 · 企业制度问答 Agent —— <span className="text-amber-300">进行中</span></div>
              <span className="text-[11px] text-faint">等待提交</span>
            </div>
          </div>
        </div>

        {/* 教师评语 */}
        <div className="glass mt-4 p-5">
          <div className="mb-3.5 flex items-center gap-2">
            <MessageSquareQuote size={15} className="text-cyan-300" />
            <h3 className="text-[15px] font-bold text-white">教师评语</h3>
            <span className="ml-auto text-[11px] text-faint">每次实验批改后自动同步</span>
          </div>
          <div className="space-y-2.5">
            {myComments.map((c, i) => (
              <div key={c.code} className="flex gap-3 rounded-xl border border-line bg-white/[0.02] p-3.5 transition-colors hover:border-cyan-400/30">
                <span className="num h-fit shrink-0 rounded-lg bg-cyan-400/10 px-2 py-1 text-[11.5px] font-bold text-cyan-300 ring-1 ring-inset ring-cyan-400/25">{c.code}</span>
                <div className="min-w-0">
                  <p className="text-[12.5px] leading-relaxed text-slate-300">{c.text}</p>
                  <p className="mt-1.5 text-[10.5px] text-faint">{c.time} · 陈老师</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>

        <div className="glass p-5">
          <h3 className="mb-1 text-[15px] font-bold text-white">能力画像</h3>
          <p className="mb-2 text-[11.5px] text-faint">由 8 个实验的过程数据 + 教师评分生成</p>
          <div className="h-[300px]">
            <ResponsiveContainer>
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="dim" tick={{ fill: '#8b90a5', fontSize: 11 }} />
                <Radar dataKey="v" stroke="#818cf8" fill="#6366f1" fillOpacity={0.35} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/[0.08] p-3 text-[12px] leading-relaxed text-indigo-100/90">
            <b>AI 学情诊断：</b>模型应用（76）相对薄弱，建议在 L7 预习 Function Call 调用规范；风险意识（90）全班第一，继续保持。
          </div>
        </div>
      </div>
    </div>
  )
}
