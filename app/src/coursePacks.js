import { labs, unitById } from './knowledge'

const storageKey = 'aibox-course-pack-library'

function validPack(pack) {
  return typeof pack?.name === 'string' && pack.name.trim() &&
    Array.isArray(pack.units) && pack.units.every(id => unitById(id)) &&
    Array.isArray(pack.labs) && pack.labs.every(no => labs.some(lab => lab.no === no)) &&
    (pack.units.length || pack.labs.length)
}

export function readCoursePacks() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(stored)) return stored.filter(pack => validPack(pack) && typeof pack.id === 'string')
    const previous = JSON.parse(localStorage.getItem('aibox-generated-course-pack'))
    return validPack(previous) ? [{ ...previous, id: 'legacy-pack' }] : []
  } catch {
    return []
  }
}

export function saveCoursePacks(packs) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(packs))
    return true
  } catch {
    return false
  }
}

export function coursePackHours(pack) {
  const minutes = pack.units.reduce((sum, id) => sum + unitById(id).min, 0)
  const hours = pack.labs.reduce((sum, no) => sum + labs.find(lab => lab.no === no).hours, 0)
  return Math.round((minutes / 60 + hours) * 10) / 10
}
