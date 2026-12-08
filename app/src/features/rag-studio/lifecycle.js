/** Owns the browser work started by one mounted workbench controller. */
export function createRagLifecycle(root) {
  const view = root.ownerDocument.defaultView
  const controller = new view.AbortController()
  const { signal } = controller
  const frames = new Set()
  const timeouts = new Set()
  const intervals = new Set()
  const observers = new Set()
  const animations = new Set()

  function requestAnimationFrame(callback) {
    if (signal.aborted) return 0
    const id = view.requestAnimationFrame(time => {
      frames.delete(id)
      if (!signal.aborted) callback(time)
    })
    frames.add(id)
    return id
  }

  function cancelAnimationFrame(id) {
    frames.delete(id)
    view.cancelAnimationFrame(id)
  }

  function setTimeout(callback, delay, ...args) {
    if (signal.aborted) return 0
    const id = view.setTimeout(() => {
      timeouts.delete(id)
      if (!signal.aborted) callback(...args)
    }, delay)
    timeouts.add(id)
    return id
  }

  function clearTimeout(id) {
    timeouts.delete(id)
    intervals.delete(id)
    view.clearTimeout(id)
  }

  function setInterval(callback, delay, ...args) {
    if (signal.aborted) return 0
    const id = view.setInterval(() => {
      if (!signal.aborted) callback(...args)
    }, delay)
    intervals.add(id)
    return id
  }

  function clearInterval(id) {
    intervals.delete(id)
    timeouts.delete(id)
    view.clearInterval(id)
  }

  class ResizeObserver extends view.ResizeObserver {
    constructor(callback) {
      super((entries, observer) => {
        if (!signal.aborted) callback(entries, observer)
      })
    }

    observe(target, options) {
      if (signal.aborted) return
      observers.add(this)
      super.observe(target, options)
    }

    disconnect() {
      observers.delete(this)
      super.disconnect()
    }
  }

  function listen(target, type, handler, options) {
    const settings = typeof options === 'boolean' ? { capture: options } : { ...options }
    settings.signal = settings.signal
      ? view.AbortSignal.any([signal, settings.signal])
      : signal
    target.addEventListener(type, handler, settings)
    return () => target.removeEventListener(type, handler, settings.capture)
  }

  function animate(element, keyframes, options) {
    const animation = element.animate(keyframes, options)
    animations.add(animation)
    const release = () => animations.delete(animation)
    animation.finished.then(release, release)
    if (signal.aborted) animation.cancel()
    return animation
  }

  function dispose() {
    if (signal.aborted) return
    controller.abort()
    for (const id of frames) view.cancelAnimationFrame(id)
    for (const id of timeouts) view.clearTimeout(id)
    for (const id of intervals) view.clearInterval(id)
    for (const observer of observers) observer.disconnect()
    for (const animation of animations) animation.cancel()
    for (const dialog of root.querySelectorAll('dialog[open]')) dialog.close()
    for (const collection of [frames, timeouts, intervals, observers, animations]) collection.clear()
  }

  return {
    requestAnimationFrame,
    cancelAnimationFrame,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    ResizeObserver,
    listen,
    animate,
    signal,
    dispose,
  }
}
