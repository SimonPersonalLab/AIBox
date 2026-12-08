/* ============================================================
 * NotebookKernel.js — 引导式 Notebook 引擎（前端模拟，无后端）
 * 把实验定义里的脚本步骤按事件流回放，支持单格运行、运行全部、中断。
 * 页面事件（onEvent）：
 *   { type:'cell-start',       cellId, no }
 *   { type:'log',             cellId, level, text }
 *   { type:'progress-start',  cellId, label }
 *   { type:'progress-update', cellId, pct }
 *   { type:'tool',            cellId, name, params, returns, latency }
 *   { type:'result',          cellId, payload }
 *   { type:'cell-done',       cellId, no, ms, status }
 * ============================================================ */

export function createNotebook(lab) {
  let execCount = 0
  let timers = new Set()
  let waiters = new Set()
  let cancelled = false
  let running = false
  const cellStatus = {}

  const delay = ms => new Promise(resolve => {
    const t = setTimeout(() => {
      timers.delete(t)
      waiters.delete(resolve)
      resolve()
    }, ms)
    timers.add(t)
    waiters.add(resolve)
  })

  const emit = (onEvent, ev) => { if (!cancelled) onEvent(ev) }

  async function runProgress(step, cellId, onEvent) {
    emit(onEvent, { type: 'progress-start', cellId, label: step.label })
    const tickMs = 90
    const ticks = Math.max(1, Math.round(step.ms / tickMs))
    for (let i = 1; i <= ticks; i++) {
      await delay(tickMs)
      emit(onEvent, { type: 'progress-update', cellId, pct: Math.round(i / ticks * 100) })
    }
  }

  async function replay(cell, no, onEvent) {
    emit(onEvent, { type: 'cell-start', cellId: cell.id, no })
    cellStatus[cell.id] = 'running'
    const started = performance.now()

    for (const step of cell.steps) {
      if (cancelled) break
      switch (step.kind) {
        case 'log':
          await delay(step.delay ?? 160)
          emit(onEvent, {
            type: 'log', cellId: cell.id, level: step.level ?? 'stdout', text: step.text,
          })
          break
        case 'progress':
          await runProgress(step, cell.id, onEvent)
          break
        case 'tool':
          emit(onEvent, { type: 'tool', cellId: cell.id, ...step })
          await delay(step.latency ?? 320)
          break
        case 'result':
          emit(onEvent, { type: 'result', cellId: cell.id, payload: step.payload })
          await delay(180)
          break
        default:
          break
      }
    }

    const ms = Math.round(performance.now() - started)
    const status = cancelled ? 'cancelled' : 'done'
    cellStatus[cell.id] = status
    onEvent({ type: 'cell-done', cellId: cell.id, no, ms, status })
    return { no, ms, status, cancelled }
  }

  async function runCell(cellId, onEvent) {
    if (running) return { skipped: true }
    const cell = lab.cells.find(c => c.id === cellId)
    if (!cell || cell.type !== 'code') return { skipped: true }
    running = true
    cancelled = false
    execCount += 1
    const result = await replay(cell, execCount, onEvent)
    running = false
    return result
  }

  async function runAll(onEvent) {
    if (running) return { skipped: true }
    running = true
    cancelled = false
    const codeCells = lab.cells.filter(c => c.type === 'code')
    const done = []
    for (const cell of codeCells) {
      if (cancelled) break
      execCount += 1
      const r = await replay(cell, execCount, onEvent)
      done.push(r)
    }
    running = false
    return { done, cancelled }
  }

  function interrupt() {
    cancelled = true
    timers.forEach(clearTimeout)
    timers.clear()
    waiters.forEach(r => r())
    waiters.clear()
  }

  function getStatus(cellId) {
    return cellStatus[cellId] ?? 'idle'
  }

  return { runCell, runAll, interrupt, getStatus, get running() { return running } }
}
