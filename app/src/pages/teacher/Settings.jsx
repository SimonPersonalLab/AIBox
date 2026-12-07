import { useState } from 'react'
import { Settings2, Bot, CalendarDays, Users, TriangleAlert, Save, Info } from 'lucide-react'
import { Toggle, SectionTitle } from '../../components/ui'
import { useApp } from '../../context'

export default function Settings() {
  const { assistMode, setAssistMode, toast } = useApp()
  const [allowPromptHelp, setAllowPromptHelp] = useState(true)
  const [quota, setQuota] = useState(500000)
  const [unlock7, setUnlock7] = useState('2026-12-14')
  const [locked, setLocked] = useState(false)

  return (
    <div className="animate-fade-up max-w-[840px]">
      <div className="glass p-6">
        <SectionTitle icon={Bot}>AI 助教管控</SectionTitle>

        <div className="border-b border-dashed border-line py-4">
          <div className="flex items-start justify-between gap-8">
            <div>
              <b className="text-[13.5px] text-slate-100">回答策略</b>
              <p className="mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-mut">
                「引导模式」下 AI 助教只提问、给思路与配置建议，不直接给实验答案；「完整答案」用于课后自学或教师课堂演示，切换后学生端立即生效。
              </p>
            </div>
            <div className="seg shrink-0">
              <button className={`seg-item ${assistMode === 'guide' ? 'on' : ''}`} onClick={() => { setAssistMode('guide'); toast('已切换：AI 助教恢复引导模式') }}>引导模式</button>
              <button className={`seg-item ${assistMode === 'full' ? 'on' : ''}`} onClick={() => { setAssistMode('full'); toast('已切换：学生端 AI 助教将直接给答案，可切到学生视角验证') }}>完整答案</button>
            </div>
          </div>
          {assistMode === 'full' && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.08] p-3 text-[12px] leading-relaxed text-amber-200">
              <TriangleAlert size={14} className="mt-0.5 shrink-0" />
              当前为「完整答案」模式 —— 学生端 AI 助教将直接给出实验答案与完整配置，建议仅在演示或课后开放。
            </div>
          )}
        </div>

        <div className="border-b border-dashed border-line py-4">
          <div className="flex items-start justify-between gap-8">
            <div>
              <b className="text-[13.5px] text-slate-100">允许 AI 助教帮学生写提示词</b>
              <p className="mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-mut">关闭后，助教只能指出学生提示词的问题，不能给出改好的完整版本。对话审计将统计此类交互并计入代写风险画像。</p>
            </div>
            <Toggle on={allowPromptHelp} onChange={setAllowPromptHelp} color="#6366f1" />
          </div>
        </div>

        <div className="py-4">
          <div className="flex items-start justify-between gap-8">
            <div>
              <b className="text-[13.5px] text-slate-100">每生每周 Token 额度</b>
              <p className="mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-mut">超出后 Agent 可运行但 AI 助教暂停，防止课堂刷量。当前班均消耗 141K / 周。</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <input className="input num w-32 text-right" type="number" step={50000} value={quota} onChange={e => setQuota(+e.target.value)} />
              <span className="text-[12px] text-faint">tok/周</span>
            </div>
          </div>
        </div>
      </div>

      <div className="glass mt-4 p-6">
        <SectionTitle icon={CalendarDays}>实验开放安排</SectionTitle>
        <div className="border-b border-dashed border-line py-4">
          <div className="flex items-start justify-between gap-8">
            <div>
              <b className="text-[13.5px] text-slate-100">L7 自主智能体 · 经营分析 Agent</b>
              <p className="mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-mut">到点自动解锁；截止后仍可练习，不计分。</p>
            </div>
            <input className="input num w-40" type="date" value={unlock7} onChange={e => setUnlock7(e.target.value)} />
          </div>
        </div>
        <div className="py-4">
          <div className="flex items-start justify-between gap-8">
            <div>
              <b className="text-[13.5px] text-slate-100">L8 沙盘对抗赛 · 分组</b>
              <p className="mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-mut">4 人一组接入模拟市场，锁定分组后学生不可自行更换。</p>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <span className="rounded-full bg-white/[0.05] px-3 py-1 text-[12px] text-mut">已分 5 组</span>
              <Toggle on={locked} onChange={v => { setLocked(v); toast(v ? '分组已锁定（演示）' : '分组已解锁，学生可调整') }} color="#f59e0b" />
              <span className={`text-[12px] ${locked ? 'text-amber-300' : 'text-faint'}`}>{locked ? '已锁定' : '未锁定'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button className="btn-gradient" onClick={() => toast('设置已保存并立即生效（演示）')}><Save size={13} /> 保存设置</button>
        <span className="flex items-center gap-1.5 text-[11.5px] text-faint"><Info size={12} /> 所有设置经盒子本地存储，断网同样生效</span>
      </div>
    </div>
  )
}
