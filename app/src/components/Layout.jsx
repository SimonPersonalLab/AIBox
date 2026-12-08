import { useState, useEffect, useLayoutEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Box, GraduationCap, Presentation, Award, Bot, FlaskConical,
  Users, Activity, Settings, ChevronLeft, Sparkles, Coins,
  Network, Library, Blocks, Sun, Moon, ListTodo, FolderOpen, PenLine, TrendingDown, NotebookPen,
} from 'lucide-react'
import { useApp } from '../context'
import { Avatar } from './ui'
import { isRagCoursePath, RAG_EDITOR_PATH } from '../features/rag-studio/ragStudioState'

const studentNav = [
  { to: '/student', end: true, icon: ListTodo, label: '学习任务', group: '学习内容' },
  { to: '/student/map', icon: Network, label: '知识地图' },
  { to: '/student/resources', icon: FolderOpen, label: '课程资源' },
  { to: '/student/labs', icon: FlaskConical, label: '课程实验', group: '动手实践' },
  { to: '/student/jupyter', icon: NotebookPen, label: 'Jupyter 沙箱' },
  { to: RAG_EDITOR_PATH, icon: Bot, label: '我的智能体' },
  { to: '/student/grades', icon: Award, label: '成绩与评语', group: '反馈评价' },
]

const teacherNav = [
  { to: '/teacher', end: true, icon: Activity, label: '课堂总览', group: '教学内容', live: true },
  { to: '/teacher/resources', icon: Library, label: '教学资源' },
  { to: '/teacher/builder', icon: Blocks, label: '课程编排' },
  { to: '/teacher/grading', icon: PenLine, label: '实验批改', group: '作业批改', badge: 16 },
  { to: '/teacher/mistakes', icon: TrendingDown, label: '常错分析' },
  { to: '/teacher/gradebook', icon: Award, label: '成绩管理', group: '学情评价' },
  { to: '/teacher/profile', icon: Users, label: '学生画像' },
]

export function isRagStudioRoute(pathname) {
  return isRagCoursePath(pathname) || pathname.replace(/\/+$/, '').toLowerCase() === RAG_EDITOR_PATH
}

export default function Layout() {
  const { role, switchRole, theme, toggleTheme } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const fullBleed = isRagStudioRoute(loc.pathname)
  const courseSection = loc.pathname.toLowerCase().startsWith('/student/unit/') ? '/student/map' : '/student/labs'
  const activeCourseSection = isRagCoursePath(loc.pathname) ? courseSection : null
  const headerTextSize = fullBleed ? 'text-[14px]' : 'text-[12.5px]'
  const [collapsed, setCollapsed] = useState(fullBleed)

  useLayoutEffect(() => {
    setCollapsed(fullBleed)
  }, [fullBleed])

  /* 路由驱动角色：直接访问 /teacher/** 或 /student/** 时同步视角状态 */
  useEffect(() => {
    const r = loc.pathname.startsWith('/teacher') ? 'teacher' : 'student'
    if (r !== role) switchRole(r)
  }, [loc.pathname]) // eslint-disable-line

  const isStudent = role === 'student'
  const items = isStudent ? studentNav : teacherNav

  return (
    <div className="flex min-h-screen flex-col">
      {/* ===== 顶栏 ===== */}
      <header className={'sticky top-0 z-40 flex h-14 items-center border-b border-line bg-ink/80 px-4 backdrop-blur-xl' + (fullBleed ? ' shrink-0' : '')}>
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-glow">
            <Box size={16} className="text-white" />
          </span>
          <span className="text-[15px] font-bold tracking-wide text-white">AIBox</span>
          <span className={`hidden border-l border-line pl-2.5 text-mut md:inline ${headerTextSize}`}>
            人工智能通识与经管智能应用 · 经管学院 2024 级
          </span>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span className={`hidden items-center gap-1.5 rounded-full border border-line bg-white/[0.03] px-3 py-1 text-mut sm:flex ${fullBleed ? 'text-[14px]' : 'text-[12px]'}`}>
            <Coins size={12} className="text-amber-300" /> 本周余额 <b className="num text-slate-200">1,240K</b>
          </span>
          {/* 主题切换 */}
          <button onClick={toggleTheme} title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-white/[0.03] text-mut transition-colors hover:border-white/[0.2] hover:text-indigo-300">
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>
          {/* 角色切换（演示） */}
          <div className="seg">
            <button className={`seg-item flex items-center gap-1.5 ${fullBleed ? 'text-[14px] transition-colors' : ''} ${isStudent ? 'on' : ''}`}
              onClick={() => { switchRole('student'); nav('/student') }}>
              <GraduationCap size={13} /> 学生
            </button>
            <button className={`seg-item flex items-center gap-1.5 ${fullBleed ? 'text-[14px] transition-colors' : ''} ${!isStudent ? 'on' : ''}`}
              onClick={() => { switchRole('teacher'); nav('/teacher') }}>
              <Presentation size={13} /> 教师
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Avatar name={isStudent ? '李' : '陈'} size="h-7 w-7" text={fullBleed ? 'text-[14px]' : undefined} />
            <span className={`hidden text-slate-300 lg:inline ${headerTextSize}`}>{isStudent ? '李明' : '陈老师'}</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* ===== 侧边栏 ===== */}
        <aside className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 flex-col border-r border-line bg-ink-2/60 py-3 transition-all duration-300 md:flex ${collapsed ? 'w-[68px]' : 'w-[218px]'}`}>
          {items.map((it, i) => {
            const sectionIsActive = it.to === activeCourseSection
            const ItemLink = sectionIsActive ? Link : NavLink
            const itemClass = isActive => `group mx-2 mb-0.5 flex items-center gap-2.5 rounded-xl px-3 py-2 transition-all ${fullBleed ? 'text-[14px]' : 'text-[13px]'}
              ${isActive ? 'bg-gradient-to-r from-indigo-500/[0.18] to-cyan-500/[0.08] font-semibold text-white ring-1 ring-inset ring-indigo-400/25'
                : 'text-mut hover:bg-white/[0.04] hover:text-slate-200'}`
            return <div key={it.to}>
              {it.group && !collapsed && i !== 0 && (
                <div className={`mt-4 mb-1 px-4 font-medium tracking-widest text-faint ${fullBleed ? 'text-[14px]' : 'text-[11px]'}`}>{it.group}</div>
              )}
              {it.group && !collapsed && i === 0 && (
                <div className={`mb-1 px-4 font-medium tracking-widest text-faint ${fullBleed ? 'text-[14px]' : 'text-[11px]'}`}>{it.group}</div>
              )}
              <ItemLink to={it.to} end={it.end}
                aria-label={collapsed ? it.label : undefined} title={collapsed ? it.label : undefined}
                aria-current={sectionIsActive ? 'location' : undefined}
                className={sectionIsActive ? itemClass(true) : ({ isActive }) => itemClass(isActive)}>
                <it.icon size={16} className={it.badge || it.live ? 'text-indigo-300' : ''} />
                {!collapsed && <span className="truncate">{it.label}</span>}
                {!collapsed && it.live && <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" />LIVE</span>}
                {!collapsed && it.badge && <span className="ml-auto rounded-full bg-rose-400/15 px-1.5 text-[10px] font-bold text-rose-300">{it.badge}</span>}
              </ItemLink>
            </div>
          })}

          <div className="mt-auto px-2">
            {!collapsed && !fullBleed && (
              <div className="mb-2 rounded-xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/[0.12] to-transparent p-3">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-indigo-200"><Sparkles size={12} /> 原型演示模式</div>
                <p className="mt-1 text-[11px] leading-relaxed text-mut">所有数据为虚构演示数据，顶部可随时切换双视角。</p>
              </div>
            )}
            {!isStudent && (
              <NavLink to="/teacher/settings" title="课程设置"
                className={({ isActive }) => `mb-0.5 flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-all
                  ${isActive ? 'bg-white/[0.06] font-semibold text-white' : 'text-mut hover:bg-white/[0.04] hover:text-slate-200'}`}>
                <Settings size={16} />
                {!collapsed && <span className="truncate">课程设置</span>}
              </NavLink>
            )}
            <button onClick={() => setCollapsed(c => !c)} aria-expanded={!collapsed}
              aria-label={collapsed ? '展开侧栏' : '收起侧栏'} title={collapsed ? '展开侧栏' : '收起侧栏'}
              className={`flex w-full items-center justify-center gap-1 rounded-xl py-2 text-faint transition-colors hover:bg-white/[0.04] hover:text-slate-300 ${fullBleed ? 'text-[14px]' : 'text-[11.5px]'}`}>
              <ChevronLeft size={13} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
              {!collapsed && '收起侧栏'}
            </button>
          </div>
        </aside>

        {/* ===== 主内容 ===== */}
        <main className={fullBleed ? 'min-w-0 flex-1 h-[calc(100vh-3.5rem)] w-full overflow-hidden' : 'min-w-0 flex-1'}>
          {fullBleed ? <Outlet /> : (
            <div className="mx-auto max-w-[1200px] px-5 py-6">
              <Outlet />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
