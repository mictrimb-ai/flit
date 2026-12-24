// Access is earned through first attempts. A later miss updates the map
// without erasing independent work or locking a level again.
export const family = (c) => c.base ?? c.id
export function milestones(db, c) {
  const t = db.learning?.tracks?.[c.id]
  const keys = c.lessons.flatMap((l) => l.skills)
  const remaining = keys.filter((key) => !t?.skills?.[key]?.independent)
  const required = Math.ceil((keys.length * 2) / 3)
  const completed = c.lessons.filter((l) => t?.done?.[l.id]).length
  const independent = keys.length - remaining.length
  return {
    completed,
    total: c.lessons.length,
    independent,
    required,
    remaining,
    met: completed === c.lessons.length && independent >= required,
  }
}
export function unlocked(db, c) {
  for (let previous = c.previous; previous; previous = previous.previous) {
    if (!milestones(db, previous).met) return false
  }
  return true
}
