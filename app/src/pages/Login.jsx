import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, GraduationCap, Presentation, ArrowRight, Monitor, Cloud, ShieldCheck, Wifi, Sun, Moon } from 'lucide-react'
import { useApp } from '../context'

export default function Login() {
  const [role, setRole] = useState('student')
  const [id, setId] = useState('2023401028')
  const { switchRole, theme, toggleTheme } = useApp()
  const nav = useNavigate()

  const enter = () => {
    switchRole(role)
    nav(role === 'student' ? '/student' : '/teacher')
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      {/* 背景光效 */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-240px] h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute bottom-[-200px] right-[-100px] h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[100px]" />
      </div>

      {/* 主题切换 */}
      <button onClick={toggleTheme} title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
        className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white/[0.03] text-mut transition-colors hover:border-white/[0.2] hover:text-indigo-300">
        {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
      </button>

      <div className="relative w-[420px] max-w-full animate-fade-up">
        <div className="glass p-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-glow">
            <Box size={26} className="text-white" />
          </div>
          <h1 className="text-center text-xl font-bold tracking-wide text-white">AI 教学盒子</h1>
          <p className="mb-6 mt-1.5 text-center text-[12.5px] text-mut">人工智能通识与经管智能应用 · 16 学时 / 8 实验 · 进阶实战链路</p>

          <label className="mb-1.5 block text-[12px] text-mut">学号 / 工号</label>
          <input className="input" value={id} onChange={e => setId(e.target.value)} placeholder="请输入学号" />

          <label className="mb-1.5 mt-4 block text-[12px] text-mut">选择角色（演示）</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={() => setRole('student')}
              className={`rounded-xl border p-3.5 text-center transition-all ${role === 'student'
                ? 'border-indigo-400/60 bg-indigo-500/[0.12] ring-1 ring-indigo-400/30' : 'border-line bg-white/[0.02] hover:border-white/[0.2]'}`}>
              <GraduationCap size={22} className={`mx-auto ${role === 'student' ? 'text-indigo-300' : 'text-faint'}`} />
              <div className="mt-1.5 text-[13px] font-semibold text-slate-200">学生</div>
              <div className="text-[11px] text-faint">做实验 · 建 Agent</div>
            </button>
            <button onClick={() => setRole('teacher')}
              className={`rounded-xl border p-3.5 text-center transition-all ${role === 'teacher'
                ? 'border-indigo-400/60 bg-indigo-500/[0.12] ring-1 ring-indigo-400/30' : 'border-line bg-white/[0.02] hover:border-white/[0.2]'}`}>
              <Presentation size={22} className={`mx-auto ${role === 'teacher' ? 'text-indigo-300' : 'text-faint'}`} />
              <div className="mt-1.5 text-[13px] font-semibold text-slate-200">教师</div>
              <div className="text-[11px] text-faint">监控 · 管理 · 批改</div>
            </button>
          </div>

          <button onClick={enter} className="btn-gradient mt-6 w-full justify-center py-2.5 text-[14px]">
            进入课程 <ArrowRight size={15} />
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-faint">
            <ShieldCheck size={12} /> 浏览器访问局域网地址 · 无需外网账号 · 数据保存在盒子内
          </p>
        </div>

        {/* 架构示意 */}
        <div className="glass mt-4 p-4">
          <p className="mb-3 text-center text-[11.5px] font-medium text-faint">一台盒子支撑一间教室</p>
          <div className="flex items-center justify-center gap-2">
            <div className="rounded-xl border border-line bg-white/[0.02] px-3 py-2 text-center">
              <Monitor size={15} className="mx-auto mb-1 text-slate-300" />
              <div className="text-[12px] font-semibold text-slate-200">学生浏览器</div>
              <div className="text-[10px] leading-4 text-faint">机房电脑 · 连教室 Wi-Fi</div>
            </div>
            <div className="text-center text-[10px] leading-4 text-faint">局域网<br /><span className="text-slate-300">▸</span></div>
            <div className="rounded-xl border border-indigo-400/40 bg-indigo-500/[0.1] px-3.5 py-2 text-center shadow-glow">
              <span className="mx-auto mb-1 flex h-[15px] w-[15px] items-center justify-center"><Box size={15} className="text-indigo-300" /></span>
              <div className="text-[12px] font-semibold text-indigo-200">AI 教学盒子</div>
              <div className="text-[10px] leading-4 text-faint">平台 · 编辑器 · 助教 · 沙箱</div>
            </div>
            <div className="text-center text-[10px] leading-4 text-faint">HTTPS<br /><span className="text-slate-300">▸</span></div>
            <div className="rounded-xl border border-sky-400/30 bg-sky-500/[0.08] px-3 py-2 text-center">
              <Cloud size={15} className="mx-auto mb-1 text-sky-300" />
              <div className="text-[12px] font-semibold text-slate-200">云端大模型</div>
              <div className="text-[10px] leading-4 text-faint">DeepSeek API · 盒子只转发</div>
            </div>
          </div>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-faint/70">
          <Wifi size={11} /> 演示环境运行于本地 · 离线可用
        </p>
      </div>
    </div>
  )
}
