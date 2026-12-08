import { useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { mountLabCanvas } from './labController.js'
import { DEFAULT_RAG_COURSE } from './ragStudioState.js'
import './ragLab.css'

const RECORD_KEY = 'aibox_l6_records'
const containerStyle = { containerName: 'rag-lab', containerType: 'size' }
let sessionRecords = []

function saveRecord(result) {
  const record = { lab: 6, submittedAt: new Date().toISOString(), ...result }
  try {
    const stored = JSON.parse(localStorage.getItem(RECORD_KEY) || '[]')
    if (Array.isArray(stored)) sessionRecords = stored
  } catch {
    // Keep the current session history when browser storage is unavailable.
  }
  sessionRecords = [...sessionRecords.slice(-19), record]
  try {
    localStorage.setItem(RECORD_KEY, JSON.stringify(sessionRecords))
  } catch {
    // Submission remains in this browser session when persistence is unavailable.
  }
}

export default function RagLabCanvas({ mode, handoff, onCourse, focusTab = false }) {
  const root = useRef(null)
  const navigate = useNavigate()
  const navigateToCourse = useCallback(() => navigate(DEFAULT_RAG_COURSE), [navigate])
  // 稳定的回调引用：context 变化（主题、toast 等）不再触发画布卸载重挂
  const openCourse = onCourse ?? navigateToCourse

  useEffect(() => {
    return mountLabCanvas(root.current, {
      mode,
      handoff,
      focusTab,
      onCourse: openCourse,
      onSubmit: saveRecord,
    })
  }, [mode, handoff, openCourse, focusTab])

  return (
    <div className="h-[calc(100vh-6.5rem)] min-h-[620px] w-full min-w-0" style={containerStyle}>
      <div ref={root} className="rag-lab-root" data-mode={mode} />
    </div>
  )
}
