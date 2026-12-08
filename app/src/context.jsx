import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { readCoursePacks, saveCoursePacks } from './coursePacks'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

let toastId = 0

export function AppProvider({ children }) {
  const [role, setRole] = useState('student')            // student | teacher
  const [assistMode, setAssistMode] = useState('guide')  // guide | full
  const [theme, setTheme] = useState(() => {             // light | dark（localStorage 持久化，默认浅色）
    try { return localStorage.getItem('aibox-theme') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })
  const [coursePacks, setCoursePacks] = useState(readCoursePacks)
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    try { localStorage.setItem('aibox-theme', theme) } catch { /* 隐私模式忽略 */ }
  }, [theme])

  const toggleTheme = useCallback(() => setTheme(t => (t === 'light' ? 'dark' : 'light')), [])

  const toast = useCallback((msg, type = 'ok') => {
    const id = ++toastId
    setToasts(t => [...t.slice(-2), { id, msg, type }])
    timers.current[id] = setTimeout(() => {
      setToasts(t => t.filter(x => x.id !== id))
    }, 2800)
  }, [])

  const switchRole = useCallback(r => {
    setRole(r)
  }, [])

  const updateCoursePacks = packs => {
    setCoursePacks(packs)
    return saveCoursePacks(packs)
  }

  const value = { role, switchRole, assistMode, setAssistMode, theme, toggleTheme, toast, coursePacks, updateCoursePacks }

  return (
    <Ctx.Provider value={value}>
      {children}
      {/* Toast 容器 */}
      <div className="fixed left-1/2 top-5 z-[100] -translate-x-1/2 space-y-2">
        {toasts.map(t => (
          <div key={t.id} className="flex animate-fade-up items-center gap-2 rounded-xl border border-line bg-ink-3/95 px-4 py-2.5 text-[13px] text-slate-200 shadow-card backdrop-blur">
            <CheckCircle2 size={15} className={t.type === 'ok' ? 'text-emerald-400' : 'text-indigo-400'} />
            {t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
