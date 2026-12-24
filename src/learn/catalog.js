import { equations } from './equations.js'
import { ratios } from './ratios.js'
import { probabilityCourse } from './probability.js'
import { railIntermediate, railHard } from './rail-levels.js'
import { marketIntermediate, marketHard } from './market-levels.js'
import { festivalIntermediate, festivalHard } from './festival-levels.js'
import { family, unlocked } from './advancement.js'
import { buildLevel } from './workshop.js'

// The three original IDs and their lessons remain stable in old collections.
// Field trips and the home shelf list subjects, the scheduler sees all levels.
export const catalog = [equations, ratios, probabilityCourse]
const levels = new Map([
  [equations, [railIntermediate, railHard]],
  [ratios, [marketIntermediate, marketHard]],
  [probabilityCourse, [festivalIntermediate, festivalHard]],
])
export const allCourses = catalog.flatMap((base) => {
  const [middle, top] = levels.get(base)
  const intermediate = buildLevel(base, 'Intermediate', middle)
  const hard = buildLevel(base, 'Hard', top)
  intermediate.previous = base
  hard.previous = intermediate
  return [base, intermediate, hard]
})
export const levelsFor = (c) => allCourses.filter((item) => family(item) === family(c))
export const findCourse = (id) => allCourses.find((c) => c.id === id)
export const preferred = (db, base) => {
  const chosen = findCourse(db.learning?.levels?.[base.id])
  return chosen && family(chosen) === base.id && unlocked(db, chosen) ? chosen : base
}
