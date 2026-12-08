export const DEFAULT_RAG_COURSE = '/student/exp/6'
export const RAG_EDITOR_PATH = '/student/editor'

const STAGES = new Map([
  [DEFAULT_RAG_COURSE, 0],
  ['/student/unit/u14', 0],
  ['/student/unit/u15', 1],
  ['/student/unit/u16', 3],
])

export const RAG_COURSE_PATHS = Object.freeze([...STAGES.keys()])

const HANDOFF_KEY = 'aibox_rag_handoff'
const WORKSPACE_KEY = 'aibox_agent_workspace_v1'
export const CAMPUS_PROJECT_ID = 'campus-rag'
export const BLANK_PROJECT_ID = 'blank-agent'

const validChunkSizes = new Set([30, 120, 300])
const validRetrievals = new Set(['semantic', 'keyword', 'archive'])
let currentHandoff = null
const unsavedProjects = new Map()

const coursePath = pathname => typeof pathname === 'string'
  ? pathname.replace(/\/+$/, '').toLowerCase()
  : ''

export const isRagCoursePath = pathname => STAGES.has(coursePath(pathname))
export const getRagCourseStage = pathname => STAGES.get(coursePath(pathname)) ?? 0

function validateHandoff(payload) {
  if (!isRagCoursePath(payload?.fromPath)) return null
  const fromPath = coursePath(payload.fromPath)
  const chunkSize = validChunkSizes.has(payload.chunkSize) ? payload.chunkSize : 120
  const overlap = Number.isInteger(payload.overlap) && payload.overlap >= 0 && payload.overlap < chunkSize
    ? payload.overlap : chunkSize === 120 ? 20 : 0
  const stage = Number.isInteger(payload.stage) && payload.stage >= 0 && payload.stage <= 3
    ? payload.stage : getRagCourseStage(fromPath)

  return {
    fromPath,
    stage,
    chunkSize,
    overlap,
    retrieval: validRetrievals.has(payload.retrieval) ? payload.retrieval : 'semantic',
    question: typeof payload.question === 'string' ? payload.question : '',
    documents: Array.isArray(payload.documents)
      ? payload.documents.filter(doc => typeof doc?.id === 'string' && typeof doc.title === 'string' && typeof doc.text === 'string')
      : [],
    course: payload.course,
  }
}

export function writeRagHandoff(payload) {
  const handoff = validateHandoff(payload)
  if (!handoff) return null
  currentHandoff = handoff
  try {
    globalThis.localStorage.setItem(HANDOFF_KEY, JSON.stringify(handoff))
  } catch {
    // The handoff remains available for navigation in this tab when storage is blocked.
  }
  return handoff
}

export function readRagHandoff() {
  if (currentHandoff) return currentHandoff
  try {
    return validateHandoff(JSON.parse(globalThis.localStorage.getItem(HANDOFF_KEY)))
  } catch {
    return null
  }
}

function storedProjects() {
  try {
    return JSON.parse(globalThis.localStorage.getItem(WORKSPACE_KEY))?.projects ?? {}
  } catch {
    return {}
  }
}

export function readAgentProject(id) {
  const project = unsavedProjects.get(id) ?? storedProjects()[id]
  return Array.isArray(project?.nodes) && Array.isArray(project?.edges) ? project : null
}

export function writeAgentProject(id, project) {
  unsavedProjects.set(id, project)
  try {
    const projects = { ...storedProjects(), ...Object.fromEntries(unsavedProjects) }
    globalThis.localStorage.setItem(WORKSPACE_KEY, JSON.stringify({ projects }))
    unsavedProjects.clear()
  } catch {
    // Keep edits available in this tab when browser storage is unavailable.
  }
}
